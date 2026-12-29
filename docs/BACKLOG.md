# Backlog

## My ideas

- Workouts
- use more sets and hashmaps to remove some time complexity with all the maps and includes

- begin workout function, teambuilder looking
    - click on li to expand

- add exercise, type in name then autcorrect or pick more commom one on enter so you can add them just as easily as a notes list
    

- Add a multiselect categories for a workout as well as an exercise
    - Workout muscle groups.
    1. Created automaticlaly from the exercises in the workout. May lead to so many categories use doesnt care about if a workout has the ab caregory now the workout is abs
    2. Picked by user

- Add a search to the top of Workouts, not the workout add name


- clean up other apis besides the workout one

- haptics feedback (LRM native IOS API or generic one)
- Begin workout, with teambuilder like format and comlpete exercises one by one
    - save those to history



## Claude's ideas

- Move Supabase data out of `App.js` state into TanStack Query (React Query): caching, loading states, optimistic updates with rollback; screens use queries/mutations directly instead of props passed down from `App.js`

- Workout history (History tab is a placeholder)
- Save "completed" ticks
- Sets/reps/weight per workout, not shared per exercise
- Progress charts
- Rest timer
- Clear error when deleting an exercise used in a workout
- Undo optimistic updates if the save fails