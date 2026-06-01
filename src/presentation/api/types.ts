export type UnitPreference = 'metric' | 'imperial';

export type CanonicalUnit = 'g' | 'ml' | 'piece';

export interface IngredientInput {
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly aisleOverride?: string | null;
  readonly sortOrder?: number;
}

export interface Ingredient {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly unit: CanonicalUnit;
  readonly aisleOverride: string | null;
  readonly sortOrder: number;
}

export interface RecipeSummary {
  readonly id: string;
  readonly title: string;
  readonly servings: number;
  readonly ingredientCount: number;
  readonly updatedAt: string;
}

export interface RecipeDetail extends RecipeSummary {
  readonly instructions: string;
  readonly createdByUserId: string;
  readonly createdAt: string;
  readonly ingredients: readonly Ingredient[];
}

export interface CreateRecipeRequest {
  readonly title: string;
  readonly servings: number;
  readonly instructions?: string;
  readonly ingredients: readonly IngredientInput[];
}

export interface MealPlanSlot {
  readonly id: string;
  readonly dayIndex: number;
  readonly dayName: string;
  readonly mealType: 'dinner';
  readonly recipeId: string | null;
  readonly recipeTitle: string | null;
}

export interface MealPlanDetail {
  readonly id: string;
  readonly weekStart: string;
  readonly status: 'draft' | 'accepted';
  readonly createdByUserId: string;
  readonly acceptedAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly slots: readonly MealPlanSlot[];
}

export interface ShoppingListItem {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly recipeTitles: readonly string[];
}

export interface ShoppingListAisle {
  readonly id: string;
  readonly name: string;
  readonly items: readonly ShoppingListItem[];
}

export interface ShoppingList {
  readonly aisles: readonly ShoppingListAisle[];
}

export type AppTab = 'recipes' | 'plan' | 'shop';

export const INPUT_UNITS = [
  'g',
  'kg',
  'ml',
  'l',
  'tsp',
  'tbsp',
  'piece',
  'oz',
  'lb',
  'fl_oz',
  'cup',
] as const;

export const SHOPPING_AISLES = [
  { id: 'produce', name: 'Produce' },
  { id: 'meat', name: 'Meat and poultry' },
  { id: 'seafood', name: 'Fish and seafood' },
  { id: 'dairy', name: 'Dairy and eggs' },
  { id: 'bakery', name: 'Bakery' },
  { id: 'frozen', name: 'Frozen' },
  { id: 'pantry', name: 'Pantry and canned' },
  { id: 'grains', name: 'Pasta, rice and grains' },
  { id: 'spices', name: 'Spices and seasonings' },
  { id: 'oils', name: 'Oils and vinegars' },
  { id: 'condiments', name: 'Condiments and sauces' },
  { id: 'baking', name: 'Baking' },
  { id: 'beverages', name: 'Beverages' },
  { id: 'other', name: 'Other' },
] as const;
