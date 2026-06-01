import { Hono } from 'hono';
import type { RecipesDependencies } from '../../bootstrap/create-recipes-dependencies.js';
import type {
  CreateRecipeRequestDto,
  UpdateRecipeRequestDto,
} from '../../contracts/api/recipes.v1.js';
import type { UnitPreference } from '../../domain/value-objects/measurement-unit.js';
import { ValidationError } from '../../shared/errors.js';
import type { AppVariables } from './gateway-identity.js';
import { createGatewayIdentityMiddleware } from './gateway-identity.js';
import { handleError } from './error-handler.js';

function parseUnitPreference(raw: string | undefined): UnitPreference {
  return raw === 'imperial' ? 'imperial' : 'metric';
}

export function createApp(deps: RecipesDependencies) {
  const app = new Hono();

  app.onError((err, c) => handleError(err, c));

  app.get('/health', (c) => c.json({ status: 'ok' }));
  app.get('/version', (c) =>
    c.json({
      name: deps.config.PACKAGE_NAME,
      version: deps.config.PACKAGE_VERSION,
    }),
  );

  const api = new Hono<{ Variables: AppVariables }>();
  api.use('*', createGatewayIdentityMiddleware(deps.config, deps.users));

  api.get('/recipes', async (c) => c.json(await deps.recipes.listRecipes()));

  api.post('/recipes', async (c) => {
    const body = await c.req.json<CreateRecipeRequestDto>();
    const created = await deps.recipes.createRecipe(c.get('user'), body);
    return c.json(created, 201);
  });

  api.get('/recipes/:id', async (c) => {
    const recipe = await deps.recipes.getRecipe(c.req.param('id'));
    return c.json(recipe);
  });

  api.patch('/recipes/:id', async (c) => {
    const body = await c.req.json<UpdateRecipeRequestDto>();
    const updated = await deps.recipes.updateRecipe(c.req.param('id'), body);
    return c.json(updated);
  });

  api.delete('/recipes/:id', async (c) => {
    await deps.recipes.deleteRecipe(c.req.param('id'));
    return c.body(null, 204);
  });

  api.get('/meal-plans/current', async (c) => {
    const plan = await deps.mealPlanner.getCurrentPlan(c.get('user'));
    return c.json(plan);
  });

  api.post('/meal-plans/current/regenerate', async (c) => {
    const plan = await deps.mealPlanner.regenerateCurrentPlan(c.get('user'));
    return c.json(plan);
  });

  api.get('/meal-plans/latest-accepted', async (c) => {
    const plan = await deps.mealPlanner.getLatestAcceptedPlan();
    return c.json(plan);
  });

  api.patch('/meal-plans/:id/slots/:dayIndex', async (c) => {
    const body = await c.req.json<{ recipeId?: string }>();
    if (!body.recipeId) {
      throw new ValidationError('recipeId is required');
    }
    const dayIndex = Number(c.req.param('dayIndex'));
    const plan = await deps.mealPlanner.swapSlot(c.req.param('id'), dayIndex, body.recipeId);
    return c.json(plan);
  });

  api.delete('/meal-plans/:id/slots/:dayIndex', async (c) => {
    const dayIndex = Number(c.req.param('dayIndex'));
    const plan = await deps.mealPlanner.removeSlot(c.req.param('id'), dayIndex);
    return c.json(plan);
  });

  api.post('/meal-plans/:id/accept', async (c) => {
    const plan = await deps.mealPlanner.acceptPlan(c.req.param('id'));
    return c.json(plan);
  });

  api.get('/meal-plans/:id/shopping-list', async (c) => {
    const preference = parseUnitPreference(c.req.query('unit'));
    const list = await deps.shoppingList.buildForPlan(c.req.param('id'), preference);
    return c.json(list);
  });

  api.get('/shopping-list/latest', async (c) => {
    const preference = parseUnitPreference(c.req.query('unit'));
    const list = await deps.shoppingList.buildForLatestAccepted(preference);
    return c.json(list);
  });

  app.route('/api', api);

  return app;
}
