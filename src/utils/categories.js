// Exercises carry categories: [{ category_id, name, color }] from exercise_categories.
export const UNCATEGORIZED = 'Uncategorized';

// First category name, used for sorting
export function primaryCategoryName(exercise) {
  return exercise.categories[0]?.name ?? UNCATEGORIZED;
}

// filter is 'All', 'Uncategorized', or a category name
export function matchesCategoryFilter(exercise, filter) {
  if (filter === 'All') return true;
  if (filter === UNCATEGORIZED) return exercise.categories.length === 0;
  return exercise.categories.some((c) => c.name === filter);
}
