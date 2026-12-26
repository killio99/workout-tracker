import { supabase } from '../lib/supabase';
// supabase knows the user it's coming from because
// each request sends the session token, 
// and the RLS policies only allow rows where user_id = auth.uid()

function mapWorkoutExerciseRow(row) {
  return {
    // keeps DB column names; only flattens the joined exercise name
    workout_exercise_id: row.workout_exercise_id,
    exercise_id: row.exercise_id,
    name: row.exercises?.name ?? 'Unknown exercise',
    position: row.position,
    superset_group_id: row.superset_group_id ?? null,
  };
}

function mapWorkoutRow(row) {
  
  const workoutExercises = (row.workout_exercises ?? [])
    .slice()
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map(mapWorkoutExerciseRow);

  return {
    workout_id: row.workout_id,
    name: row.name ?? '',
    // flatten the join rows to [{ category_id, name, color }]
    categories: (row.workout_categories ?? []).map((wc) => wc.categories).filter(Boolean),
    exercises: workoutExercises,
  };
}

export async function loadWorkouts() {
  const { data, error } = await supabase
    .from('workouts')
    // Nested select: Supabase joins through the foreign keys for us, but returns
    // each workout once with its categories/exercises as nested arrays,
    // instead of a flat SQL join that repeats the workout row per match.
    .select(
      `
      workout_id,
      name,
      workout_categories (
        categories (
          category_id,
          name,
          color
        )
      ),
      workout_exercises (
        workout_exercise_id,
        exercise_id,
        position,
        superset_group_id,
        exercises (
          name
        )
      )
    `
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Could not load workouts: ${error.message}`);
  }

  return data.map(mapWorkoutRow);
}

export async function addWorkout(name) {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return null;
  }

  const { data, error } = await supabase
    .from('workouts')
    .insert({
      name: trimmedName,
    })
    .select('workout_id, name')
    .single();

  if (error) {
    throw new Error(`Could not add workout: ${error.message}`);
  }

  return {
    workout_id: data.workout_id,
    name: data.name ?? trimmedName,
    categories: [],
    exercises: [],
  };
}

export async function deleteWorkout(workoutId) {
  const { error } = await supabase
    .from('workouts')
    .delete()
    .eq('workout_id', workoutId);

  if (error) {
    throw new Error(`Could not delete workout: ${error.message}`);
  }
}

// Adds several exercises in one request, positions start at startPosition which is
// (highest position + 1, from the app) and count up, so none collide
export async function addExercisesToWorkout(workoutId, exerciseIds, startPosition) {
  const rows = exerciseIds.map((exerciseId, index) => ({
    workout_id: workoutId,
    exercise_id: exerciseId,
    position: startPosition + index,
  }));

  const { data, error } = await supabase
    .from('workout_exercises')
    .insert(rows)
    .select('workout_exercise_id, exercise_id, position, superset_group_id, exercises(name)');

  if (error) {
    throw new Error(`Could not add exercises to workout: ${error.message}`);
  }

  return data.map(mapWorkoutExerciseRow).sort((a, b) => a.position - b.position);
}

export async function deleteWorkoutExercise(workoutId, workoutExerciseId) {
  const { error } = await supabase
    .from('workout_exercises')
    .delete()
    .eq('workout_exercise_id', workoutExerciseId)
    .eq('workout_id', workoutId);

  if (error) {
    throw new Error(`Could not delete workout exercise: ${error.message}`);
  }
}

//also used to make a new one when passed in with createUuid();
export async function setSuperset(workoutExerciseIds, supersetId) {
  //puts supersetId on workout exercise
  //removing from a superset just passes null in as the supersetId
  const { error } = await supabase
    .from('workout_exercises')
    .update({ superset_group_id: supersetId })
    .in('workout_exercise_id', workoutExerciseIds); //in matches multiple rows with a list of ids, avoids me having to loop

  if (error) {
    throw new Error(`Could not update superset: ${error.message}`);
  }
}


export async function reorderWorkoutExercises(workoutId, reorderedExercises) {
  const rows = reorderedExercises.map((exercise, index) => ({
    workout_exercise_id: exercise.workout_exercise_id,
    workout_id: workoutId,
    exercise_id: exercise.exercise_id,
    position: index,
  }));

  // one request; the deferrable unique constraint is checked at the end
  const { error } = await supabase
    .from('workout_exercises')
    .upsert(rows, { onConflict: 'workout_exercise_id' });

  if (error) {
    throw new Error(`Could not reorder workout exercises: ${error.message}`);
  }
}

export async function renameWorkout(workoutId, name) {
  const { error } = await supabase.from('workouts').update({ name }).eq('workout_id', workoutId);
  if (error) throw new Error(`Could not rename workout: ${error.message}`);
}

// Replaces the whole set (delete all, insert new): simple, always correct, matches setExerciseCategories.
// Trade-off: if the insert fails, the workout has no categories until saved again.
export async function setWorkoutCategories(workoutId, categoryIds) {
  const { error: deleteError } = await supabase
    .from('workout_categories')
    .delete()
    .eq('workout_id', workoutId);
  if (deleteError) throw new Error(`Could not update workout categories: ${deleteError.message}`);

  if (categoryIds.length === 0) return;

  const { error: insertError } = await supabase
    .from('workout_categories')
    .insert(categoryIds.map((categoryId) => ({ workout_id: workoutId, category_id: categoryId })));
  if (insertError) throw new Error(`Could not update workout categories: ${insertError.message}`);
}