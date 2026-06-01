import type { AppTab } from '../api/types.js';

export interface BottomNavProps {
  readonly active: AppTab;
  readonly onChange: (tab: AppTab) => void;
}

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="recipes-bottom-nav" aria-label="Main">
      <button
        type="button"
        className={`recipes-bottom-nav__btn${active === 'recipes' ? ' recipes-bottom-nav__btn--active' : ''}`}
        onClick={() => onChange('recipes')}
      >
        Recipes
      </button>
      <button
        type="button"
        className={`recipes-bottom-nav__btn${active === 'plan' ? ' recipes-bottom-nav__btn--active' : ''}`}
        onClick={() => onChange('plan')}
      >
        Plan
      </button>
      <button
        type="button"
        className={`recipes-bottom-nav__btn${active === 'shop' ? ' recipes-bottom-nav__btn--active' : ''}`}
        onClick={() => onChange('shop')}
      >
        Shop
      </button>
    </nav>
  );
}
