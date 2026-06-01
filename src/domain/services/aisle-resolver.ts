import {
  type ShoppingAisleId,
  isShoppingAisleId,
} from '../value-objects/shopping-aisle.js';

const KEYWORD_RULES: readonly { aisle: ShoppingAisleId; keywords: readonly string[] }[] = [
  {
    aisle: 'produce',
    keywords: [
      'apple',
      'banana',
      'onion',
      'garlic',
      'tomato',
      'potato',
      'carrot',
      'lettuce',
      'spinach',
      'pepper',
      'cucumber',
      'lemon',
      'lime',
      'herb',
      'basil',
      'parsley',
      'coriander',
      'mushroom',
      'broccoli',
      'celery',
    ],
  },
  {
    aisle: 'meat',
    keywords: ['chicken', 'beef', 'pork', 'lamb', 'turkey', 'bacon', 'sausage', 'mince', 'steak'],
  },
  {
    aisle: 'seafood',
    keywords: ['fish', 'salmon', 'cod', 'prawn', 'shrimp', 'tuna', 'crab', 'mussel'],
  },
  {
    aisle: 'dairy',
    keywords: ['milk', 'cheese', 'butter', 'cream', 'yogurt', 'yoghurt', 'egg'],
  },
  {
    aisle: 'bakery',
    keywords: ['bread', 'roll', 'baguette', 'bun', 'croissant'],
  },
  {
    aisle: 'frozen',
    keywords: ['frozen', 'ice cream'],
  },
  {
    aisle: 'pantry',
    keywords: ['can', 'canned', 'tinned', 'beans', 'chickpea', 'lentil', 'broth', 'stock cube'],
  },
  {
    aisle: 'grains',
    keywords: ['pasta', 'rice', 'noodle', 'quinoa', 'couscous', 'oat'],
  },
  {
    aisle: 'spices',
    keywords: ['salt', 'peppercorn', 'cumin', 'paprika', 'turmeric', 'chilli', 'chili', 'spice'],
  },
  {
    aisle: 'oils',
    keywords: ['oil', 'vinegar', 'olive'],
  },
  {
    aisle: 'condiments',
    keywords: ['sauce', 'ketchup', 'mustard', 'mayonnaise', 'soy', 'worcestershire', 'honey'],
  },
  {
    aisle: 'baking',
    keywords: ['flour', 'sugar', 'baking powder', 'yeast', 'cocoa'],
  },
  {
    aisle: 'beverages',
    keywords: ['wine', 'beer', 'juice', 'water', 'coffee', 'tea'],
  },
];

export function resolveAisle(ingredientName: string, manualAisle?: string | null): ShoppingAisleId {
  if (manualAisle && isShoppingAisleId(manualAisle)) {
    return manualAisle;
  }

  const normalized = ingredientName.trim().toLowerCase();
  for (const rule of KEYWORD_RULES) {
    if (rule.keywords.some((keyword) => normalized.includes(keyword))) {
      return rule.aisle;
    }
  }
  return 'other';
}
