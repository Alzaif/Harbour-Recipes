import { randomUUID } from 'node:crypto';
import type { User } from '../domain/entities/user.js';
import type { ClockPort } from '../domain/ports/clock.port.js';
import type { RecipeRepositoryPort } from '../domain/ports/recipe-repository.port.js';
import { ConflictError, NotFoundError, ValidationError } from '../shared/errors.js';
import type {
  CreateRecipeRequestDto,
  RecipeDetailDto,
  RecipeSummaryDto,
  UpdateRecipeRequestDto,
} from '../contracts/api/recipes.v1.js';
import {
  buildRecipeEntity,
  normalizeIngredientInputs,
  toRecipeDetailDto,
  toRecipeSummaryDto,
} from './mappers/recipe.mapper.js';
import type { MealPlanRepositoryPort } from '../domain/ports/meal-plan-repository.port.js';

export interface RecipesServiceDeps {
  readonly recipes: RecipeRepositoryPort;
  readonly mealPlans: MealPlanRepositoryPort;
  readonly clock: ClockPort;
}

export class RecipesService {
  constructor(private readonly deps: RecipesServiceDeps) {}

  async listRecipes(): Promise<readonly RecipeSummaryDto[]> {
    const rows = await this.deps.recipes.listSummaries();
    return rows.map(toRecipeSummaryDto);
  }

  async getRecipe(id: string): Promise<RecipeDetailDto> {
    const recipe = await this.deps.recipes.findById(id);
    if (!recipe) {
      throw new NotFoundError('Recipe not found');
    }
    return toRecipeDetailDto(recipe);
  }

  async createRecipe(actor: User, input: CreateRecipeRequestDto): Promise<RecipeDetailDto> {
    this.validateRecipeInput(input);
    const now = this.deps.clock.now();
    const id = randomUUID();
    const recipe = buildRecipeEntity({
      id,
      title: input.title,
      servings: input.servings,
      instructions: input.instructions ?? '',
      actor,
      now,
    });
    const ingredients = normalizeIngredientInputs(id, input.ingredients, () => randomUUID());
    const saved = await this.deps.recipes.insert(recipe, ingredients);
    return toRecipeDetailDto(saved);
  }

  async updateRecipe(
    id: string,
    input: UpdateRecipeRequestDto,
  ): Promise<RecipeDetailDto> {
    this.validateRecipeInput(input);
    const existing = await this.deps.recipes.findById(id);
    if (!existing) {
      throw new NotFoundError('Recipe not found');
    }
    const now = this.deps.clock.now();
    const recipe = buildRecipeEntity({
      id,
      title: input.title,
      servings: input.servings,
      instructions: input.instructions ?? '',
      actor: { id: existing.createdByUserId } as User,
      now,
      existing,
    });
    const ingredients = normalizeIngredientInputs(id, input.ingredients, () => randomUUID());
    const saved = await this.deps.recipes.update(recipe, ingredients);
    return toRecipeDetailDto(saved);
  }

  async deleteRecipe(id: string): Promise<void> {
    const existing = await this.deps.recipes.findById(id);
    if (!existing) {
      throw new NotFoundError('Recipe not found');
    }
    const inDraft = await this.deps.mealPlans.isRecipeInDraftPlan(id);
    if (inDraft) {
      throw new ConflictError('Recipe is used in the current draft meal plan');
    }
    await this.deps.recipes.delete(id);
  }

  private validateRecipeInput(input: CreateRecipeRequestDto): void {
    if (!input.title?.trim()) {
      throw new ValidationError('title is required');
    }
    if (!Number.isInteger(input.servings) || input.servings < 1) {
      throw new ValidationError('servings must be at least 1');
    }
    if (!input.ingredients?.length) {
      throw new ValidationError('At least one ingredient is required');
    }
    for (const ingredient of input.ingredients) {
      if (!ingredient.name?.trim()) {
        throw new ValidationError('Ingredient name is required');
      }
      if (!Number.isFinite(ingredient.quantity) || ingredient.quantity < 0) {
        throw new ValidationError('Ingredient quantity must be non-negative');
      }
      if (!ingredient.unit?.trim()) {
        throw new ValidationError('Ingredient unit is required');
      }
    }
  }
}
