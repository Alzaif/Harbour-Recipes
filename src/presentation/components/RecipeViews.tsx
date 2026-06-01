import type { RecipeSummary, UnitPreference } from '../api/types.js';
import { formatCanonicalQuantity } from '../utils/units.js';
import type { RecipeDetail } from '../api/types.js';

export interface RecipeListProps {
  readonly recipes: readonly RecipeSummary[];
  readonly query: string;
  readonly onQueryChange: (value: string) => void;
  readonly onSelect: (id: string) => void;
  readonly onCreate: () => void;
}

export function RecipeList({
  recipes,
  query,
  onQueryChange,
  onSelect,
  onCreate,
}: RecipeListProps) {
  const filtered = recipes.filter((recipe) =>
    recipe.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <section className="recipes-panel">
      <div className="recipes-panel__toolbar">
        <input
          className="recipes-input"
          type="search"
          placeholder="Search recipes"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
        <button type="button" className="recipes-btn recipes-btn--primary" onClick={onCreate}>
          Add recipe
        </button>
      </div>
      {filtered.length === 0 ? (
        <p className="recipes-empty">No recipes yet. Add your first household recipe.</p>
      ) : (
        <ul className="recipes-list">
          {filtered.map((recipe) => (
            <li key={recipe.id}>
              <button type="button" className="recipes-list__item" onClick={() => onSelect(recipe.id)}>
                <span className="recipes-list__title">{recipe.title}</span>
                <span className="recipes-list__meta">
                  {recipe.servings} servings · {recipe.ingredientCount} ingredients
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export interface RecipeDetailViewProps {
  readonly recipe: RecipeDetail;
  readonly unitPreference: UnitPreference;
  readonly onBack: () => void;
  readonly onEdit: () => void;
  readonly onDelete: () => void;
}

export function RecipeDetailView({
  recipe,
  unitPreference,
  onBack,
  onEdit,
  onDelete,
}: RecipeDetailViewProps) {
  return (
    <section className="recipes-panel">
      <div className="recipes-panel__toolbar">
        <button type="button" className="recipes-btn" onClick={onBack}>
          Back
        </button>
        <button type="button" className="recipes-btn" onClick={onEdit}>
          Edit
        </button>
        <button type="button" className="recipes-btn recipes-btn--danger" onClick={onDelete}>
          Delete
        </button>
      </div>
      <article className="recipes-detail">
        <h1 className="recipes-detail__title">{recipe.title}</h1>
        <p className="recipes-detail__meta">{recipe.servings} servings</p>
        <h2 className="recipes-detail__heading">Ingredients</h2>
        <ul className="recipes-ingredients">
          {recipe.ingredients.map((ingredient) => (
            <li key={ingredient.id}>
              {formatCanonicalQuantity(ingredient.quantity, ingredient.unit, unitPreference)}{' '}
              {ingredient.name}
            </li>
          ))}
        </ul>
        {recipe.instructions ? (
          <>
            <h2 className="recipes-detail__heading">Instructions</h2>
            <p className="recipes-detail__instructions">{recipe.instructions}</p>
          </>
        ) : null}
      </article>
    </section>
  );
}
