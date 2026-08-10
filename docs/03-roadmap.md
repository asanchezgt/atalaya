# Atalaya — Roadmap

> **Cada tarea cabe en una sesión de 30 a 45 minutos.** Si una tarea se pasa de ahí, está
> mal dimensionada: se parte antes de empezarla.
>
> Regla: **una tarea = una rama = un commit = una revisión**. No se empieza la siguiente
> sin cerrar la anterior.

Disponibilidad: ~12 sesiones al mes. Las fases traen su número estimado de sesiones.

---

## Fase 0 — Fundaciones (8 sesiones)

| # | Tarea | Hecho cuando |
|---|---|---|
| 0.1 | Monorepo con pnpm workspaces, TypeScript estricto, Biome | `pnpm build` pasa en limpio |
| 0.2 | Repositorio en GitHub, rama `main` protegida, plantilla de PR | No se puede empujar directo a `main` |
| 0.3 | CI en GitHub Actions: typecheck, lint, pruebas | El PR muestra los checks |
| 0.4 | Proyecto de Supabase + Drizzle conectado + primera migración vacía | `pnpm db:migrate` corre sin error |
| 0.5 | Tablas de cuenta (`tenants`, `usuarios`, `membresias`) con RLS | Prueba que confirma que un usuario no ve el tenant de otro |
| 0.6 | Next.js con Tailwind y shadcn/ui, página en blanco desplegada | La URL de Vercel carga |
| 0.7 | Login con Supabase Auth y ruta protegida | Se entra y se sale; sin sesión redirige |
| 0.8 | Sentry en el panel y en el worker | Un error provocado a propósito aparece en Sentry |

**Hito 0:** existe un esqueleto desplegado con autenticación y aislamiento de datos probado.

---

## 🚩 Validación comercial 1 — antes de la Fase 2

Cinco conversaciones con proveedores del Estado (guion en `00-vision-y-alcance.md` §10).
**No se escribe código de la Fase 2 hasta tenerlas.** Cuesta 2 horas y puede ahorrar 4 meses.

---

## Fase 1 — Ingesta de Guatecompras (10 sesiones)

| # | Tarea | Hecho cuando |
|---|---|---|
| 1.1 | Explorar el portal a mano y documentar en `packages/sources/guatecompras/NOTAS.md` cómo se navega la búsqueda de concursos | El documento describe los pasos y los parámetros |
| 1.2 | Playwright abre la búsqueda y guarda el HTML de resultados | Hay un archivo HTML en disco |
| 1.3 | Tablas `fuentes`, `ejecuciones_ingesta`, `documentos_crudos` | Migración aplicada |
| 1.4 | Guardar el crudo en Supabase Storage con hash e idempotencia | Correr dos veces no duplica filas |
| 1.5 | Parser de la lista de resultados → objeto validado con Zod | Prueba con HTML guardado que devuelve N concursos |
| 1.6 | Parser del detalle de un concurso (fechas, monto, entidad) | Prueba con 3 páginas guardadas distintas |
| 1.7 | Tabla `oportunidades` + guardado desde el parser | Los datos aparecen en la base |
| 1.8 | Manejo de errores: registrar `ejecuciones_ingesta`, alertar si `documentos_encontrados = 0` | Simulando falla, llega correo al operador |
| 1.9 | Workflow de GitHub Actions con cron diario | Corre solo y deja historial |
| 1.10 | Página interna con las últimas ejecuciones y su estado | Se ve el estado sin entrar a la base |

**Hito 1:** todos los días entran concursos nuevos a la base, sin intervención.
Aunque no haya un solo cliente, este hito ya vale: es el activo del proyecto.

---

## Fase 2 — Emparejamiento y alertas (10 sesiones)

| # | Tarea | Hecho cuando |
|---|---|---|
| 2.1 | pgvector habilitado, columna `embedding` e índice HNSW | Migración aplicada |
| 2.2 | Generación de embeddings de `oportunidades` en el worker | Las filas nuevas traen embedding |
| 2.3 | Tabla `perfiles_interes` + pantalla para crear y editar | Se crea un perfil desde el panel |
| 2.4 | Filtros duros (fechas, palabras de inclusión y exclusión) | Prueba unitaria del filtro |
| 2.5 | Búsqueda semántica perfil ↔ oportunidades, con umbral de puntaje | Devuelve resultados ordenados |
| 2.6 | Tabla `coincidencias` + generación diaria | Aparecen coincidencias tras la ingesta |
| 2.7 | Capa cara de IA: `resumen_ia` y `motivo_ia` solo para lo emparejado | Los textos se ven razonables en 10 casos revisados a mano |
| 2.8 | Plantilla de correo diario | Se ve bien en Gmail y en móvil |
| 2.9 | Tabla `notificaciones` + envío con Resend, con registro previo | Llega el correo y queda la fila |
| 2.10 | Workflow de envío diario, con salvaguarda de no repetir | Corriendo dos veces no manda dos correos |

**Hito 2:** el producto funciona de punta a punta para un cliente (vos mismo).
**Aquí es donde se consigue el primer usuario de prueba gratuito, real, distinto de vos.**

