export const CATEGORIES = ['Strategy', 'Party', 'Cooperative', 'Family', 'Card', 'Deduction', 'Economic', 'Fantasy'];
export const MECHANICS = [
  'Worker Placement', 'Deck Building', 'Dice Rolling', 'Area Control',
  'Drafting', 'Set Collection', 'Bluffing', 'Tile Placement',
];
export const CATEGORY_ICONS = {
  Strategy: '♟️', Party: '🎉', Cooperative: '🤝', Family: '🏠',
  Card: '🃏', Deduction: '🕵️', Economic: '💰', Fantasy: '🐉',
};
export const SORT_OPTIONS = [
  { value: 'rating', label: 'Rating' },
  { value: 'title', label: 'Title' },
  { value: 'year', label: 'Year' },
  { value: 'playTime', label: 'Play time' },
  { value: 'complexity', label: 'Complexity' },
  { value: 'price', label: 'Price' },
];
export const PAGE_SIZES = [6, 12, 24, 48];
export const DEFAULT_QUERY = { sort: 'rating', order: 'desc', page: 1, pageSize: 12 };
