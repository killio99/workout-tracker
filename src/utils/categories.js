// Exercises carry categories: [{ category_id, name, color }] from exercise_categories.


export const UNCATEGORIZED = 'Uncategorized';
export const UNCATEGORIZED_ID = 'uncategorized';

// First category name, used for sorting
export function primaryCategoryName(exercise) {
  return exercise.categories[0]?.name ?? UNCATEGORIZED;
}

// TEMPORARY: old single-chip filter, still used by ExercisePicker and Exercises.js.
// Delete once both use CategoryFilterBar + matchesCategoryIds.
export function matchesCategoryFilter(exercise, filter) {
  if (filter === 'All') return true;
  if (filter === UNCATEGORIZED) return exercise.categories.length === 0;
  return exercise.categories.some((c) => c.name === filter);
}

// true if an exercise or workout passes the chip filter
// ids: a Set of selected category_ids (+ UNCATEGORIZED_ID); empty = show all
export function matchesCategoryIds(item, ids) {
  if (ids.size === 0) return true; //for all

  //an item w/o a category
  if (item.categories.length === 0) return ids.has(UNCATEGORIZED_ID);

  //.some returns true if at least 1 array element passes as true
  return item.categories.some((c) => ids.has(c.category_id));
}