# `@adonisjs/lucid` `schema:generate` bug repro

Minimal project reproducing two `schema:generate` bugs (see `../monorepo/backend/ISSUE_schema_generator.md`):

1. Duplicate class names when the same table name exists in two DB schemas.
2. Wrong `columnName` at runtime: `camelCase(columnName)` doesn't always round-trip back to the original column name through the naming strategy's `snakeCase()`.

Uses PostgreSQL, to show both bugs are not SQL Server-specific.

## Setup

```bash
pnpm install
cp .env.example .env
docker compose up -d
# wait for the healthcheck (docker ps), then load the repro schema/tables
docker exec -i lucid_repro_postgres psql -U repro -d repro < database/setup.sql
```

By default `pnpm install` installs a **vanilla, unpatched** `@adonisjs/lucid` — this reproduces both bugs below.

## Bug 1 — duplicate class names

```bash
node ace schema:generate
```

Open `database/schema.ts`: it now contains two `export class OrderSchema` (one for `public.orders`, one for `app.orders`).

```bash
npx tsc --noEmit -p .
# database/schema.ts(9,14): error TS2300: Duplicate identifier 'OrderSchema'.
# database/schema.ts(16,14): error TS2300: Duplicate identifier 'OrderSchema'.
```

It's worse than a type error — the file fails to even `import()` at runtime:

```bash
echo "await import('#database/schema')" | node ace repl
# Uncaught SyntaxError: Identifier 'OrderSchema' has already been declared
```

## Bug 2 — wrong column name

Not just digits: `public.readings` has four columns, each breaking the `camelCase` → `snakeCase` round trip a different way:

| column           | property (generated) | round trip re-derives | pattern                     |
| ---------------- | -------------------- | --------------------- | --------------------------- |
| `item1_qty`      | `item1Qty`           | `item_1_qty`          | digit next to an underscore |
| `_internal_flag` | `internalFlag`       | `internal_flag`       | leading underscore          |
| `trailing_`      | `trailing`           | `trailing`            | trailing underscore         |
| `double__space`  | `doubleSpace`        | `double_space`        | doubled underscore          |

None of the generated `@column()` decorators have an explicit `columnName`. Because bug 1 breaks the whole generated file, this is isolated as a standalone copy of that same class in `database/_bug2.ts`. Querying each column fails because Lucid's default naming strategy can't derive the real column name back from the property name:

```bash
node ace bug:2
# [ error ] FAILED: select "item_1_qty" ... - column "item_1_qty" does not exist
# [ error ] FAILED: select "internal_flag" ... - column "internal_flag" does not exist
# [ error ] FAILED: select "trailing" ... - column "trailing" does not exist
# [ error ] FAILED: select "double_space" ... - column "double_space" does not exist
```

## Now with the fix (patch) applied

`patches/@adonisjs__lucid@22.4.2.patch` fixes both bugs. Switch to it and reinstall:

```bash
cp pnpm-workspace.patched.yaml pnpm-workspace.yaml
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

Regenerate and check again — no more collisions, `static table`/`static connection` are set, and every problem column gets an explicit `columnName`:

```bash
node ace schema:generate
npx tsc --noEmit -p .   # no errors
node ace bug:2:patched
# [ success ] OK, {"id":1,"item1Qty":42,"internalFlag":1,"trailing":2,"doubleSpace":3}
```

(`bug:2:patched` queries `ReadingSchema` from the real generated `database/schema.ts` — unlike `bug:2`, which always queries the hardcoded, deliberately-unpatched `database/_bug2.ts` and so always fails, patch or not.)
