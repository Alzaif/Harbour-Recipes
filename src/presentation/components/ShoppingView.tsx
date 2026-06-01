import type { ShoppingList } from '../api/types.js';

export interface ShoppingViewProps {
  readonly list: ShoppingList | null;
  readonly checked: ReadonlySet<string>;
  readonly onToggle: (itemId: string) => void;
}

export function ShoppingView({ list, checked, onToggle }: ShoppingViewProps) {
  if (!list) {
    return (
      <p className="recipes-empty">
        Accept a weekly meal plan to generate a shopping list grouped by aisle.
      </p>
    );
  }

  if (list.aisles.length === 0) {
    return <p className="recipes-empty">No ingredients found for the accepted plan.</p>;
  }

  return (
    <section className="recipes-panel">
      {list.aisles.map((aisle) => (
        <section key={aisle.id} className="recipes-aisle">
          <h2 className="recipes-aisle__title">{aisle.name}</h2>
          <ul className="recipes-shop-list">
            {aisle.items.map((item) => (
              <li key={item.id}>
                <label className="recipes-shop-item">
                  <input
                    type="checkbox"
                    checked={checked.has(item.id)}
                    onChange={() => onToggle(item.id)}
                  />
                  <span>
                    {item.quantity} {item.unit} {item.name}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
