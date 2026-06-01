import type { MealPlan, MealPlanDetail, MealPlanSlot } from '../entities/meal-plan.js';

export interface MealPlanRepositoryPort {
  findByWeekStart(weekStart: string): Promise<MealPlanDetail | null>;
  findLatestAccepted(): Promise<MealPlanDetail | null>;
  findById(id: string): Promise<MealPlanDetail | null>;
  insert(plan: MealPlan, slots: readonly MealPlanSlot[]): Promise<MealPlanDetail>;
  replaceSlots(planId: string, slots: readonly MealPlanSlot[]): Promise<MealPlanDetail>;
  updateSlot(planId: string, dayIndex: number, recipeId: string | null): Promise<MealPlanDetail>;
  accept(planId: string, acceptedAt: Date): Promise<MealPlanDetail>;
  isRecipeInDraftPlan(recipeId: string): Promise<boolean>;
}
