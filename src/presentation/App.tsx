import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client.js';
import type {
  AppTab,
  CreateRecipeRequest,
  MealPlanDetail,
  RecipeDetail,
  RecipeSummary,
  ShoppingList,
} from './api/types.js';
import { BottomNav } from './components/BottomNav.js';
import { HarbourAppBar } from './components/HarbourAppBar.js';
import { PlannerView } from './components/PlannerView.js';
import { RecipeEditor } from './components/RecipeEditor.js';
import { RecipeDetailView, RecipeList } from './components/RecipeViews.js';
import { ShoppingView } from './components/ShoppingView.js';
import {
  loadCheckedItems,
  loadUnitPreference,
  saveCheckedItems,
  saveUnitPreference,
  type UnitPreference,
} from './utils/units.js';

const shellUrl = import.meta.env.VITE_HARBOUR_SHELL_URL?.trim() || window.location.origin;

export function App() {
  const [tab, setTab] = useState<AppTab>('recipes');
  const [unitPreference, setUnitPreference] = useState<UnitPreference>(loadUnitPreference);
  const [recipes, setRecipes] = useState<readonly RecipeSummary[]>([]);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeDetail | null>(null);
  const [plan, setPlan] = useState<MealPlanDetail | null>(null);
  const [shoppingList, setShoppingList] = useState<ShoppingList | null>(null);
  const [checkedItems, setCheckedItems] = useState<ReadonlySet<string>>(loadCheckedItems);
  const [query, setQuery] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorInitial, setEditorInitial] = useState<CreateRecipeRequest | undefined>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshRecipes = useCallback(async () => {
    const list = await api.listRecipes();
    setRecipes(list);
  }, []);

  const refreshPlan = useCallback(async () => {
    const current = await api.getCurrentPlan();
    setPlan(current);
  }, []);

  const refreshShopping = useCallback(async () => {
    const list = await api.getLatestShoppingList(unitPreference);
    setShoppingList(list);
  }, [unitPreference]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([refreshRecipes(), refreshPlan(), refreshShopping()]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load Recipes');
    } finally {
      setLoading(false);
    }
  }, [refreshPlan, refreshRecipes, refreshShopping]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    saveUnitPreference(unitPreference);
    void refreshShopping();
  }, [unitPreference, refreshShopping]);

  useEffect(() => {
    if (!selectedRecipeId) {
      setSelectedRecipe(null);
      return;
    }
    void api
      .getRecipe(selectedRecipeId)
      .then(setSelectedRecipe)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load recipe'));
  }, [selectedRecipeId]);

  const openCreateEditor = () => {
    setEditorInitial(undefined);
    setEditorOpen(true);
  };

  const openEditEditor = () => {
    if (!selectedRecipe) return;
    setEditorInitial({
      title: selectedRecipe.title,
      servings: selectedRecipe.servings,
      instructions: selectedRecipe.instructions,
      ingredients: selectedRecipe.ingredients.map((ingredient) => ({
        name: ingredient.name,
        quantity: ingredient.quantity,
        unit: ingredient.unit,
        aisleOverride: ingredient.aisleOverride,
        sortOrder: ingredient.sortOrder,
      })),
    });
    setEditorOpen(true);
  };

  const handleSaveRecipe = async (payload: CreateRecipeRequest) => {
    setBusy(true);
    setError(null);
    try {
      if (selectedRecipeId && editorInitial) {
        await api.updateRecipe(selectedRecipeId, payload);
      } else {
        const created = await api.createRecipe(payload);
        setSelectedRecipeId(created.id);
        setSelectedRecipe(created);
      }
      setEditorOpen(false);
      await refreshRecipes();
      if (selectedRecipeId && editorInitial) {
        const detail = await api.getRecipe(selectedRecipeId);
        setSelectedRecipe(detail);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save recipe');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteRecipe = async () => {
    if (!selectedRecipeId || !selectedRecipe) return;
    if (!window.confirm(`Delete "${selectedRecipe.title}"?`)) return;
    setBusy(true);
    setError(null);
    try {
      await api.deleteRecipe(selectedRecipeId);
      setSelectedRecipeId(null);
      await refreshRecipes();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete recipe');
    } finally {
      setBusy(false);
    }
  };

  const handleRegenerate = async () => {
    setBusy(true);
    setError(null);
    try {
      const updated = await api.regeneratePlan();
      setPlan(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to regenerate plan');
    } finally {
      setBusy(false);
    }
  };

  const handleAcceptPlan = async () => {
    if (!plan) return;
    setBusy(true);
    setError(null);
    try {
      const accepted = await api.acceptPlan(plan.id);
      setPlan(accepted);
      await refreshShopping();
      setTab('shop');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to accept plan');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveSlot = async (dayIndex: number) => {
    if (!plan) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await api.removePlanSlot(plan.id, dayIndex);
      setPlan(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update plan');
    } finally {
      setBusy(false);
    }
  };

  const handleSwapSlot = async (dayIndex: number, recipeId: string) => {
    if (!plan) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await api.swapPlanSlot(plan.id, dayIndex, recipeId);
      setPlan(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to swap recipe');
    } finally {
      setBusy(false);
    }
  };

  const toggleChecked = (itemId: string) => {
    setCheckedItems((current) => {
      const next = new Set(current);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      saveCheckedItems(next);
      return next;
    });
  };

  return (
    <div className="recipes-app">
      <HarbourAppBar
        homeUrl={shellUrl}
        appName="Recipes"
        trailing={
          <label className="recipes-unit-toggle">
            Units
            <select
              value={unitPreference}
              onChange={(event) => setUnitPreference(event.target.value as UnitPreference)}
            >
              <option value="metric">Metric</option>
              <option value="imperial">Imperial</option>
            </select>
          </label>
        }
      />
      {error ? (
        <div className="recipes-error" role="alert">
          {error}
        </div>
      ) : null}
      <main className="recipes-main">
        {loading ? (
          <p className="recipes-empty">Loading…</p>
        ) : tab === 'recipes' ? (
          selectedRecipe ? (
            <RecipeDetailView
              recipe={selectedRecipe}
              unitPreference={unitPreference}
              onBack={() => setSelectedRecipeId(null)}
              onEdit={openEditEditor}
              onDelete={() => void handleDeleteRecipe()}
            />
          ) : (
            <RecipeList
              recipes={recipes}
              query={query}
              onQueryChange={setQuery}
              onSelect={setSelectedRecipeId}
              onCreate={openCreateEditor}
            />
          )
        ) : tab === 'plan' ? (
          <PlannerView
            plan={plan}
            recipes={recipes}
            busy={busy}
            onRegenerate={() => void handleRegenerate()}
            onAccept={() => void handleAcceptPlan()}
            onRemoveSlot={(dayIndex) => void handleRemoveSlot(dayIndex)}
            onSwapSlot={(dayIndex, recipeId) => void handleSwapSlot(dayIndex, recipeId)}
          />
        ) : (
          <ShoppingView list={shoppingList} checked={checkedItems} onToggle={toggleChecked} />
        )}
      </main>
      <BottomNav active={tab} onChange={setTab} />
      {editorOpen ? (
        <RecipeEditor
          initial={editorInitial}
          busy={busy}
          onCancel={() => setEditorOpen(false)}
          onSave={(payload) => void handleSaveRecipe(payload)}
        />
      ) : null}
    </div>
  );
}
