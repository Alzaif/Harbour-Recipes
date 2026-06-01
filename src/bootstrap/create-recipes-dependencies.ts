import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { MealPlannerService } from '../application/meal-planner-service.js';
import { RecipesService } from '../application/recipes-service.js';
import { ShoppingListService } from '../application/shopping-list-service.js';
import { SystemClock } from '../infrastructure/adapters/system-clock.js';
import { loadConfig, type RecipesConfig } from '../infrastructure/config/load-config.js';
import { createDatabase } from '../infrastructure/persistence/create-database.js';
import { SqliteMealPlanRepository } from '../infrastructure/persistence/sqlite-meal-plan-repository.js';
import { SqliteRecipeRepository } from '../infrastructure/persistence/sqlite-recipe-repository.js';
import { SqliteUserRepository } from '../infrastructure/persistence/sqlite-user-repository.js';

export interface RecipesDependencies {
  readonly config: RecipesConfig;
  readonly users: SqliteUserRepository;
  readonly recipes: RecipesService;
  readonly mealPlanner: MealPlannerService;
  readonly shoppingList: ShoppingListService;
}

export async function createRecipesDependencies(
  env: NodeJS.ProcessEnv = process.env,
): Promise<RecipesDependencies> {
  const config = loadConfig(env);
  await mkdir(config.DATA_DIR, { recursive: true });
  await mkdir(dirname(config.DB_PATH), { recursive: true });

  const { db } = createDatabase(config.DB_PATH);
  const clock = new SystemClock();
  const users = new SqliteUserRepository(db, clock);
  const recipeRepo = new SqliteRecipeRepository(db);
  const mealPlanRepo = new SqliteMealPlanRepository(db);

  const recipes = new RecipesService({
    recipes: recipeRepo,
    mealPlans: mealPlanRepo,
    clock,
  });
  const mealPlanner = new MealPlannerService({
    recipes: recipeRepo,
    mealPlans: mealPlanRepo,
    clock,
  });
  const shoppingList = new ShoppingListService({
    recipes: recipeRepo,
    mealPlans: mealPlanRepo,
  });

  return { config, users, recipes, mealPlanner, shoppingList };
}
