export type UnitPreference = 'metric' | 'imperial';
export type CanonicalUnit = 'g' | 'ml' | 'piece';

interface CanonicalQuantity {
  readonly quantity: number;
  readonly unit: CanonicalUnit;
}

interface DisplayQuantity {
  readonly quantity: number;
  readonly unit: string;
}

const ML_PER_TSP = 4.92892;
const ML_PER_TBSP = 14.7868;
const ML_PER_CUP = 236.588;
const ML_PER_FL_OZ = 29.5735;
const G_PER_OZ = 28.3495;

function round(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function toDisplay(canonical: CanonicalQuantity, preference: UnitPreference): DisplayQuantity {
  if (preference === 'metric') {
    if (canonical.unit === 'g') {
      if (canonical.quantity >= 1000) {
        return { quantity: round(canonical.quantity / 1000, 2), unit: 'kg' };
      }
      return { quantity: round(canonical.quantity, 1), unit: 'g' };
    }
    if (canonical.unit === 'ml') {
      if (canonical.quantity >= 1000) {
        return { quantity: round(canonical.quantity / 1000, 2), unit: 'l' };
      }
      if (canonical.quantity >= 15) {
        return { quantity: round(canonical.quantity / ML_PER_TBSP, 1), unit: 'tbsp' };
      }
      if (canonical.quantity >= 5) {
        return { quantity: round(canonical.quantity / ML_PER_TSP, 1), unit: 'tsp' };
      }
      return { quantity: round(canonical.quantity, 0), unit: 'ml' };
    }
    return { quantity: round(canonical.quantity, 1), unit: 'piece' };
  }

  if (canonical.unit === 'g') {
    const oz = canonical.quantity / G_PER_OZ;
    if (oz >= 16) {
      return { quantity: round(oz / 16, 2), unit: 'lb' };
    }
    return { quantity: round(oz, 1), unit: 'oz' };
  }
  if (canonical.unit === 'ml') {
    const cups = canonical.quantity / ML_PER_CUP;
    if (cups >= 1) {
      return { quantity: round(cups, 2), unit: 'cup' };
    }
    const flOz = canonical.quantity / ML_PER_FL_OZ;
    if (flOz >= 1) {
      return { quantity: round(flOz, 1), unit: 'fl oz' };
    }
    return { quantity: round(canonical.quantity / ML_PER_TSP, 1), unit: 'tsp' };
  }
  return { quantity: round(canonical.quantity, 1), unit: 'piece' };
}

export function formatCanonicalQuantity(
  quantity: number,
  unit: CanonicalUnit,
  preference: UnitPreference,
): string {
  const display = toDisplay({ quantity, unit }, preference);
  return `${display.quantity} ${display.unit}`;
}

export function loadUnitPreference(): UnitPreference {
  try {
    const value = localStorage.getItem('harbour-recipes-unit-preference');
    if (value === 'metric' || value === 'imperial') {
      return value;
    }
  } catch {
    /* ignore */
  }
  return 'metric';
}

export function saveUnitPreference(preference: UnitPreference): void {
  localStorage.setItem('harbour-recipes-unit-preference', preference);
}

export function loadCheckedItems(): ReadonlySet<string> {
  try {
    const raw = localStorage.getItem('harbour-recipes-shopping-checked');
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

export function saveCheckedItems(items: ReadonlySet<string>): void {
  localStorage.setItem('harbour-recipes-shopping-checked', JSON.stringify([...items]));
}
