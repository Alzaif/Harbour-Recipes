export const SHOPPING_AISLES = [
  { id: 'produce', name: 'Produce', sortOrder: 1 },
  { id: 'meat', name: 'Meat and poultry', sortOrder: 2 },
  { id: 'seafood', name: 'Fish and seafood', sortOrder: 3 },
  { id: 'dairy', name: 'Dairy and eggs', sortOrder: 4 },
  { id: 'bakery', name: 'Bakery', sortOrder: 5 },
  { id: 'frozen', name: 'Frozen', sortOrder: 6 },
  { id: 'pantry', name: 'Pantry and canned', sortOrder: 7 },
  { id: 'grains', name: 'Pasta, rice and grains', sortOrder: 8 },
  { id: 'spices', name: 'Spices and seasonings', sortOrder: 9 },
  { id: 'oils', name: 'Oils and vinegars', sortOrder: 10 },
  { id: 'condiments', name: 'Condiments and sauces', sortOrder: 11 },
  { id: 'baking', name: 'Baking', sortOrder: 12 },
  { id: 'beverages', name: 'Beverages', sortOrder: 13 },
  { id: 'other', name: 'Other', sortOrder: 99 },
] as const;

export type ShoppingAisleId = (typeof SHOPPING_AISLES)[number]['id'];

export function isShoppingAisleId(value: string): value is ShoppingAisleId {
  return SHOPPING_AISLES.some((aisle) => aisle.id === value);
}

export function aisleName(id: ShoppingAisleId): string {
  return SHOPPING_AISLES.find((aisle) => aisle.id === id)?.name ?? 'Other';
}
