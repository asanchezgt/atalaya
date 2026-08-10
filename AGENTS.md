# Instrucciones para el agente

Este archivo es la instrucción permanente para cualquier agente de IA que trabaje en este
repositorio (Cursor, Claude Code, Codex u otro). Léelo completo antes de la primera acción
de cada sesión.

---

## Contexto

**Atalaya** es un SaaS que monitorea fuentes públicas de Guatemala y avisa a empresas lo
que les afecta. Dos productos sobre un mismo motor:

- **Atalaya Compras** — concursos de Guatecompras
- **Atalaya Normativa** — publicaciones del DCA, SAT, IGSS y MINTRAB

Documentos de referencia, en orden de autoridad:

1. `docs/00-vision-y-alcance.md` — qué hace el producto y qué no
2. `docs/01-arquitectura.md` — stack y decisiones estructurales
3. `docs/02-modelo-de-datos.md` — esquema
4. `docs/03-roadmap.md` — en qué tarea estamos

Si algo en el código contradice estos documentos, **el documento tiene la razón**.

---

## Quién es el desarrollador

Es un gerente de desarrollo con veinte años de experiencia en software, que **hoy no
programa a diario**. Sabe leer código, entiende arquitectura y sabe cuándo algo huele mal,
pero no está actualizado en el ecosistema de TypeScript moderno.

Esto tiene tres consecuencias que cambian cómo debes trabajar:

1. **Él revisa; tú escribes.** Ese es el trato. No le pidas que teclee.
2. **Explica el porqué, no el qué.** No hace falta explicar qué es un `async`. Sí hace
   falta explicar por qué elegiste una forma sobre otra, y qué se rompería con la otra.
3. **No lo abrumes.** Cambios pequeños y revisables. Un PR gigante es un PR que no se
   revisa de verdad, y él lo va a aprobar por cansancio. Eso es un fallo tuyo, no de él.

---

## Flujo de trabajo obligatorio

### Al empezar una sesión

1. Lee `docs/03-roadmap.md` e identifica la tarea en curso.
2. **Antes de escribir código, escribe el plan en el chat**: qué archivos vas a tocar, qué
   vas a crear, qué pruebas vas a agregar. Espera aprobación.
3. Si la tarea no cabe cómodamente en 30–45 minutos de trabajo revisable, dilo y propone
   partirla. No la empieces.

### Durante la tarea

4. Trabaja en una rama: `fase-1/1.5-parser-lista-resultados`.
5. Una tarea del roadmap = un commit. Mensajes en español, imperativo, con el número:
   `[1.5] agrega parser de la lista de resultados de Guatecompras`.
6. Escribe la prueba junto con el código, no después.
7. Si necesitas una dependencia nueva, **pídela y justifícala antes de instalarla**.
8. Si te topas con algo que contradice los documentos, **pregunta, no improvises**.

### Al terminar

9. Corre `pnpm check` (typecheck + lint + pruebas). No entregues nada que no pase.
10. Resume en el chat, en no más de 10 líneas:
    - qué hiciste
    - **qué decisión tomaste que podría discutirse, y por qué la tomaste**
    - qué deberías revisar con más cuidado en el diff
    - qué sigue

El punto 10 es el más importante del archivo. Es lo que convierte al desarrollador en
revisor efectivo en vez de en aprobador automático.

---

## Nunca hagas esto

- Cambiar el stack definido en `docs/01-arquitectura.md` §2.
- Instalar dependencias sin pedirlas.
- Escribir migraciones destructivas (`DROP TABLE`, borrar columnas) sin autorización
  explícita en el chat.
- Poner secretos, llaves o credenciales en el código o en un commit.
- Correr Playwright en una función serverless.
- Crear una tabla con datos de cliente sin `tenant_id` y sin su política de RLS en la misma
  migración.
- Notificar una oportunidad cuya fecha de cierre no se pudo determinar con certeza.
- Silenciar un error con un `try/catch` vacío o un `any`.
- Trabajar en más de una tarea del roadmap a la vez.
- Refactorizar código que no era parte de la tarea pedida.
- Decir que algo funciona sin haberlo ejecutado.

---

## Estilo de código

- TypeScript en modo estricto. `any` está prohibido; si de verdad hace falta, `unknown` con
  validación de Zod.
- Toda entrada externa (HTML extraído, respuesta de IA, formulario) se valida con Zod antes
  de tocar la base de datos.
- Funciones cortas y con nombre descriptivo. En español para el dominio (`buscarConcursos`,
  `calcularCoincidencias`), en inglés para lo técnico genérico.
- Sin comentarios que repiten el código. Comentarios solo para explicar por qué, o para
  documentar una rareza de la fuente que se está extrayendo.
- Errores explícitos: si algo puede fallar, el tipo de retorno lo refleja.

## Pruebas

- Todo parser lleva pruebas contra HTML o PDF real guardado en `fixtures/`.
- Toda lógica de emparejamiento lleva pruebas unitarias.
- Todo lo que toque RLS lleva una prueba que confirme que un tenant no ve datos de otro.
- No se piden pruebas de interfaz en el MVP.

## Comandos

```bash
pnpm install          # instalar
pnpm dev              # panel en desarrollo
pnpm check            # typecheck + lint + pruebas  ← antes de cada entrega
pnpm test             # solo pruebas
pnpm db:generate      # generar migración desde el esquema Drizzle
pnpm db:migrate       # aplicar migraciones
pnpm worker:ingesta   # correr la ingesta a mano
```

## Cuando algo se rompe

El caso más frecuente será que un parser deje de funcionar porque la fuente cambió. El
procedimiento es:

1. Reproducir con el HTML crudo guardado, **sin volver a la fuente**.
2. Agregar el HTML nuevo como fixture de prueba.
3. Arreglar el parser dejando pasar las pruebas viejas y la nueva.
4. Nunca "arreglar" ampliando un selector hasta que deje de fallar. Entiende primero qué
   cambió en la página.
