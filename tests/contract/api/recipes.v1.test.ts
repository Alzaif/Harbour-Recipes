import { describe, expect, it } from 'vitest';
import type { RecipeDetailDto } from '@/contracts/api/recipes.v1';

describe('recipes contract', () => {
  it('matches the recipe detail shape', () => {
    const sample: RecipeDetailDto = {
      id: 'recipe-1',
      title: 'Pasta',
      servings: 4,
      ingredientCount: 1,
      updatedAt: '2026-05-28T12:00:00.000Z',
      instructions: 'Boil and serve.',
      createdByUserId: 'user-1',
      createdAt: '2026-05-28T12:00:00.000Z',
      ingredients: [
        {
          id: 'ing-1',
          name: 'Spaghetti',
          quantity: 400,
          unit: 'g',
          aisleOverride: null,
          sortOrder: 0,
        },
      ],
    };

    expect(sample.ingredients[0]?.unit).toBe('g');
  });
});
