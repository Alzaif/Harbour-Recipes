export type MealPlanStatus = 'draft' | 'accepted';
export type MealType = 'dinner';

export interface MealPlanSlot {
  readonly id: string;
  readonly planId: string;
  readonly dayIndex: number;
  readonly mealType: MealType;
  readonly recipeId: string | null;
}

export interface MealPlan {
  readonly id: string;
  readonly weekStart: string;
  readonly status: MealPlanStatus;
  readonly createdByUserId: string;
  readonly acceptedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface MealPlanSlotView extends MealPlanSlot {
  readonly recipeTitle: string | null;
}

export interface MealPlanDetail extends MealPlan {
  readonly slots: readonly MealPlanSlotView[];
}
