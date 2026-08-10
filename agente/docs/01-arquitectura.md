# Atalaya — Arquitectura

> Este documento fija el stack y las decisiones estructurales. El agente de IA **no puede
> cambiar nada de aquí sin autorización explícita**. Si el agente cree que una decisión
> está mal, lo propone en el chat; no lo cambia en el código.

---

## 1. Vista general

```
   FUENTES PÚBLICAS
   Guatecompras / DCA / SAT / IGSS / MINTRAB
            │
            ▼
   ┌─────────────────────┐
   │  WORKER DE INGESTA  │   Node + TypeScript + Playwright
   │  (GitHub Actions,   │   Corre programado. NO vive en Vercel.
   │   cron diario)      │   Guarda el HTML/PDF crudo antes de parsear.
   └─────────┬───────────┘
             ▼
   ┌─────────────────────┐
   │   NORMALIZACIÓN     │   Zod valida. Hash para idempotencia.
   │                     │   Un documento nunca se procesa dos veces.
   └─────────┬───────────┘
             ▼
   ┌─────────────────────┐
   │  ENRIQUECIMIENTO    │   Capa barata: clasificar y etiquetar.
   │       CON IA        │   Capa con criterio: resumir y redactar acción.
   └─────────┬───────────┘
             ▼
   ┌─────────────────────┐
   │   POSTGRES          │   Supabase. pgvector para embeddings.
   │   (Supabase)        │   RLS activo desde el día uno.
   └────┬──────────┬─────┘
        │          │
        ▼          ▼
  ┌──────────┐  ┌─────────────────┐
  │ PANEL    │  │ NOTIFICADOR     │  Resend. Correo diario + mensual.
  │ Next.js  │  │ (GitHub Actions)│
  │ Vercel   │  └─────────────────┘
  └──────────┘
```

## 2. Stack fijo

| Capa | Elección | Por qué |
|---|---|---|
| Lenguaje | TypeScript (modo estricto) | Un solo lenguaje en todo el proyecto. |
| Runtime | Node.js 22 LTS | Estable, todo el ecosistema lo soporta. |
| Gestor de paquetes | pnpm | Rápido, y los workspaces sirven para el monorepo. |
| Panel web | Next.js (App Router) | Servidor y cliente en un solo proyecto. |
| Estilos | Tailwind CSS + shadcn/ui | Componentes que se copian al repo, sin dependencia opaca. |
| Base de datos | Postgres en Supabase | Auth, storage y RLS incluidos. pgvector nativo. |
| Acceso a datos | Drizzle ORM | Esquema y migraciones en TypeScript, versionadas en git. |
| Auth | Supabase Auth | Ya viene, y se integra con RLS. |
| Validación | Zod | Toda entrada externa se valida antes de tocar la base. |
| Extracción | Playwright | Guatecompras es ASP.NET WebForms: hay postbacks y viewstate. Un `fetch` no basta. |
| Tareas programadas | GitHub Actions (cron) | Gratis en repositorio público, y el historial de ejecuciones es la bitácora. |
| Correo | Resend | Plan gratuito suficiente al inicio. |
| Errores | Sentry | Plan gratuito. Es lo que avisa al operador antes que el cliente. |
| Pruebas | Vitest | Rápido y sin configuración pesada. |
| Formato y lint | Biome | Una sola herramienta en vez de ESLint + Prettier. |
| Hospedaje panel | Vercel | Ver advertencia en §7. |

## 3. Estructura del monorepo

```
atalaya/
├── apps/
│   ├── web/              # Next.js — panel del cliente
│   └── worker/           # Node — ingesta, enriquecimiento, notificación
├── packages/
│   ├── db/               # Esquema Drizzle, migraciones, cliente
│   ├── core/             # Lógica de dominio: emparejamiento, reglas, tipos
│   └── sources/          # Un extractor por fuente, aislados entre sí
│       ├── guatecompras/
│       └── dca/
├── docs/
└── .github/workflows/    # Crones de ingesta y notificación
```

**Regla de oro:** `packages/sources/` es la única parte del código que sabe cómo se ve el
HTML de una fuente. Si Guatecompras cambia su portal, solo se toca esa carpeta.

## 4. Decisiones estructurales y su razón

**D1 — El worker no vive en Vercel.**
Playwright necesita un navegador completo: pesa demasiado para una función serverless y la
ingesta puede tardar más que el tiempo máximo de ejecución. El worker corre en GitHub
Actions con cron. Si algún día no alcanza, se mueve a un VPS pequeño o a Fly.io, sin tocar
el resto del sistema.

