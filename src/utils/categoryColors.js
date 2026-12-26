// Colours a category can use. The first 7 match the seeded defaults.
export const CATEGORY_COLORS = [
  '#f97316', // orange
  '#0ea5e9', // sky
  '#8b5cf6', // violet
  '#22c55e', // green
  '#ef4444', // red
  '#eab308', // yellow
  '#14b8a6', // teal
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#64748b', // slate
  '#a16207', // brown
  '#3b82f6', // blue
  '#6366f1', // indigo
  '#d946ef', // fuchsia
  '#f43f5e', // rose
  '#10b981', // emerald
  '#f59e0b', // amber
  '#78716c', // stone
  '#0f766e', // dark teal
];

// Must match categories_name_max_len in sqlScript.sql
export const CATEGORY_NAME_MAX = 20;

// First palette colour no category uses yet; wraps to the start when all are taken.
export function nextUnusedColor(categories) {
  const used = new Set(categories.map((c) => c.color.toLowerCase()));
  return CATEGORY_COLORS.find((color) => !used.has(color)) ?? CATEGORY_COLORS[0];
}
