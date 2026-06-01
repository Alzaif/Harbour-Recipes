import { integer, real, sqliteTable, text, index } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

export const recipes = sqliteTable('recipes', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  servings: integer('servings').notNull(),
  instructions: text('instructions').notNull().default(''),
  createdByUserId: text('created_by_user_id').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

export const recipeIngredients = sqliteTable(
  'recipe_ingredients',
  {
    id: text('id').primaryKey(),
    recipeId: text('recipe_id').notNull(),
    name: text('name').notNull(),
    quantity: real('quantity').notNull(),
    unit: text('unit').notNull(),
    aisleOverride: text('aisle_override'),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (table) => [index('recipe_ingredients_recipe_idx').on(table.recipeId)],
);

export const mealPlans = sqliteTable(
  'meal_plans',
  {
    id: text('id').primaryKey(),
    weekStart: text('week_start').notNull(),
    status: text('status').notNull(),
    createdByUserId: text('created_by_user_id').notNull(),
    acceptedAt: integer('accepted_at', { mode: 'timestamp' }),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [index('meal_plans_week_start_idx').on(table.weekStart)],
);

export const mealPlanSlots = sqliteTable(
  'meal_plan_slots',
  {
    id: text('id').primaryKey(),
    planId: text('plan_id').notNull(),
    dayIndex: integer('day_index').notNull(),
    mealType: text('meal_type').notNull(),
    recipeId: text('recipe_id'),
  },
  (table) => [index('meal_plan_slots_plan_idx').on(table.planId, table.dayIndex)],
);
