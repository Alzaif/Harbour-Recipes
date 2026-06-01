import { describe, expect, it, vi } from 'vitest';
import { RecipesService } from '@/application/recipes-service';
import type { MealPlanRepositoryPort } from '@/domain/ports/meal-plan-repository.port';
import type { RecipeRepositoryPort } from '@/domain/ports/recipe-repository.port';

const actor = {
  id: 'user-1',
  email: 'a@harbour.local',
  displayName: 'Alice',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('RecipesService', () => {
  it('creates a recipe with canonical ingredients', async () => {
    const recipes: RecipeRepositoryPort = {
      listSummaries: vi.fn(async () => []),
      listIds: vi.fn(async () => []),
      findById: vi.fn(async () => null),
      insert: vi.fn(async (recipe, ingredients) => ({
        ...recipe,
        ingredients,
      })),
      update: vi.fn(),
      delete: vi.fn(),
      findDetailsByIds: vi.fn(async () => []),
    };
    const mealPlans: MealPlanRepositoryPort = {
      findByWeekStart: vi.fn(),
      findLatestAccepted: vi.fn(),
      findById: vi.fn(),
      insert: vi.fn(),
      replaceSlots: vi.fn(),
      updateSlot: vi.fn(),
      accept: vi.fn(),
      isRecipeInDraftPlan: vi.fn(async () => false),
    };

    const service = new RecipesService({
      recipes,
      mealPlans,
      clock: { now: () => new Date('2026-05-28T12:00:00Z') },
    });

    const created = await service.createRecipe(actor, {
      title: 'Pasta',
      servings: 2,
      ingredients: [{ name: 'Spaghetti', quantity: 200, unit: 'g' }],
    });

    expect(created.title).toBe('Pasta');
    expect(recipes.insert).toHaveBeenCalled();
  });
});
