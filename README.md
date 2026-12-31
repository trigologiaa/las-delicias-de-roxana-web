# Las Delicias de Roxana WEB

Web en Next.js (App Router) con TypeScript, Tailwind y shadcn/ui.

## Requisitos

- Node, en la versión de `.nvmrc`.
- pnpm.

## Cómo levantar el proyecto

```bash
nvm use
pnpm install
cp .env.example .env
pnpm dev
```

La web queda en <http://localhost:3001>. Las variables de entorno están
documentadas en `.env.example`. Nada secreto lleva el prefijo `NEXT_PUBLIC_`, ya
que esas variables llegan al navegador.

Para ejecutar la versión compilada se usa `pnpm build && pnpm start`.

## Cliente de la API

El contrato está en `openapi.json`, y de este salen los tipos de
`src/lib/api/generated/` (no se editan a mano). Las llamadas se hacen desde el
servidor con `createApiClient()`.

Para generar el cliente:

```bash
pnpm api:generate
```

Para traer antes el contrato de la API local (en el puerto 3000):

```bash
curl -fsS http://localhost:3000/docs-json -o openapi.json
pnpm api:generate
```

## Estructura

```text
src/
  app/                 Rutas finas: componen, no deciden
  features/<feature>/  components/ · data.ts · actions.ts · *.logic.ts · *.types.ts · index.ts
  components/ui/       shadcn/ui
  lib/api/             client.ts (solo servidor) y generated/
test/                  Espejo de src/
```

El navegador solo habla con Next (BFF); Next habla con la API. Las lecturas van
en `data.ts` y las escrituras en `actions.ts` (Server Actions). Todavía sin
TanStack Query.

`pnpm arch:check` verifica que:

- la lógica pura no importe React ni Next;
- una feature (o una ruta) use otra feature solo por su `index.ts`;
- los componentes no importen código de servidor;
- el cliente generado se use solo desde `lib/api`, `data.ts` y `actions.ts`;
- no haya dependencias circulares.

## Scripts

| Comando                                                 | Qué hace                                        |
| ------------------------------------------------------- | ----------------------------------------------- |
| `./scripts/verify.sh`                                   | Verificación completa                           |
| `./scripts/verify.sh fast`                              | Lint, tipos, arquitectura y tests unitarios     |
| `pnpm dev`                                              | Servidor de desarrollo                          |
| `pnpm build` / `pnpm start`                             | Compila / sirve la versión compilada            |
| `pnpm lint` / `pnpm lint:fix`                           | Biome y ESLint: revisar / corregir              |
| `pnpm lint:biome` / `pnpm lint:eslint` / `pnpm lint:md` | Cada linter por separado                        |
| `pnpm typecheck`                                        | TypeScript sin emitir                           |
| `pnpm arch:check`                                       | Límites entre carpetas                          |
| `pnpm test`                                             | Todos los tests                                 |
| `pnpm test:unit`                                        | Tests unitarios                                 |
| `pnpm test:integration`                                 | Adaptadores contra una API simulada             |
| `pnpm test:acceptance`                                  | Criterios de aceptación                         |
| `pnpm check`                                            | Lint, tipos y tests                             |
| `pnpm api:generate`                                     | Genera los tipos de la API                      |
| `pnpm api:check`                                        | Falla si los tipos no coinciden con el contrato |

## Calidad de código

- **Biome** formatea y lintea todo el repositorio; **ESLint** agrega las reglas
  que usan tipos, las de Next, las del compilador de React, las de Vitest,
  unicorn y sonarjs, y revisa que las clases de Tailwind existan. Las reglas
  apagadas están en `biome.json` y `eslint.config.mjs`.
- Cualquier aviso hace fallar el lint.
- Biome no revisa `src/lib/api/generated/` (generado desde `openapi.json`) ni
  `src/components/ui/` (componentes de shadcn/ui).
- `css.parser.tailwindDirectives` queda activado para que Biome entienda
  `@theme`, `@apply` y el resto de las directivas de Tailwind.
- `biome.json` lista una por una las reglas `nursery`. Al actualizar Biome
  (versión fijada) se tiene que revisar la lista.
- **markdownlint-cli2** revisa los `.md` versionados (el README y `.github/`).
  Los párrafos se parten a 80 columnas (Biome, `proseWrap`); `MD013` revisa ese
  largo, salvo en tablas y bloques de código

## Hooks de Git

Se instalan solos con `pnpm install` (o con `pnpm exec lefthook install`).

| Hook         | Qué hace                                                                    |
| ------------ | --------------------------------------------------------------------------- |
| `pre-commit` | Biome, ESLint y markdownlint sobre los archivos staged; corrige y re-stagea |
| `commit-msg` | commitlint                                                                  |
| `pre-push`   | `./scripts/verify.sh fast`                                                  |

No se usa `--no-verify`.

## Mensajes de commit

```text
<tipo>(us-NN): <descripción en inglés, en imperativo>
```

- Tipos: `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`,
  `test`.
- El scope es la user story, en minúscula y obligatorio.
- Encabezado de hasta 72 caracteres, solo ASCII. Cuerpo y pie: líneas de hasta 100.

Ejemplo: `chore(us-03): add biome and lefthook`

## Flujo de ramas

El código se promueve entre ramas en el siguiente orden:

```text
main -> test -> prod
```

| Rama   | Propósito                | Reglas                                              |
| ------ | ------------------------ | --------------------------------------------------- |
| `main` | Desarrollo e integración | Sin force push ni borrado. Se permite push directo. |
| `test` | Pruebas                  | Solo mediante PR. Sin force push ni borrado.        |
| `prod` | Producción               | Solo mediante PR. Sin force push ni borrado.        |

### Promociones

- Las promociones `main -> test` y `test -> prod` se hacen con **merge commit**,
  nunca con squash ni rebase.
- Cada promoción se realiza con un Pull Request.

### Integración continua (CI)

El workflow `.github/workflows/ci.yml` corre en cada push a `main` y en cada PR
a `main`, `test` y `prod`. El job `check` ejecuta `./scripts/verify.sh`
(instalación, lint, tipos, arquitectura, tests con cobertura y build), valida
que el cliente generado esté al día con `pnpm api:generate` y
`git diff --exit-code`, y revisa los mensajes de commit con commitlint con
`amann/action-semantic-pull-request`.

- El job `check` es obligatorio para mergear PRs a `test` y `prod`.
- El commit sigue el formato de Conventional Commits:
  `<tipo>(us-NN): <descripción en inglés, en imperativo>`.
- Un pipeline rojo se arregla antes de seguir.