---

## Fase 3 — Panel del cliente (8 sesiones)

| # | Tarea | Hecho cuando |
|---|---|---|
| 3.1 | Bandeja de coincidencias con filtros y paginación | Carga en menos de 1 s con 500 filas |
| 3.2 | Acciones: interesa / descartar / **no me aplica** | Cambia el estado y queda auditado |
| 3.3 | Detalle de oportunidad con enlace a la fuente oficial | Siempre visible el enlace |
| 3.4 | Vista de calendario por fecha de cierre | Se ven los cierres del mes |
| 3.5 | Gestión de perfiles de interés (crear, editar, desactivar) | Con validación de límites por plan |
| 3.6 | Aviso de "última actualización" en el encabezado | Muestra la última ingesta exitosa |
| 3.7 | Correo de resumen mensual | Llega el día 1 con las cifras del mes |
| 3.8 | Página de bienvenida: primer perfil en menos de 5 minutos | Alguien ajeno lo logra sin ayuda |

**Hito 3:** el producto es autoservicio. Un cliente se registra y funciona sin que
intervengas.

---

## 🚩 Validación comercial 2 — antes de la Fase 4

Tres usuarios de prueba usando el producto durante dos semanas. Si ninguno marca
"me interesa" en un concurso, el emparejamiento no sirve todavía y hay que arreglarlo
**antes** de construir el cobro.

---

## Fase 4 — Convertirlo en negocio (8 sesiones)

| # | Tarea | Hecho cuando |
|---|---|---|
| 4.1 | Planes y límites por plan aplicados en la base | Un plan base no puede crear 2 perfiles |
| 4.2 | Prueba de 14 días con expiración automática | La cuenta pasa a `suspendido` sola |
| 4.3 | Página pública de producto con precios | Desplegada con dominio propio |
| 4.4 | Registro autoservicio con creación de tenant | Alguien ajeno se registra sin ayuda |
| 4.5 | Términos de uso y aviso de privacidad, con la cláusula de "no somos fuente oficial" | Publicados y enlazados |
| 4.6 | Panel de operador: cuentas, estados, últimas ejecuciones | Se administra sin entrar a SQL |
| 4.7 | Facturación (manual al inicio: transferencia y factura fuera del sistema) | Documentado el procedimiento |
| 4.8 | Migrar Supabase a Pro y Vercel a Pro o Cloudflare | Ya no se depende de planes que prohíben uso comercial |

**Hito 4:** se puede cobrar. Meta: 3 clientes pagando.

---

## Fase 5 — Atalaya Normativa sobre el mismo motor (10 sesiones)

Aquí se cobra el dividendo del diseño: el motor ya existe.

| # | Tarea | Hecho cuando |
|---|---|---|
| 5.1 | Explorar y documentar dca.gob.gt y las secciones de novedades de SAT, IGSS y MINTRAB | `NOTAS.md` por fuente |
| 5.2 | Extractor de DCA con descarga del PDF diario | El PDF queda en Storage |
| 5.3 | Extracción de texto del PDF y segmentación por publicación | Prueba con 3 ediciones distintas |
| 5.4 | Tabla `normas` + normalización | Filas correctas en la base |
| 5.5 | Clasificación por materia con la capa barata de IA | 20 casos revisados a mano, ≥85% correctos |
| 5.6 | Campo `impacto_practico_ia`: qué cambia y desde cuándo | Los textos son accionables, no un resumen del texto legal |
| 5.7 | Perfiles de interés tipo `normativa` | Se crea uno desde el panel |
| 5.8 | Reutilizar emparejamiento y notificación para normas | Llega el correo con normativa |
| 5.9 | Extractores de SAT, IGSS y MINTRAB (uno por sesión) | Cada fuente ingesta sola |
| 5.10 | Plan Dúo y venta cruzada a clientes existentes | Ofrecido a todos los clientes actuales |

**Hito 5:** dos productos, un motor, el mismo comprador.

---

## Suma

| Fase | Sesiones | Meses aprox. |
|---|---|---|
| 0 — Fundaciones | 8 | 0.7 |
| 1 — Ingesta | 10 | 0.8 |
| 2 — Emparejamiento y alertas | 10 | 0.8 |
| 3 — Panel | 8 | 0.7 |
| 4 — Negocio | 8 | 0.7 |
| 5 — Normativa | 10 | 0.8 |
| **Total** | **54** | **~4.5 meses** |

Súmale entre 30% y 40% por lo que siempre aparece. **Estimación honesta: 6 meses hasta
el primer cliente pagando, 7 u 8 con los dos productos**, sosteniendo la disciplina de
5 sesiones por semana.

## Reglas del roadmap

1. No se salta de fase. La tentación de construir el panel bonito antes de que la ingesta
   sea confiable es el error clásico y cuesta semanas.
2. Los hitos de validación comercial no son opcionales ni se posponen.
3. Si una fase se atrasa más del 50%, se revisa el alcance, no se aumentan las horas. Las
   horas no existen.
4. Toda tarea que se pase de una sesión se parte en dos y se documenta el porqué. Esa nota
   es la que mejora la estimación de la fase siguiente.
