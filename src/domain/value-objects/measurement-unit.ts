export type CanonicalUnit = 'g' | 'ml' | 'piece';

export type InputUnit =
  | 'g'
  | 'kg'
  | 'ml'
  | 'l'
  | 'tsp'
  | 'tbsp'
  | 'piece'
  | 'oz'
  | 'lb'
  | 'fl_oz'
  | 'cup';

export type UnitPreference = 'metric' | 'imperial';

export interface CanonicalQuantity {
  readonly quantity: number;
  readonly unit: CanonicalUnit;
}

export interface DisplayQuantity {
  readonly quantity: number;
  readonly unit: string;
}

const ML_PER_TSP = 4.92892;
const ML_PER_TBSP = 14.7868;
const ML_PER_CUP = 236.588;
const ML_PER_FL_OZ = 29.5735;
const G_PER_OZ = 28.3495;
const G_PER_LB = 453.592;

export function parseInputUnit(raw: string): InputUnit {
  const normalized = raw.trim().toLowerCase().replace(/\s+/g, '_');
  const allowed: InputUnit[] = [
    'g',
    'kg',
    'ml',
    'l',
    'tsp',
    'tbsp',
    'piece',
    'oz',
    'lb',
    'fl_oz',
    'cup',
  ];
  if (!allowed.includes(normalized as InputUnit)) {
    throw new Error(`Unsupported unit: ${raw}`);
  }
  return normalized as InputUnit;
}

export function toCanonical(quantity: number, unit: InputUnit): CanonicalQuantity {
  if (!Number.isFinite(quantity) || quantity < 0) {
    throw new Error('Quantity must be a non-negative number');
  }

  switch (unit) {
    case 'g':
      return { quantity, unit: 'g' };
    case 'kg':
      return { quantity: quantity * 1000, unit: 'g' };
    case 'oz':
      return { quantity: quantity * G_PER_OZ, unit: 'g' };
    case 'lb':
      return { quantity: quantity * G_PER_LB, unit: 'g' };
    case 'ml':
      return { quantity, unit: 'ml' };
    case 'l':
      return { quantity: quantity * 1000, unit: 'ml' };
    case 'tsp':
      return { quantity: quantity * ML_PER_TSP, unit: 'ml' };
    case 'tbsp':
      return { quantity: quantity * ML_PER_TBSP, unit: 'ml' };
    case 'cup':
      return { quantity: quantity * ML_PER_CUP, unit: 'ml' };
    case 'fl_oz':
      return { quantity: quantity * ML_PER_FL_OZ, unit: 'ml' };
    case 'piece':
      return { quantity, unit: 'piece' };
    default:
      throw new Error(`Unsupported unit: ${unit satisfies never}`);
  }
}

export function toDisplay(
  canonical: CanonicalQuantity,
  preference: UnitPreference,
): DisplayQuantity {
  if (preference === 'metric') {
    return toMetricDisplay(canonical);
  }
  return toImperialDisplay(canonical);
}

function round(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function toMetricDisplay(canonical: CanonicalQuantity): DisplayQuantity {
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

function toImperialDisplay(canonical: CanonicalQuantity): DisplayQuantity {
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

export function formatDisplayQuantity(display: DisplayQuantity): string {
  return `${display.quantity} ${display.unit}`;
}
