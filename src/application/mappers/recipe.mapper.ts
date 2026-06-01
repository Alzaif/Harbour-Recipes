import type {
  CreateRecipeRequestDto,
  IngredientDto,
  RecipeDetailDto,
  RecipeSummaryDto,
  UpdateRecipeRequestDto,
} from '../../contracts/api/recipes.v1.js';
import type { Recipe, RecipeDetail, RecipeIngredient } from '../../domain/entities/recipe.js';
import type { User } from '../../domain/entities/user.js';
import {
  parseInputUnit,
  toCanonical,
} from '../../domain/value-objects/measurement-unit.js';
import type { ShoppingAisleId } from '../../domain/value-objects/shopping-aisle.js';
import { isShoppingAisleId } from '../../domain/value-objects/shopping-aisle.js';

export function toRecipeSummaryDto(recipe: {
  id: string;
  title: string;
  servings: number;
  ingredientCount: number;
  updatedAt: Date;
}): RecipeSummaryDto {
  return {
    id: recipe.id,
    title: recipe.title,
    servings: recipe.servings,
    ingredientCount: recipe.ingredientCount,
    updatedAt: recipe.updatedAt.toISOString(),
  };
}

export function toIngredientDto(ingredient: RecipeIngredient): IngredientDto {
  return {
    id: ingredient.id,
    name: ingredient.name,
    quantity: ingredient.quantity,
    unit: ingredient.unit,
    aisleOverride: ingredient.aisleOverride,
    sortOrder: ingredient.sortOrder,
  };
}

export function toRecipeDetailDto(recipe: RecipeDetail): RecipeDetailDto {
  return {
    id: recipe.id,
    title: recipe.title,
    servings: recipe.servings,
    instructions: recipe.instructions,
    createdByUserId: recipe.createdByUserId,
    createdAt: recipe.createdAt.toISOString(),
    updatedAt: recipe.updatedAt.toISOString(),
    ingredients: recipe.ingredients.map(toIngredientDto),
  };
}

export function mapIngredientInput(
  recipeId: string,
  input: CreateRecipeRequestDto['ingredients'][number],
  index: number,
  id: string,
): RecipeIngredient {
  const unit = parseInputUnit(input.unit);
  const canonical = toCanonical(input.quantity, unit);
  const aisleOverride =
    input.aisleOverride && isShoppingAisleId(input.aisleOverride)
      ? (input.aisleOverride as ShoppingAisleId)
      : null;

  return {
    id,
    recipeId,
    name: input.name.trim(),
    quantity: canonical.quantity,
    unit: canonical.unit,
    aisleOverride,
    sortOrder: input.sortOrder ?? index,
  };
}

export function buildRecipeEntity(
  params: {
    id: string;
    title: string;
    servings: number;
    instructions: string;
    actor: User;
    now: Date;
    existing?: Recipe;
  },
): Recipe {
  return {
    id: params.id,
    title: params.title.trim(),
    servings: params.servings,
    instructions: params.instructions.trim(),
    createdByUserId: params.existing?.createdByUserId ?? params.actor.id,
    createdAt: params.existing?.createdAt ?? params.now,
    updatedAt: params.now,
  };
}

export function normalizeIngredientInputs(
  recipeId: string,
  ingredients: readonly CreateRecipeRequestDto['ingredients'],
  createId: () => string,
): RecipeIngredient[] {
  return ingredients.map((ingredient, index) =>
    mapIngredientInput(recipeId, ingredient, index, createId()),
  );
}
