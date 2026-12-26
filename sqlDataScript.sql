
DO $$
DECLARE
  v_user uuid := '42e8955e-8895-4809-8aeb-a80014018bec';
  v_workout uuid;
  v_superset uuid;

  v_bench uuid;
  v_row uuid;
  v_press uuid;
  v_curl uuid;
  v_extension uuid;

  c_chest uuid;
  c_back uuid;
  c_shoulders uuid;
  c_biceps uuid;
  c_triceps uuid;
  c_legs uuid;
  c_core uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_user) THEN
    RAISE EXCEPTION 'User % not found in auth.users', v_user;
  END IF;

  -- Clear this user's data (category links cascade)
  DELETE FROM public.workout_exercises
  WHERE workout_id IN (
    SELECT workout_id FROM public.workouts WHERE user_id = v_user
  );
  DELETE FROM public.workouts WHERE user_id = v_user;
  DELETE FROM public.exercises WHERE user_id = v_user;
  DELETE FROM public.categories WHERE user_id = v_user;

  -- Categories
  INSERT INTO public.categories (user_id, name, color) VALUES (v_user, 'Chest', '#f97316')
  RETURNING category_id INTO c_chest;
  INSERT INTO public.categories (user_id, name, color) VALUES (v_user, 'Back', '#0ea5e9')
  RETURNING category_id INTO c_back;
  INSERT INTO public.categories (user_id, name, color) VALUES (v_user, 'Shoulders', '#8b5cf6')
  RETURNING category_id INTO c_shoulders;
  INSERT INTO public.categories (user_id, name, color) VALUES (v_user, 'Biceps', '#22c55e')
  RETURNING category_id INTO c_biceps;
  INSERT INTO public.categories (user_id, name, color) VALUES (v_user, 'Triceps', '#ef4444')
  RETURNING category_id INTO c_triceps;
  INSERT INTO public.categories (user_id, name, color) VALUES (v_user, 'Legs', '#eab308')
  RETURNING category_id INTO c_legs;
  INSERT INTO public.categories (user_id, name, color) VALUES (v_user, 'Core', '#14b8a6')
  RETURNING category_id INTO c_core;

  -- Exercises (categories are linked below in exercise_categories)
  INSERT INTO public.exercises (user_id, name, notes, sets, reps, weight_lb)
  VALUES (v_user, 'Bench Press', 'Flat barbell bench', '4', '8', '185')
  RETURNING exercise_id INTO v_bench;

  INSERT INTO public.exercises (user_id, name, notes, sets, reps, weight_lb)
  VALUES (v_user, 'Barbell Row', 'Overhand grip', '4', '10', '155')
  RETURNING exercise_id INTO v_row;

  INSERT INTO public.exercises (user_id, name, notes, sets, reps, weight_lb)
  VALUES (v_user, 'Shoulder Press', 'Seated dumbbell press', '3', '10', '55')
  RETURNING exercise_id INTO v_press;

  INSERT INTO public.exercises (user_id, name, notes, sets, reps, weight_lb)
  VALUES (v_user, 'Dumbbell Curl', 'Controlled tempo', '3', '12', '30')
  RETURNING exercise_id INTO v_curl;

  INSERT INTO public.exercises (user_id, name, notes, sets, reps, weight_lb)
  VALUES (v_user, 'Tricep Pushdown', 'Rope attachment', '3', '12', '50')
  RETURNING exercise_id INTO v_extension;

  -- Exercise tags (Bench Press has two to test multi-select)
  INSERT INTO public.exercise_categories (exercise_id, category_id) VALUES
    (v_bench, c_chest),
    (v_bench, c_triceps),
    (v_row, c_back),
    (v_press, c_shoulders),
    (v_curl, c_biceps),
    (v_extension, c_triceps);

  -- More exercises, tagged by category name (not in any workout)
  WITH extra (name, notes, sets, reps, weight_lb, cats) AS (
    VALUES
      ('Incline Dumbbell Press', '30 degree bench', '3', '10', '60', ARRAY['Chest']),
      ('Cable Fly', 'Squeeze at the middle', '3', '15', '25', ARRAY['Chest']),
      ('Push-up', 'Bodyweight', '3', '20', NULL, ARRAY['Chest', 'Triceps']),
      ('Pull-up', 'Full hang each rep', '4', '8', NULL, ARRAY['Back', 'Biceps']),
      ('Lat Pulldown', 'Wide grip', '3', '12', '120', ARRAY['Back']),
      ('Seated Cable Row', 'V-handle', '3', '12', '130', ARRAY['Back']),
      ('Deadlift', 'Conventional stance', '3', '5', '275', ARRAY['Back', 'Legs']),
      ('Lateral Raise', 'Slow on the way down', '3', '15', '20', ARRAY['Shoulders']),
      ('Face Pull', 'Rope to forehead', '3', '15', '40', ARRAY['Shoulders', 'Back']),
      ('Arnold Press', NULL, '3', '10', '40', ARRAY['Shoulders']),
      ('Hammer Curl', 'Neutral grip', '3', '12', '35', ARRAY['Biceps']),
      ('Preacher Curl', 'EZ bar', '3', '10', '60', ARRAY['Biceps']),
      ('Skull Crusher', 'EZ bar to forehead', '3', '10', '70', ARRAY['Triceps']),
      ('Dips', 'Lean forward for chest', '3', '12', NULL, ARRAY['Triceps', 'Chest']),
      ('Back Squat', 'High bar', '4', '6', '225', ARRAY['Legs']),
      ('Romanian Deadlift', 'Soft knees', '3', '10', '185', ARRAY['Legs']),
      ('Leg Press', NULL, '3', '12', '360', ARRAY['Legs']),
      ('Walking Lunge', 'Dumbbells at sides', '3', '12', '40', ARRAY['Legs']),
      ('Calf Raise', 'Pause at the top', '4', '15', '90', ARRAY['Legs']),
      ('Plank', '45 seconds', '3', '1', NULL, ARRAY['Core']),
      ('Hanging Leg Raise', NULL, '3', '12', NULL, ARRAY['Core']),
      ('Cable Crunch', 'Kneeling', '3', '15', '70', ARRAY['Core'])
  ),
  inserted AS (
    INSERT INTO public.exercises (user_id, name, notes, sets, reps, weight_lb)
    SELECT v_user, name, notes, sets, reps, weight_lb FROM extra
    RETURNING exercise_id, name
  )
  INSERT INTO public.exercise_categories (exercise_id, category_id)
  SELECT i.exercise_id, c.category_id
  FROM inserted i
  JOIN extra x ON x.name = i.name
  CROSS JOIN LATERAL unnest(x.cats) AS cat(name)
  JOIN public.categories c ON c.user_id = v_user AND c.name = cat.name;

  -- Workout
  INSERT INTO public.workouts (user_id, name, workout_date, notes)
  VALUES (v_user, 'Upper Body A', current_date, 'Seeded sample workout')
  RETURNING workout_id INTO v_workout;

  INSERT INTO public.workout_categories (workout_id, category_id) VALUES
    (v_workout, c_chest),
    (v_workout, c_back);

  v_superset := gen_random_uuid();

  INSERT INTO public.workout_exercises
    (workout_id, exercise_id, position, superset_group_id)
  VALUES
    (v_workout, v_bench, 0, v_superset),
    (v_workout, v_row, 1, v_superset),
    (v_workout, v_press, 2, NULL),
    (v_workout, v_curl, 3, NULL),
    (v_workout, v_extension, 4, NULL);

END $$;

-- Quick check queries after running:

SELECT e.name, string_agg(c.name, ', ' ORDER BY c.name) AS categories
FROM public.exercises e
LEFT JOIN public.exercise_categories ec ON ec.exercise_id = e.exercise_id
LEFT JOIN public.categories c ON c.category_id = ec.category_id
WHERE e.user_id = '42e8955e-8895-4809-8aeb-a80014018bec'
GROUP BY e.name
ORDER BY e.name;

SELECT w.name AS workout_name, we.position, e.name AS exercise_name, we.superset_group_id
FROM public.workouts w
JOIN public.workout_exercises we ON we.workout_id = w.workout_id
JOIN public.exercises e ON e.exercise_id = we.exercise_id
WHERE w.user_id = '42e8955e-8895-4809-8aeb-a80014018bec'
ORDER BY w.created_at DESC, we.position;
