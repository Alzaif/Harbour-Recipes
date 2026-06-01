export function pickUniqueRecipeIds(
  pool: readonly string[],
  count: number,
  exclude: readonly string[] = [],
): readonly string[] {
  const excluded = new Set(exclude);
  const available = pool.filter((id) => !excluded.has(id));
  const shuffled = shuffle([...available]);

  if (shuffled.length >= count) {
    return shuffled.slice(0, count);
  }

  const picked = [...shuffled];
  while (picked.length < count && pool.length > 0) {
    const fallbackPool = pool.filter((id) => !picked.includes(id));
    const nextPool = fallbackPool.length > 0 ? fallbackPool : pool;
    picked.push(nextPool[Math.floor(Math.random() * nextPool.length)]!);
  }
  return picked;
}

export function pickReplacementRecipeId(
  pool: readonly string[],
  usedRecipeIds: readonly string[],
): string | null {
  if (pool.length === 0) {
    return null;
  }
  const used = new Set(usedRecipeIds);
  const unused = pool.filter((id) => !used.has(id));
  const candidates = unused.length > 0 ? unused : pool;
  return candidates[Math.floor(Math.random() * candidates.length)] ?? null;
}

function shuffle<T>(items: T[]): T[] {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex]!, items[index]!];
  }
  return items;
}

export function mondayOfWeek(date = new Date()): string {
  const copy = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = copy.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setUTCDate(copy.getUTCDate() + diff);
  return copy.toISOString().slice(0, 10);
}

export const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;
