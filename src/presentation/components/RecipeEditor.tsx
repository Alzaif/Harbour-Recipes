import { useEffect, useState } from 'react';
import type { CreateRecipeRequest, IngredientInput } from '../api/types.js';
import { INPUT_UNITS, SHOPPING_AISLES } from '../api/types.js';

export interface RecipeEditorProps {
  readonly initial?: CreateRecipeRequest;
  readonly busy: boolean;
  readonly onCancel: () => void;
  readonly onSave: (payload: CreateRecipeRequest) => void;
}

const emptyIngredient = (): IngredientInput => ({
  name: '',
  quantity: 0,
  unit: 'g',
});

export function RecipeEditor({ initial, busy, onCancel, onSave }: RecipeEditorProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [servings, setServings] = useState(initial?.servings ?? 4);
  const [instructions, setInstructions] = useState(initial?.instructions ?? '');
  const [ingredients, setIngredients] = useState<IngredientInput[]>(
    initial?.ingredients?.length ? [...initial.ingredients] : [emptyIngredient()],
  );

  useEffect(() => {
    setTitle(initial?.title ?? '');
    setServings(initial?.servings ?? 4);
    setInstructions(initial?.instructions ?? '');
    setIngredients(initial?.ingredients?.length ? [...initial.ingredients] : [emptyIngredient()]);
  }, [initial]);

  const updateIngredient = (index: number, patch: Partial<IngredientInput>) => {
    setIngredients((current) =>
      current.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)),
    );
  };

  const handleSave = () => {
    onSave({
      title,
      servings,
      instructions,
      ingredients: ingredients.filter((row) => row.name.trim()),
    });
  };

  return (
    <div className="recipes-sheet" role="dialog" aria-modal="true">
      <div className="recipes-sheet__panel">
        <header className="recipes-sheet__header">
          <h2>{initial ? 'Edit recipe' : 'New recipe'}</h2>
          <button type="button" className="recipes-btn" onClick={onCancel}>
            Close
          </button>
        </header>
        <div className="recipes-sheet__body">
          <label className="recipes-field">
            Title
            <input
              className="recipes-input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <label className="recipes-field">
            Servings
            <input
              className="recipes-input"
              type="number"
              min={1}
              value={servings}
              onChange={(event) => setServings(Number(event.target.value))}
            />
          </label>
          <label className="recipes-field">
            Instructions
            <textarea
              className="recipes-textarea"
              rows={4}
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
            />
          </label>
          <div className="recipes-field">
            <span>Ingredients</span>
            {ingredients.map((ingredient, index) => (
              <div key={index} className="recipes-ingredient-row">
                <input
                  className="recipes-input"
                  placeholder="Name"
                  value={ingredient.name}
                  onChange={(event) => updateIngredient(index, { name: event.target.value })}
                />
                <input
                  className="recipes-input recipes-input--qty"
                  type="number"
                  min={0}
                  step="any"
                  value={ingredient.quantity}
                  onChange={(event) =>
                    updateIngredient(index, { quantity: Number(event.target.value) })
                  }
                />
                <select
                  className="recipes-input"
                  value={ingredient.unit}
                  onChange={(event) => updateIngredient(index, { unit: event.target.value })}
                >
                  {INPUT_UNITS.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
                <select
                  className="recipes-input"
                  value={ingredient.aisleOverride ?? ''}
                  onChange={(event) =>
                    updateIngredient(index, {
                      aisleOverride: event.target.value || null,
                    })
                  }
                >
                  <option value="">Auto aisle</option>
                  {SHOPPING_AISLES.map((aisle) => (
                    <option key={aisle.id} value={aisle.id}>
                      {aisle.name}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <button
              type="button"
              className="recipes-btn"
              onClick={() => setIngredients((current) => [...current, emptyIngredient()])}
            >
              Add ingredient
            </button>
          </div>
        </div>
        <footer className="recipes-sheet__footer">
          <button type="button" className="recipes-btn recipes-btn--primary" disabled={busy} onClick={handleSave}>
            {busy ? 'Saving…' : 'Save recipe'}
          </button>
        </footer>
      </div>
    </div>
  );
}
