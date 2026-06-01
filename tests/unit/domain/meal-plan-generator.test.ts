import { describe, expect, it } from 'vitest';
import {
  mondayOfWeek,
  pickReplacementRecipeId,
  pickUniqueRecipeIds,
} from '@/domain/services/meal-plan-generator';

describe('meal plan generator', () => {
  it('picks unique recipe ids when enough recipes exist', () => {
    const picked = pickUniqueRecipeIds(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], 7);
    expect(new Set(picked).size).toBe(7);
  });

  it('replaces with an unused recipe when possible', () => {
    const replacement = pickReplacementRecipeId(['a', 'b', 'c'], ['a', 'b']);
    expect(replacement).toBe('c');
  });

  it('returns monday for a known date', () => {
    expect(mondayOfWeek(new Date('2026-05-28T12:00:00Z'))).toBe('2026-05-25');
  });
});
