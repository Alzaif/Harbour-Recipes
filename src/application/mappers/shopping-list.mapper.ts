import type {
  ShoppingListDto,
  ShoppingListItemDto,
} from '../../contracts/api/recipes.v1.js';
import { resolveAisle } from '../../domain/services/aisle-resolver.js';
import {
  SHOPPING_AISLES,
  aisleName,
  type ShoppingAisleId,
} from '../../domain/value-objects/shopping-aisle.js';
import {
  toDisplay,
  type CanonicalQuantity,
  type UnitPreference,
} from '../../domain/value-objects/measurement-unit.js';
import type { RecipeDetail } from '../../domain/entities/recipe.js';

interface AggregatedItem {
  readonly key: string;
  readonly name: string;
  readonly canonical: CanonicalQuantity;
  readonly aisleId: ShoppingAisleId;
  readonly recipeTitles: Set<string>;
}

export function buildShoppingListDto(
  recipes: readonly RecipeDetail[],
  preference: UnitPreference,
): ShoppingListDto {
  const aggregated = new Map<string, AggregatedItem>();

  for (const recipe of recipes) {
    for (const ingredient of recipe.ingredients) {
      const normalizedName = ingredient.name.trim().toLowerCase();
      const key = `${normalizedName}:${ingredient.unit}`;
      const aisleId = resolveAisle(ingredient.name, ingredient.aisleOverride);
      const existing = aggregated.get(key);
      if (existing) {
        aggregated.set(key, {
          ...existing,
          canonical: {
            quantity: existing.canonical.quantity + ingredient.quantity,
            unit: ingredient.unit,
          },
          recipeTitles: new Set([...existing.recipeTitles, recipe.title]),
        });
      } else {
        aggregated.set(key, {
          key,
          name: ingredient.name.trim(),
          canonical: { quantity: ingredient.quantity, unit: ingredient.unit },
          aisleId,
          recipeTitles: new Set([recipe.title]),
        });
      }
    }
  }

  const byAisle = new Map<ShoppingAisleId, ShoppingListItemDto[]>();
  for (const item of aggregated.values()) {
    const display = toDisplay(item.canonical, preference);
    const dto: ShoppingListItemDto = {
      id: item.key,
      name: item.name,
      quantity: display.quantity,
      unit: display.unit,
      recipeTitles: [...item.recipeTitles].sort(),
    };
    const list = byAisle.get(item.aisleId) ?? [];
    list.push(dto);
    byAisle.set(item.aisleId, list);
  }

  const aisles = SHOPPING_AISLES.filter((aisle) => byAisle.has(aisle.id)).map((aisle) => ({
    id: aisle.id,
    name: aisleName(aisle.id),
    items: (byAisle.get(aisle.id) ?? []).sort((left, right) => left.name.localeCompare(right.name)),
  }));

  return { aisles };
}
