export interface IngredientInputDto {
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly aisleOverride?: string | null;
  readonly sortOrder?: number;
}

export interface IngredientDto {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly unit: 'g' | 'ml' | 'piece';
  readonly aisleOverride: string | null;
  readonly sortOrder: number;
}

export interface RecipeSummaryDto {
  readonly id: string;
  readonly title: string;
  readonly servings: number;
  readonly ingredientCount: number;
  readonly updatedAt: string;
}

export interface RecipeDetailDto extends RecipeSummaryDto {
  readonly instructions: string;
  readonly createdByUserId: string;
  readonly createdAt: string;
  readonly ingredients: readonly IngredientDto[];
}

export interface CreateRecipeRequestDto {
  readonly title: string;
  readonly servings: number;
  readonly instructions?: string;
  readonly ingredients: readonly IngredientInputDto[];
}

export interface UpdateRecipeRequestDto extends CreateRecipeRequestDto {}

export interface MealPlanSlotDto {
  readonly id: string;
  readonly dayIndex: number;
  readonly dayName: string;
  readonly mealType: 'dinner';
  readonly recipeId: string | null;
  readonly recipeTitle: string | null;
}

export interface MealPlanDetailDto {
  readonly id: string;
  readonly weekStart: string;
  readonly status: 'draft' | 'accepted';
  readonly createdByUserId: string;
  readonly acceptedAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly slots: readonly MealPlanSlotDto[];
}

export interface ShoppingListItemDto {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly recipeTitles: readonly string[];
}

export interface ShoppingListAisleDto {
  readonly id: string;
  readonly name: string;
  readonly items: readonly ShoppingListItemDto[];
}

export interface ShoppingListDto {
  readonly aisles: readonly ShoppingListAisleDto[];
}
