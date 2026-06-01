import type { RecipeRepositoryPort } from '../domain/ports/recipe-repository.port.js';
import type { MealPlanRepositoryPort } from '../domain/ports/meal-plan-repository.port.js';
import type { UnitPreference } from '../domain/value-objects/measurement-unit.js';
import { ConflictError, NotFoundError } from '../shared/errors.js';
import type { ShoppingListDto } from '../contracts/api/recipes.v1.js';
import { buildShoppingListDto } from './mappers/shopping-list.mapper.js';

export interface ShoppingListServiceDeps {
  readonly recipes: RecipeRepositoryPort;
  readonly mealPlans: MealPlanRepositoryPort;
}

export class ShoppingListService {
  constructor(private readonly deps: ShoppingListServiceDeps) {}

  async buildForPlan(planId: string, preference: UnitPreference): Promise<ShoppingListDto> {
    const plan = await this.deps.mealPlans.findById(planId);
    if (!plan) {
      throw new NotFoundError('Meal plan not found');
    }
    if (plan.status !== 'accepted') {
      throw new ConflictError('Shopping list is available only for accepted meal plans');
    }

    const recipeIds = [...new Set(plan.slots.map((slot) => slot.recipeId).filter(Boolean))] as string[];
    const recipes = await this.deps.recipes.findDetailsByIds(recipeIds);
    return buildShoppingListDto(recipes, preference);
  }

  async buildForLatestAccepted(preference: UnitPreference): Promise<ShoppingListDto | null> {
    const plan = await this.deps.mealPlans.findLatestAccepted();
    if (!plan) {
      return null;
    }
    return this.buildForPlan(plan.id, preference);
  }
}
