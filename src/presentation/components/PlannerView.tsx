import type { MealPlanDetail, RecipeSummary } from '../api/types.js';

export interface PlannerViewProps {
  readonly plan: MealPlanDetail | null;
  readonly recipes: readonly RecipeSummary[];
  readonly busy: boolean;
  readonly onRegenerate: () => void;
  readonly onAccept: () => void;
  readonly onRemoveSlot: (dayIndex: number) => void;
  readonly onSwapSlot: (dayIndex: number, recipeId: string) => void;
}

export function PlannerView({
  plan,
  recipes,
  busy,
  onRegenerate,
  onAccept,
  onRemoveSlot,
  onSwapSlot,
}: PlannerViewProps) {
  if (!plan) {
    return <p className="recipes-empty">Loading meal plan…</p>;
  }

  const readOnly = plan.status === 'accepted';

  return (
    <section className="recipes-panel">
      <div className="recipes-panel__toolbar">
        <div>
          <h2 className="recipes-panel__title">Week of {plan.weekStart}</h2>
          <p className="recipes-panel__subtitle">
            {readOnly ? 'Accepted plan' : 'Draft dinner plan'}
          </p>
        </div>
        {!readOnly ? (
          <div className="recipes-panel__actions">
            <button type="button" className="recipes-btn" disabled={busy} onClick={onRegenerate}>
              Regenerate
            </button>
            <button
              type="button"
              className="recipes-btn recipes-btn--primary"
              disabled={busy}
              onClick={onAccept}
            >
              Accept plan
            </button>
          </div>
        ) : null}
      </div>

      <ul className="recipes-plan-list">
        {plan.slots.map((slot) => (
          <li key={slot.id} className="recipes-plan-card">
            <div className="recipes-plan-card__header">
              <strong>{slot.dayName}</strong>
              <span>Dinner</span>
            </div>
            <p className="recipes-plan-card__title">
              {slot.recipeTitle ?? 'No recipe assigned'}
            </p>
            {!readOnly ? (
              <div className="recipes-plan-card__actions">
                <label className="recipes-btn">
                  Swap
                  <select
                    defaultValue=""
                    onChange={(event) => {
                      const recipeId = event.target.value;
                      if (recipeId) onSwapSlot(slot.dayIndex, recipeId);
                      event.target.value = '';
                    }}
                  >
                    <option value="">Choose…</option>
                    {recipes.map((recipe) => (
                      <option key={recipe.id} value={recipe.id}>
                        {recipe.title}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="recipes-btn recipes-btn--danger"
                  disabled={busy}
                  onClick={() => onRemoveSlot(slot.dayIndex)}
                >
                  Remove
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
