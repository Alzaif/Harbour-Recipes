# Harbour Recipes MVP

**Scope:** household-shared recipes, weekly dinner planner, and shopping list at `recipes.harbour.local`.

## Sharing model

One library for the home. Any user with `app:recipes` can create, edit, delete recipes, manage the draft meal plan, and accept plans. `createdByUserId` is stored for audit only.

## Units

Ingredients are stored in canonical metric units (`g`, `ml`, `piece`). The UI defaults to metric display and can switch to imperial without changing stored values.

## Meal planner

- Seven dinner slots (Monday–Sunday) for the current week
- Auto-generates unique recipes when possible
- Removing a slot picks a previously unchosen recipe when available
- Accepting a plan enables the shopping list

## Shopping list

Aggregates ingredients from all recipes in the accepted plan, merges duplicate lines, and groups them by aisle using keyword rules with optional manual aisle overrides per ingredient.

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/recipes` | List recipes |
| POST | `/api/recipes` | Create recipe |
| GET/PATCH/DELETE | `/api/recipes/:id` | Recipe detail / update / delete |
| GET | `/api/meal-plans/current` | Current week draft or accepted plan |
| POST | `/api/meal-plans/current/regenerate` | Regenerate all dinner slots |
| PATCH/DELETE | `/api/meal-plans/:id/slots/:dayIndex` | Swap or remove-and-replace |
| POST | `/api/meal-plans/:id/accept` | Accept plan |
| GET | `/api/shopping-list/latest?unit=` | Latest accepted shopping list |

## Auth

- Scope: `app:recipes`
- Host: `recipes.harbour.local`
- ForwardAuth + gateway headers (same as other Harbour satellites)
