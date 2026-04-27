# Faattsoo

Nx monorepo for the Faattsoo curated food discovery platform.

## Workspace

- `apps/web` - Next.js App Router web app for public discovery, admin, dashboard, and API routes.
- `apps/ml-service` - FastAPI prediction service.
- `packages/domain` - shared product types, enums, and seed constants.
- `packages/ui` - shared React UI components.
- `packages/data-access` - MongoDB/Mongoose connection and schemas.
- `packages/config` - shared brand/system configuration.
- `docs` - product, architecture, schema, API, and sprint source documents.

## Commands

```bash
npm install
npm run dev
npm run dev:ml
npm run build
npm run lint
npm run typecheck
```

Use `npm.cmd` on Windows PowerShell if script execution policy blocks `npm.ps1`.

## Demo seed

```bash
npm run seed
```

- Admin: `admin@faattsoo.test` / `admin123`
- Operator: `naru@faattsoo.test` / `operator123`

If Nx build fails on Windows with a privilege/cache error after tasks complete, rerun with
`NX_DAEMON=false` and `NX_SKIP_NX_CACHE=true`.
