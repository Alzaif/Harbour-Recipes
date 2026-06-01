import type { CanonicalUnit } from '../value-objects/measurement-unit.js';
import type { ShoppingAisleId } from '../value-objects/shopping-aisle.js';

export interface RecipeIngredient {
  readonly id: string;
  readonly recipeId: string;
  readonly name: string;
  readonly quantity: number;
  readonly unit: CanonicalUnit;
  readonly aisleOverride: ShoppingAisleId | null;
  readonly sortOrder: number;
}

export interface Recipe {
  readonly id: string;
  readonly title: string;
  readonly servings: number;
  readonly instructions: string;
  readonly createdByUserId: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface RecipeSummary {
  readonly id: string;
  readonly title: string;
  readonly servings: number;
  readonly ingredientCount: number;
  readonly updatedAt: Date;
}

export interface RecipeDetail extends Recipe {
  readonly ingredients: readonly RecipeIngredient[];
}
