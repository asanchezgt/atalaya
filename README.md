# Atalaya

Monitoreo de fuentes públicas de Guatemala para empresas. Dos productos sobre un mismo
motor:

- **Atalaya Compras** — avisa qué se publicó hoy en Guatecompras que la empresa puede vender.
- **Atalaya Normativa** — avisa qué cambió en la normativa (DCA, SAT, IGSS, MINTRAB) y qué
  hay que hacer al respecto.

---

## Orden de lectura

| Documento | Qué contiene |
|---|---|
| [`docs/00-vision-y-alcance.md`](docs/00-vision-y-alcance.md) | Qué hace el producto, para quién, qué queda fuera, modelo comercial |
| [`docs/01-arquitectura.md`](docs/01-arquitectura.md) | Stack, decisiones y su razón, manejo de fallos, costos |
| [`docs/02-modelo-de-datos.md`](docs/02-modelo-de-datos.md) | Tablas, RLS, índices |
| [`docs/03-roadmap.md`](docs/03-roadmap.md) | Fases y tareas de una sesión cada una |
| [`AGENTS.md`](AGENTS.md) | Cómo debe trabajar el agente de IA |
| [`CLAUDE.md`](CLAUDE.md) | Puntero que Claude Code lee al iniciar |

---

## Entorno de trabajo

- **Editor:** VS Code
- **Agente:** Claude Code (terminal o extensión de VS Code), con la suscripción personal
- **Revisión:** ramas y pull requests en GitHub

## Qué instalar a mano

Esto **no** lo instala el agente por vos. Es lo único que se hace manualmente.

```bash
# 1. Node.js 22 LTS (con fnm para poder cambiar de versión después)
#    macOS:    brew install fnm
#    Windows:  winget install Schniz.fnm
fnm install 22 && fnm use 22

# 2. pnpm
corepack enable && corepack prepare pnpm@latest --activate

# 3. Git (verificar que ya esté)
git --version

# 4. Supabase CLI
npm install -g supabase

# 5. Docker Desktop — para correr Supabase local
#    Se descarga del sitio de Docker.

# 6. VS Code y Claude Code
#    VS Code se descarga del sitio de Microsoft.
npm install -g @anthropic-ai/claude-code

# Verificación
node -v && pnpm -v && git --version && supabase --version && docker -v && claude --version
```

**Antes de la primera sesión, verificar la autenticación de Claude Code.** Si existe la
variable de entorno `ANTHROPIC_API_KEY`, Claude Code factura por token en lugar de usar la
suscripción. Comprobar con `echo $ANTHROPIC_API_KEY` y, si aparece algo, quitarla del perfil
de la shell. Dentro de Claude Code, `/login` permite confirmar con qué cuenta se está
trabajando: para este proyecto, la cuenta personal.

Además, cuentas gratuitas en: **GitHub**, **Supabase**, **Vercel**, **Resend**, **Sentry**.
Crealas antes de empezar la Fase 0; el agente las va a necesitar y no puede registrarse por vos.

---

## Arranque

```bash
pnpm install
cp .env.example .env.local     # completar con las llaves propias
pnpm db:migrate
pnpm dev
```

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Panel en desarrollo |
| `pnpm check` | Typecheck + lint + pruebas. **Antes de cada commit** |
| `pnpm test` | Solo pruebas |
| `pnpm db:generate` | Genera migración desde el esquema Drizzle |
| `pnpm db:migrate` | Aplica migraciones |
| `pnpm worker:ingesta` | Corre la ingesta a mano |

---

## Regla de oro del proyecto

**Una tarea del roadmap = una rama = un commit = una revisión.**

Nada se mezcla, nada se adelanta, nada se aprueba sin leer el diff.
