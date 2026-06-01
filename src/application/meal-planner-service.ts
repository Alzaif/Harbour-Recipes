import { randomUUID } from 'node:crypto';
import type { User } from '../domain/entities/user.js';
import type { MealPlan, MealPlanSlot } from '../domain/entities/meal-plan.js';
import type { ClockPort } from '../domain/ports/clock.port.js';
import type { MealPlanRepositoryPort } from '../domain/ports/meal-plan-repository.port.js';
import type { RecipeRepositoryPort } from '../domain/ports/recipe-repository.port.js';
import {
  mondayOfWeek,
  pickReplacementRecipeId,
  pickUniqueRecipeIds,
} from '../domain/services/meal-plan-generator.js';
import { ConflictError, NotFoundError, ValidationError } from '../shared/errors.js';
import type { MealPlanDetail } from '../domain/entities/meal-plan.js';
import type { MealPlanDetailDto } from '../contracts/api/recipes.v1.js';
import { toMealPlanDetailDto } from './mappers/meal-plan.mapper.js';

export interface MealPlannerServiceDeps {
  readonly recipes: RecipeRepositoryPort;
  readonly mealPlans: MealPlanRepositoryPort;
  readonly clock: ClockPort;
}

const DINNER_SLOT_COUNT = 7;

export class MealPlannerService {
  constructor(private readonly deps: MealPlannerServiceDeps) {}

  async getCurrentPlan(actor: User): Promise<MealPlanDetailDto> {
    const weekStart = mondayOfWeek(this.deps.clock.now());
    const existing = await this.deps.mealPlans.findByWeekStart(weekStart);
    if (existing) {
      if (existing.status === 'accepted') {
        return toMealPlanDetailDto(existing);
      }
      return toMealPlanDetailDto(await this.ensureSevenSlots(existing.id, existing.slots));
    }
    return toMealPlanDetailDto(await this.createDraftPlan(actor, weekStart));
  }

  async regenerateCurrentPlan(actor: User): Promise<MealPlanDetailDto> {
    const weekStart = mondayOfWeek(this.deps.clock.now());
    const plan = await this.getOrCreateDraft(actor, weekStart);
    const slots = await this.buildGeneratedSlots(plan.id);
    const updated = await this.deps.mealPlans.replaceSlots(plan.id, slots);
    return toMealPlanDetailDto(updated);
  }

  async swapSlot(planId: string, dayIndex: number, recipeId: string): Promise<MealPlanDetailDto> {
    const plan = await this.requireDraftPlan(planId);
    this.assertValidDayIndex(dayIndex);
    const recipe = await this.deps.recipes.findById(recipeId);
    if (!recipe) {
      throw new NotFoundError('Recipe not found');
    }
    const updated = await this.deps.mealPlans.updateSlot(planId, dayIndex, recipeId);
    return toMealPlanDetailDto(updated);
  }

  async removeSlot(planId: string, dayIndex: number): Promise<MealPlanDetailDto> {
    const plan = await this.requireDraftPlan(planId);
    this.assertValidDayIndex(dayIndex);
    const pool = await this.deps.recipes.listIds();
    const usedRecipeIds = plan.slots
      .filter((slot) => slot.dayIndex !== dayIndex && slot.recipeId)
      .map((slot) => slot.recipeId!) ;
    const replacement = pickReplacementRecipeId(pool, usedRecipeIds);
    const updated = await this.deps.mealPlans.updateSlot(planId, dayIndex, replacement);
    return toMealPlanDetailDto(updated);
  }

  async acceptPlan(planId: string): Promise<MealPlanDetailDto> {
    const plan = await this.requireDraftPlan(planId);
    const filledSlots = plan.slots.filter((slot) => slot.recipeId);
    if (filledSlots.length === 0) {
      throw new ValidationError('Meal plan must include at least one dinner');
    }
    const accepted = await this.deps.mealPlans.accept(planId, this.deps.clock.now());
    return toMealPlanDetailDto(accepted);
  }

  async getLatestAcceptedPlan(): Promise<MealPlanDetailDto | null> {
    const plan = await this.deps.mealPlans.findLatestAccepted();
    return plan ? toMealPlanDetailDto(plan) : null;
  }

  private async getOrCreateDraft(actor: User, weekStart: string) {
    const existing = await this.deps.mealPlans.findByWeekStart(weekStart);
    if (existing && existing.status === 'draft') {
      return existing;
    }
    return this.createDraftPlan(actor, weekStart);
  }

  private async createDraftPlan(actor: User, weekStart: string) {
    const now = this.deps.clock.now();
    const plan: MealPlan = {
      id: randomUUID(),
      weekStart,
      status: 'draft',
      createdByUserId: actor.id,
      acceptedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    const slots = await this.buildGeneratedSlots(plan.id);
    return this.deps.mealPlans.insert(plan, slots);
  }

  private async buildGeneratedSlots(planId: string): Promise<MealPlanSlot[]> {
    const pool = await this.deps.recipes.listIds();
    const picked = pickUniqueRecipeIds(pool, DINNER_SLOT_COUNT);
    return Array.from({ length: DINNER_SLOT_COUNT }, (_, dayIndex) => ({
      id: randomUUID(),
      planId,
      dayIndex,
      mealType: 'dinner' as const,
      recipeId: picked[dayIndex] ?? null,
    }));
  }

  private async ensureSevenSlots(planId: string, slots: MealPlanDetail['slots']) {
    if (slots.length === DINNER_SLOT_COUNT) {
      return (await this.deps.mealPlans.findById(planId))!;
    }
    const generated = await this.buildGeneratedSlots(planId);
    const byDay = new Map(slots.map((slot) => [slot.dayIndex, slot.recipeId]));
    const merged = generated.map((slot) => ({
      ...slot,
      recipeId: byDay.get(slot.dayIndex) ?? slot.recipeId,
    }));
    return this.deps.mealPlans.replaceSlots(planId, merged);
  }

  private async requireDraftPlan(planId: string) {
    const plan = await this.deps.mealPlans.findById(planId);
    if (!plan) {
      throw new NotFoundError('Meal plan not found');
    }
    if (plan.status !== 'draft') {
      throw new ConflictError('Accepted meal plans cannot be changed');
    }
    return plan;
  }

  private assertValidDayIndex(dayIndex: number) {
    if (!Number.isInteger(dayIndex) || dayIndex < 0 || dayIndex > 6) {
      throw new ValidationError('dayIndex must be between 0 and 6');
    }
  }
}
