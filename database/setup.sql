-- Minimal repro schema for the two schema:generate bugs.
-- Run with: docker exec -i lucid_repro_postgres psql -U repro -d repro < database/setup.sql

-- Bug 1: same table name ("orders") in two different DB schemas.
-- schema:generate names classes purely from the table name, so both
-- collapse into a single `export class OrderSchema`.
CREATE SCHEMA IF NOT EXISTS app;

CREATE TABLE public.orders (id INT PRIMARY KEY);
CREATE TABLE app.orders (id INT PRIMARY KEY);

-- Bug 2: camelCase(columnName) -> snakeCase(...) doesn't always come back to
-- the original column name. Not just digits: leading/trailing underscores
-- and double underscores break the round trip too.
CREATE TABLE public.readings (
  id INT PRIMARY KEY,
  item1_qty INT NOT NULL,        -- digit next to an underscore
  _internal_flag INT NOT NULL,   -- leading underscore
  trailing_ INT NOT NULL,        -- trailing underscore
  double__space INT NOT NULL     -- doubled underscore
);

INSERT INTO public.readings (id, item1_qty, _internal_flag, trailing_, double__space)
VALUES (1, 42, 1, 2, 3);
