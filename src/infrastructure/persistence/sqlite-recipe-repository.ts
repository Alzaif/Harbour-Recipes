import { asc, count, eq, inArray } from 'drizzle-orm';
import type {
  Recipe,
  RecipeDetail,
  RecipeIngredient,
  RecipeSummary,
} from '../../domain/entities/recipe.js';
import type { RecipeRepositoryPort } from '../../domain/ports/recipe-repository.port.js';
import type { CanonicalUnit } from '../../domain/value-objects/measurement-unit.js';
import type { ShoppingAisleId } from '../../domain/value-objects/shopping-aisle.js';
import { NotFoundError } from '../../shared/errors.js';
import type { RecipesDatabase } from './create-database.js';
import { recipeIngredients, recipes } from './schema.js';

function mapIngredient(row: typeof recipeIngredients.$inferSelect): RecipeIngredient {
  return {
    id: row.id,
    recipeId: row.recipeId,
    name: row.name,
    quantity: row.quantity,
    unit: row.unit as CanonicalUnit,
    aisleOverride: (row.aisleOverride as ShoppingAisleId | null) ?? null,
    sortOrder: row.sortOrder,
  };
}

function mapRecipe(row: typeof recipes.$inferSelect): Recipe {
  return {
    id: row.id,
    title: row.title,
    servings: row.servings,
    instructions: row.instructions,
    createdByUserId: row.createdByUserId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class SqliteRecipeRepository implements RecipeRepositoryPort {
  constructor(private readonly db: RecipesDatabase) {}

  async listSummaries(): Promise<readonly RecipeSummary[]> {
    const rows = await this.db.select().from(recipes).orderBy(asc(recipes.title));
    const counts = await this.db
      .select({
        recipeId: recipeIngredients.recipeId,
        value: count(),
      })
      .from(recipeIngredients)
      .groupBy(recipeIngredients.recipeId);

    const countByRecipe = new Map(counts.map((row) => [row.recipeId, Number(row.value)]));

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      servings: row.servings,
      ingredientCount: countByRecipe.get(row.id) ?? 0,
      updatedAt: row.updatedAt,
    }));
  }

  async listIds(): Promise<readonly string[]> {
    const rows = await this.db.select({ id: recipes.id }).from(recipes).orderBy(asc(recipes.title));
    return rows.map((row) => row.id);
  }

  async findById(id: string): Promise<RecipeDetail | null> {
    const rows = await this.db.select().from(recipes).where(eq(recipes.id, id)).limit(1);
    if (!rows[0]) {
      return null;
    }
    const ingredients = await this.db
      .select()
      .from(recipeIngredients)
      .where(eq(recipeIngredients.recipeId, id))
      .orderBy(asc(recipeIngredients.sortOrder), asc(recipeIngredients.name));
    return {
      ...mapRecipe(rows[0]),
      ingredients: ingredients.map(mapIngredient),
    };
  }

  async insert(recipe: Recipe, ingredients: readonly RecipeIngredient[]): Promise<RecipeDetail> {
    await this.db.insert(recipes).values({
      id: recipe.id,
      title: recipe.title,
      servings: recipe.servings,
      instructions: recipe.instructions,
      createdByUserId: recipe.createdByUserId,
      createdAt: recipe.createdAt,
      updatedAt: recipe.updatedAt,
    });
    if (ingredients.length > 0) {
      await this.db.insert(recipeIngredients).values(
        ingredients.map((ingredient) => ({
          id: ingredient.id,
          recipeId: ingredient.recipeId,
          name: ingredient.name,
          quantity: ingredient.quantity,
          unit: ingredient.unit,
          aisleOverride: ingredient.aisleOverride,
          sortOrder: ingredient.sortOrder,
        })),
      );
    }
    return (await this.findById(recipe.id))!;
  }

  async update(recipe: Recipe, ingredients: readonly RecipeIngredient[]): Promise<RecipeDetail> {
    const existing = await this.findById(recipe.id);
    if (!existing) {
      throw new NotFoundError('Recipe not found');
    }
    await this.db
      .update(recipes)
      .set({
        title: recipe.title,
        servings: recipe.servings,
        instructions: recipe.instructions,
        updatedAt: recipe.updatedAt,
      })
      .where(eq(recipes.id, recipe.id));
    await this.db.delete(recipeIngredients).where(eq(recipeIngredients.recipeId, recipe.id));
    if (ingredients.length > 0) {
      await this.db.insert(recipeIngredients).values(
        ingredients.map((ingredient) => ({
          id: ingredient.id,
          recipeId: ingredient.recipeId,
          name: ingredient.name,
          quantity: ingredient.quantity,
          unit: ingredient.unit,
          aisleOverride: ingredient.aisleOverride,
          sortOrder: ingredient.sortOrder,
        })),
      );
    }
    return (await this.findById(recipe.id))!;
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(recipes).where(eq(recipes.id, id));
  }

  async findDetailsByIds(ids: readonly string[]): Promise<readonly RecipeDetail[]> {
    if (ids.length === 0) {
      return [];
    }
    const rows = await this.db.select().from(recipes).where(inArray(recipes.id, [...ids]));
    const ingredientRows = await this.db
      .select()
      .from(recipeIngredients)
      .where(inArray(recipeIngredients.recipeId, [...ids]))
      .orderBy(asc(recipeIngredients.sortOrder), asc(recipeIngredients.name));

    const ingredientsByRecipe = new Map<string, RecipeIngredient[]>();
    for (const row of ingredientRows) {
      const list = ingredientsByRecipe.get(row.recipeId) ?? [];
      list.push(mapIngredient(row));
      ingredientsByRecipe.set(row.recipeId, list);
    }

    return rows.map((row) => ({
      ...mapRecipe(row),
      ingredients: ingredientsByRecipe.get(row.id) ?? [],
    }));
  }
}
