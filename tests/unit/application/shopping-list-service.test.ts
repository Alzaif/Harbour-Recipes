import { describe, expect, it, vi } from 'vitest';
import { ShoppingListService } from '@/application/shopping-list-service';
import type { MealPlanRepositoryPort } from '@/domain/ports/meal-plan-repository.port';
import type { RecipeRepositoryPort } from '@/domain/ports/recipe-repository.port';

describe('ShoppingListService', () => {
  it('requires an accepted plan', async () => {
    const mealPlans: MealPlanRepositoryPort = {
      findByWeekStart: vi.fn(),
      findLatestAccepted: vi.fn(),
      findById: vi.fn(async () => ({
        id: 'plan-1',
        weekStart: '2026-05-25',
        status: 'draft',
        createdByUserId: 'user-1',
        acceptedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        slots: [],
      })),
      insert: vi.fn(),
      replaceSlots: vi.fn(),
      updateSlot: vi.fn(),
      accept: vi.fn(),
      isRecipeInDraftPlan: vi.fn(),
    };
    const recipes: RecipeRepositoryPort = {
      listSummaries: vi.fn(),
      listIds: vi.fn(),
      findById: vi.fn(),
      insert: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findDetailsByIds: vi.fn(async () => []),
    };

    const service = new ShoppingListService({ recipes, mealPlans });
    await expect(service.buildForPlan('plan-1', 'metric')).rejects.toThrow(
      'Shopping list is available only for accepted meal plans',
    );
  });
});
