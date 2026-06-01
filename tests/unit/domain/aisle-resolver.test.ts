import { describe, expect, it } from 'vitest';
import { resolveAisle } from '@/domain/services/aisle-resolver';

describe('resolveAisle', () => {
  it('uses manual override when provided', () => {
    expect(resolveAisle('mystery item', 'dairy')).toBe('dairy');
  });

  it('maps produce keywords', () => {
    expect(resolveAisle('Red onion')).toBe('produce');
  });

  it('falls back to other', () => {
    expect(resolveAisle('Widget')).toBe('other');
  });
});
