import type { MealPlanDetailDto, MealPlanSlotDto } from '../../contracts/api/recipes.v1.js';
import type { MealPlanDetail } from '../../domain/entities/meal-plan.js';
import { DAY_NAMES } from '../../domain/services/meal-plan-generator.js';

export function toMealPlanDetailDto(plan: MealPlanDetail): MealPlanDetailDto {
  return {
    id: plan.id,
    weekStart: plan.weekStart,
    status: plan.status,
    createdByUserId: plan.createdByUserId,
    acceptedAt: plan.acceptedAt?.toISOString() ?? null,
    createdAt: plan.createdAt.toISOString(),
    updatedAt: plan.updatedAt.toISOString(),
    slots: plan.slots.map(toMealPlanSlotDto),
  };
}

function toMealPlanSlotDto(slot: MealPlanDetail['slots'][number]): MealPlanSlotDto {
  return {
    id: slot.id,
    dayIndex: slot.dayIndex,
    dayName: DAY_NAMES[slot.dayIndex] ?? `Day ${slot.dayIndex + 1}`,
    mealType: slot.mealType,
    recipeId: slot.recipeId,
    recipeTitle: slot.recipeTitle,
  };
}
