import { describe, expect, it } from 'vitest';
import { toCanonical, toDisplay } from '@/domain/value-objects/measurement-unit';

describe('unit conversion', () => {
  it('stores mass in grams', () => {
    expect(toCanonical(1, 'kg')).toEqual({ quantity: 1000, unit: 'g' });
    expect(toCanonical(8, 'oz').quantity).toBeCloseTo(226.8, 0);
  });

  it('stores volume in milliliters', () => {
    expect(toCanonical(1, 'cup').quantity).toBeCloseTo(236.588, 1);
    expect(toCanonical(2, 'tsp').quantity).toBeCloseTo(9.85784, 1);
  });

  it('displays metric by default', () => {
    expect(toDisplay({ quantity: 1000, unit: 'g' }, 'metric')).toEqual({
      quantity: 1,
      unit: 'kg',
    });
  });

  it('displays imperial when requested', () => {
    const display = toDisplay({ quantity: 236.588, unit: 'ml' }, 'imperial');
    expect(display.unit).toBe('cup');
    expect(display.quantity).toBeCloseTo(1, 1);
  });
});
