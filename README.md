# harbour-recipes

Household **shared recipe library** with weekly dinner planning and aisle-grouped shopping lists.

## Features

- Create, edit, and delete recipes with ingredients and quantities
- Metric storage with metric/imperial display toggle
- Auto-generated 7-day dinner plan with swap and remove-to-replace
- Shopping list grouped by standard supermarket aisles after accepting a plan

## Local development

```bash
npm install
cp config/env.example .env
npm run dev
```

- API: http://localhost:3007
- Web: http://localhost:5177

## Production

Deployed via `harbour-infra/compose` as `harbour-recipes` at `https://recipes.harbour.local`.

Grant access:

```bash
./harbour-infra/scripts/user-admin.sh users grant-app --email you@harbour.local --app recipes
```

## Data

SQLite metadata at `RECIPES_DB_PATH` (`/data/recipes.db` in the container).
