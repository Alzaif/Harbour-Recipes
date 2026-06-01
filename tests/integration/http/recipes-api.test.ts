import { afterEach, describe, expect, it } from 'vitest';
import { rm } from 'node:fs/promises';
import { createTestApp } from '../../helpers/test-app.js';

describe('recipes API', () => {
  let dataDir = '';

  afterEach(async () => {
    if (dataDir) {
      await rm(dataDir, { recursive: true, force: true });
    }
  });

  it('creates a recipe, plans dinners, and builds a shopping list', async () => {
    const { app, deps } = await createTestApp();
    dataDir = deps.config.DATA_DIR;

    const create = await app.request('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Tomato Pasta',
        servings: 2,
        instructions: 'Cook pasta.',
        ingredients: [
          { name: 'Spaghetti', quantity: 200, unit: 'g' },
          { name: 'Tomato', quantity: 2, unit: 'piece' },
        ],
      }),
    });
    expect(create.status).toBe(201);

    const createTwo = await app.request('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Chicken Salad',
        servings: 2,
        ingredients: [{ name: 'Chicken breast', quantity: 300, unit: 'g' }],
      }),
    });
    expect(createTwo.status).toBe(201);

    const plan = await app.request('/api/meal-plans/current');
    expect(plan.status).toBe(200);
    const planBody = (await plan.json()) as { id: string; slots: unknown[] };
    expect(planBody.slots.length).toBe(7);

    const accept = await app.request(`/api/meal-plans/${planBody.id}/accept`, {
      method: 'POST',
    });
    expect(accept.status).toBe(200);

    const shopping = await app.request('/api/shopping-list/latest?unit=metric');
    expect(shopping.status).toBe(200);
    const list = (await shopping.json()) as { aisles: { items: unknown[] }[] };
    expect(list.aisles.length).toBeGreaterThan(0);
  });
});