**D2 — El HTML crudo se guarda antes de parsear.**
Cada ejecución guarda lo que descargó. Cuando el parser falle (va a fallar), se puede
reprocesar sin volver a la fuente, y se pueden escribir pruebas contra páginas reales
guardadas. Es la diferencia entre depurar en 20 minutos y depurar en 3 horas.

**D3 — Idempotencia por hash.**
Cada documento crudo se identifica por un hash de su contenido. Si el mismo documento se
descarga dos veces, se procesa una sola. Esto permite reintentar cualquier ejecución sin
miedo a duplicar alertas.

**D4 — Dos capas de IA, no una.**
- *Capa barata* (modelo económico): clasificar, etiquetar, descartar lo irrelevante. Corre
  sobre el 100% del volumen.
- *Capa con criterio* (modelo bueno): resumir y redactar el "qué tenés que hacer". Corre
  solo sobre lo que ya pasó el filtro y el emparejamiento.

Sin esta separación el costo de IA por cliente se dispara. Es la decisión que más impacta
el margen.

**D5 — RLS desde la primera migración.**
El aislamiento entre clientes se implementa en la base de datos, no en el código de la
aplicación. Nunca se confía en que la consulta traiga el `tenant_id` correcto. Agregar RLS
"después" en un sistema multiempresa es una migración dolorosa y arriesgada.

**D6 — El emparejamiento combina filtros duros y semánticos.**
Primero se descarta con reglas baratas y deterministas (fecha vencida, tipo de concurso
excluido, palabra clave de exclusión). Solo lo que sobrevive pasa por embeddings. Es más
barato y más fácil de explicar cuando el cliente pregunta por qué le llegó algo.

**D7 — Los correos se registran antes de enviarse.**
Se crea el registro de notificación en estado `pendiente`, se envía, se marca `enviado` o
`fallido`. Nunca se envía sin dejar rastro. Sin esto, es imposible responder "¿me llegó
esto ayer?".

## 5. Manejo de fallos

El sistema falla **silencioso hacia el cliente y ruidoso hacia el operador**:

- Si la ingesta falla, no se manda un correo de error al cliente. Se registra la falla y se
  reintenta en la siguiente ventana.
- Si la ingesta devuelve **cero resultados**, se trata como sospecha de falla, no como
  "hoy no hubo nada". Se alerta al operador.
- Si dos ejecuciones consecutivas fallan, se alerta al operador por correo, y en el panel
  aparece un aviso discreto de "última actualización: [fecha]".
- Toda excepción no controlada va a Sentry.

**El panel siempre muestra la fecha de la última ingesta exitosa.** Esa transparencia
sostiene el posicionamiento de "asistente, no fuente de verdad".

## 6. Seguridad y multiempresa

- Toda tabla con datos de cliente lleva `tenant_id` y política RLS que la filtra.
- La clave de servicio de Supabase vive **solo** en el worker y en los secretos de GitHub
  Actions. Nunca en el panel, nunca en el navegador.
- El panel usa la clave anónima y depende de RLS para el aislamiento.
- Ningún secreto en el repositorio. `.env.example` con nombres, `.env.local` ignorado.
- Un cliente nunca puede consultar el `tenant_id` de otro, ni siquiera para contarlo.

## 7. Costos e infraestructura (advertencias que cuestan dinero)

- **Supabase gratuito pausa el proyecto tras 7 días de inactividad** y permite solo 2
  proyectos activos con 500 MB de base. Sirve para desarrollar. En el momento en que haya
  un cliente pagando, se pasa a Pro (US$25/mes).
- **El plan Hobby de Vercel prohíbe el uso comercial.** En cuanto se cobre, se pasa a Pro
  (US$20/mes) o se migra el panel a Cloudflare Pages/Workers, que sí permite uso comercial
  en su plan gratuito.
- **GitHub Actions es gratuito e ilimitado en repositorios públicos**; en privados consume
  minutos del plan gratuito. Si el repositorio es privado, hay que vigilar el consumo.
- Presupuesto objetivo con 20 clientes: menos de US$60/mes de infraestructura, menos de
  Q100 por cliente al mes de IA.

## 8. Lo que está prohibido en este proyecto

- Correr Playwright en una función serverless.
- Agregar una dependencia nueva sin justificarla en el chat primero.
- Cambiar el stack de la §2.
- Cualquier funcionalidad en tiempo real.
- Cualquier acción automatizada sobre un portal del Estado que no sea leer.
- Guardar datos personales que no hagan falta para el servicio.
- Migraciones destructivas (`DROP`, borrado de columnas) sin autorización explícita.
