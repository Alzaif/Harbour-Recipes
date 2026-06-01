import { and, asc, desc, eq } from 'drizzle-orm';
import type {
  MealPlan,
  MealPlanDetail,
  MealPlanSlot,
  MealPlanSlotView,
} from '../../domain/entities/meal-plan.js';
import type { MealPlanRepositoryPort } from '../../domain/ports/meal-plan-repository.port.js';
import { NotFoundError } from '../../shared/errors.js';
import type { RecipesDatabase } from './create-database.js';
import { mealPlanSlots, mealPlans, recipes } from './schema.js';

function mapPlan(row: typeof mealPlans.$inferSelect): MealPlan {
  return {
    id: row.id,
    weekStart: row.weekStart,
    status: row.status as MealPlan['status'],
    createdByUserId: row.createdByUserId,
    acceptedAt: row.acceptedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapSlot(row: typeof mealPlanSlots.$inferSelect): MealPlanSlot {
  return {
    id: row.id,
    planId: row.planId,
    dayIndex: row.dayIndex,
    mealType: row.mealType as MealPlanSlot['mealType'],
    recipeId: row.recipeId,
  };
}

export class SqliteMealPlanRepository implements MealPlanRepositoryPort {
  constructor(private readonly db: RecipesDatabase) {}

  async findByWeekStart(weekStart: string): Promise<MealPlanDetail | null> {
    const rows = await this.db
      .select()
      .from(mealPlans)
      .where(eq(mealPlans.weekStart, weekStart))
      .orderBy(desc(mealPlans.createdAt))
      .limit(1);
    if (!rows[0]) {
      return null;
    }
    return this.loadDetail(rows[0].id);
  }

  async findLatestAccepted(): Promise<MealPlanDetail | null> {
    const rows = await this.db
      .select()
      .from(mealPlans)
      .where(eq(mealPlans.status, 'accepted'))
      .orderBy(desc(mealPlans.acceptedAt))
      .limit(1);
    if (!rows[0]) {
      return null;
    }
    return this.loadDetail(rows[0].id);
  }

  async findById(id: string): Promise<MealPlanDetail | null> {
    const rows = await this.db.select().from(mealPlans).where(eq(mealPlans.id, id)).limit(1);
    if (!rows[0]) {
      return null;
    }
    return this.loadDetail(id);
  }

  async insert(plan: MealPlan, slots: readonly MealPlanSlot[]): Promise<MealPlanDetail> {
    await this.db.insert(mealPlans).values({
      id: plan.id,
      weekStart: plan.weekStart,
      status: plan.status,
      createdByUserId: plan.createdByUserId,
      acceptedAt: plan.acceptedAt,
      createdAt: plan.createdAt,
      updatedAt: plan.updatedAt,
    });
    if (slots.length > 0) {
      await this.db.insert(mealPlanSlots).values(
        slots.map((slot) => ({
          id: slot.id,
          planId: slot.planId,
          dayIndex: slot.dayIndex,
          mealType: slot.mealType,
          recipeId: slot.recipeId,
        })),
      );
    }
    return (await this.loadDetail(plan.id))!;
  }

  async replaceSlots(planId: string, slots: readonly MealPlanSlot[]): Promise<MealPlanDetail> {
    await this.db.delete(mealPlanSlots).where(eq(mealPlanSlots.planId, planId));
    if (slots.length > 0) {
      await this.db.insert(mealPlanSlots).values(
        slots.map((slot) => ({
          id: slot.id,
          planId: slot.planId,
          dayIndex: slot.dayIndex,
          mealType: slot.mealType,
          recipeId: slot.recipeId,
        })),
      );
    }
    return (await this.loadDetail(planId))!;
  }

  async updateSlot(planId: string, dayIndex: number, recipeId: string | null): Promise<MealPlanDetail> {
    await this.db
      .update(mealPlanSlots)
      .set({ recipeId })
      .where(and(eq(mealPlanSlots.planId, planId), eq(mealPlanSlots.dayIndex, dayIndex)));
    return (await this.loadDetail(planId))!;
  }

  async accept(planId: string, acceptedAt: Date): Promise<MealPlanDetail> {
    const existing = await this.findById(planId);
    if (!existing) {
      throw new NotFoundError('Meal plan not found');
    }
    await this.db
      .update(mealPlans)
      .set({
        status: 'accepted',
        acceptedAt,
        updatedAt: acceptedAt,
      })
      .where(eq(mealPlans.id, planId));
    return (await this.loadDetail(planId))!;
  }

  async isRecipeInDraftPlan(recipeId: string): Promise<boolean> {
    const rows = await this.db
      .select({ id: mealPlanSlots.id })
      .from(mealPlanSlots)
      .innerJoin(mealPlans, eq(mealPlanSlots.planId, mealPlans.id))
      .where(and(eq(mealPlanSlots.recipeId, recipeId), eq(mealPlans.status, 'draft')))
      .limit(1);
    return rows.length > 0;
  }

  private async loadDetail(planId: string): Promise<MealPlanDetail | null> {
    const rows = await this.db.select().from(mealPlans).where(eq(mealPlans.id, planId)).limit(1);
    if (!rows[0]) {
      return null;
    }

    const slotRows = await this.db
      .select({
        slot: mealPlanSlots,
        recipeTitle: recipes.title,
      })
      .from(mealPlanSlots)
      .leftJoin(recipes, eq(mealPlanSlots.recipeId, recipes.id))
      .where(eq(mealPlanSlots.planId, planId))
      .orderBy(asc(mealPlanSlots.dayIndex));

    const slots: MealPlanSlotView[] = slotRows.map((row) => ({
      ...mapSlot(row.slot),
      recipeTitle: row.recipeTitle,
    }));

    return {
      ...mapPlan(rows[0]),
      slots,
    };
  }
}
