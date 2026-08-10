# Atalaya

Lee `AGENTS.md` en la raíz del repositorio antes de tu primera acción de cada sesión.
Contiene el flujo de trabajo obligatorio y es la fuente de autoridad de este proyecto.

Documentos de referencia, en orden:

1. `docs/00-vision-y-alcance.md` — qué hace el producto y qué no
2. `docs/01-arquitectura.md` — stack y decisiones estructurales
3. `docs/02-modelo-de-datos.md` — esquema de base de datos
4. `docs/03-roadmap.md` — en qué tarea estamos

Lo que no puede fallar:

- **Planifica antes de codificar.** Escribe en el chat qué archivos vas a tocar y qué
  pruebas vas a agregar. Espera aprobación antes de empezar.
- **Una tarea del roadmap a la vez.** No adelantes trabajo ni refactorices lo que no te
  pidieron.
- **No cambies el stack** de `docs/01-arquitectura.md` §2 ni instales dependencias sin
  pedirlas primero.
- **Corre `pnpm check`** antes de decir que terminaste.
- **Al terminar, resume en 10 líneas**: qué hiciste, qué decisión tuya podría discutirse y
  por qué, y qué parte del diff conviene revisar con cuidado.
