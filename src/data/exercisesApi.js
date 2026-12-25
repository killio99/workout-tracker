import { supabase } from '../lib/supabase';
// supabase knows the user it's coming from because
// each request sends the session token, 
// and the RLS policies only allow rows where user_id = auth.uid()

// exercise columns + its categories (nested select through exercise_categories)
const EXERCISE_SELECT = `
  exercise_id, name, notes, sets, reps, weight_lb,
  exercise_categories ( categories ( category_id, name, color ) )
`;

// fills empty fields with defaults
function mapExerciseRow(row) {
  return {
    exercise_id: row.exercise_id,
    name: row.name ?? '',
    // flatten the join rows to [{ category_id, name, color }]
    categories: (row.exercise_categories ?? []).map((ec) => ec.categories).filter(Boolean),
    notes: row.notes ?? '',
    sets: row.sets ?? '',
    reps: row.reps ?? '',
    weight_lb: row.weight_lb ?? '',
  };
}

export async function loadExercisesForCurrentUser() {
  const { data, error } = await supabase
    .from('exercises')
    .select(EXERCISE_SELECT)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Could not load exercises: ${error.message}`);
  }

  return data.map(mapExerciseRow);
}

export async function addExerciseForCurrentUser(name) {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return null;
  }

  const { data, error } = await supabase
    .from('exercises')
    .insert({ name: trimmedName })
    .select(EXERCISE_SELECT)
    .single();

  if (error) {
    throw new Error(`Could not add exercise: ${error.message}`);
  }

  return mapExerciseRow(data);
}

export async function deleteExerciseForCurrentUser(exerciseId) {
  const { error } = await supabase
    .from('exercises')
    .delete()
    .eq('exercise_id', exerciseId);

  if (error) {
    throw new Error(`Could not delete exercise: ${error.message}`);
  }
}

export async function updateExerciseForCurrentUser(exerciseId, updates) {
  // updates uses db column names, e.g. { name: 'Incline Bench', weight_lb: '135' }

  const { data, error } = await supabase
    .from('exercises')
    .update(updates)
    .eq('exercise_id', exerciseId)
    .select(EXERCISE_SELECT)
    .single();

  if (error) {
    throw new Error(`Could not update exercise: ${error.message}`);
  }

  return mapExerciseRow(data);
}

// Replace an exercise's categories with categoryIds (empty array = uncategorized)
export async function setExerciseCategories(exerciseId, categoryIds) {
  const { error: deleteError } = await supabase
    .from('exercise_categories')
    .delete()
    .eq('exercise_id', exerciseId);

  if (deleteError) {
    throw new Error(`Could not update exercise categories: ${deleteError.message}`);
  }

  if (categoryIds.length === 0) {
    return;
  }

  const { error: insertError } = await supabase
    .from('exercise_categories')
    .insert(categoryIds.map((categoryId) => ({ exercise_id: exerciseId, category_id: categoryId })));

  if (insertError) {
    throw new Error(`Could not update exercise categories: ${insertError.message}`);
  }
}
