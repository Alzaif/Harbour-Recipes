import type {
  CreateRecipeRequest,
  MealPlanDetail,
  RecipeDetail,
  RecipeSummary,
  ShoppingList,
  UnitPreference,
} from './types.js';
import { apiUrl } from './app-path.js';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(apiUrl(path), {
    ...init,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Request failed (${response.status})`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export const api = {
  listRecipes(): Promise<readonly RecipeSummary[]> {
    return request('/api/recipes');
  },

  getRecipe(id: string): Promise<RecipeDetail> {
    return request(`/api/recipes/${id}`);
  },

  createRecipe(body: CreateRecipeRequest): Promise<RecipeDetail> {
    return request('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  },

  updateRecipe(id: string, body: CreateRecipeRequest): Promise<RecipeDetail> {
    return request(`/api/recipes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  },

  deleteRecipe(id: string): Promise<void> {
    return request(`/api/recipes/${id}`, { method: 'DELETE' });
  },

  getCurrentPlan(): Promise<MealPlanDetail> {
    return request('/api/meal-plans/current');
  },

  regeneratePlan(): Promise<MealPlanDetail> {
    return request('/api/meal-plans/current/regenerate', { method: 'POST' });
  },

  swapPlanSlot(planId: string, dayIndex: number, recipeId: string): Promise<MealPlanDetail> {
    return request(`/api/meal-plans/${planId}/slots/${dayIndex}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipeId }),
    });
  },

  removePlanSlot(planId: string, dayIndex: number): Promise<MealPlanDetail> {
    return request(`/api/meal-plans/${planId}/slots/${dayIndex}`, { method: 'DELETE' });
  },

  acceptPlan(planId: string): Promise<MealPlanDetail> {
    return request(`/api/meal-plans/${planId}/accept`, { method: 'POST' });
  },

  getLatestShoppingList(unit: UnitPreference): Promise<ShoppingList | null> {
    return request(`/api/shopping-list/latest?unit=${unit}`);
  },
};
