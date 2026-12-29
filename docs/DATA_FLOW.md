# Data Flow

Every action follows the same path:

```mermaid
sequenceDiagram
    participant S as Screen
    participant A as App.js
    participant D as src/data
    participant DB as Supabase
    S->>A: onXxx(...)
    A->>D: call
    D->>DB: query
    DB-->>A: result
    A->>A: setState, re-render
```

- **On start:** sign in → load exercises + workouts together → store in `App.js`.
- **Errors:** shown in the banner at the top; not thrown.
- **Optimistic (UI updates first):** reorder, edit exercise, set categories. Not rolled back if the save fails.
- **Everything else** waits for Supabase, then updates state.
- **Text fields use drafts:** typing goes into local state and saves once when you leave the field. Saving every keystroke would send a request per letter, and a slow reply could overwrite newer text.

## Sign in and sign up

- `handleSignIn` / `handleRegister` in `App.js` call Supabase Auth. When `session` changes, the navigator swaps between the auth stack and the tabs.
- Password rules (length, characters) are set in Supabase: Authentication → Sign In / Providers → Email.
- The app only checks for empty fields; Supabase's `error.message` is shown on the screen.

## Exercise positions in a workout

- `position` only sets the order; gaps are fine (the list is sorted by it).
- **Add:** the app sends highest position + 1, so the add is one request.
- **Delete:** removes one row and leaves a gap (0, 1, 2 → 0, 2). Gaps stay after a refresh.
- **Reorder:** the screen moves first, then one upsert saves every exercise as `position = index` (0, 1, 2…), which clears gaps. The unique `(workout_id, position)` rule is deferred, so it's only checked after all rows are saved.

## Categories on exercises and workouts

- Join tables: `exercise_categories`, `workout_categories`.
- **Save = replace the whole set:** delete all links, insert the new list. Simple and always correct.
- **Trade-off:** if the insert fails, the item has no categories until saved again.

## Managing categories

- **Create / rename / recolour** wait for Supabase and throw, so the sheet or screen can show the error inline (e.g. duplicate name).
- **Rename / recolour / delete** also update the copies inside `weightExercises` and `workouts`.
- **Delete** is optimistic; the join rows go via `on delete cascade`.
- Colours are a fixed palette, and the name max is 20: both in `src/utils/categoryColors.js`. The limit is also enforced in `sqlScript.sql`.

| Action | Handler (`App.js`) | API file |
| --- | --- | --- |
| Add / delete workout | `handleAddWorkout`, `handleDeleteWorkout` | `workoutsApi.js` |
| Add / remove exercise in workout | `handleAddExerciseToWorkout`, `handleDeleteExercise` | `workoutsApi.js` |
| Reorder | `handleReorderWorkoutExercises` | `workoutsApi.js` |
| Supersets | `handleCreateExerciseSuperset`, `handleSetExerciseSuperset` | `workoutsApi.js` |
| Add / edit / delete exercise | `handle*WeightExercise` | `exercisesApi.js` |
| Exercise categories | `handleSetExerciseCategories` | `exercisesApi.js` |
| Workout categories | `handleSetWorkoutCategories` | `workoutsApi.js` |
| Create / edit / delete category | `handleAddCategory`, `handleUpdateCategory`, `handleDeleteCategory` | `categoriesApi.js` |
