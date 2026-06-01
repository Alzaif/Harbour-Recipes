import type {
  Recipe,
  RecipeDetail,
  RecipeIngredient,
  RecipeSummary,
} from '../entities/recipe.js';

export interface RecipeRepositoryPort {
  listSummaries(): Promise<readonly RecipeSummary[]>;
  listIds(): Promise<readonly string[]>;
  findById(id: string): Promise<RecipeDetail | null>;
  insert(recipe: Recipe, ingredients: readonly RecipeIngredient[]): Promise<RecipeDetail>;
  update(
    recipe: Recipe,
    ingredients: readonly RecipeIngredient[],
  ): Promise<RecipeDetail>;
  delete(id: string): Promise<void>;
  findDetailsByIds(ids: readonly string[]): Promise<readonly RecipeDetail[]>;
}
