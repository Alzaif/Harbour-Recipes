# harbour-recipes

Hexagonal TypeScript satellite: Hono API, SQLite, React UI.

## Layout

- `src/domain/` — recipes, meal plans, unit conversion, aisle resolver
- `src/application/` — recipes, meal planner, shopping list services
- `src/infrastructure/` — SQLite, HTTP, gateway identity (`app:recipes`)
- `src/presentation/` — mobile-first React app with Recipes / Plan / Shop tabs

## Tests

Mirror `src/` under `tests/unit`, `tests/contract`, and `tests/integration`.
