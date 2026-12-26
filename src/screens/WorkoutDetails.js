import { useEffect, useRef, useState } from 'react';
import DragList from 'react-native-draglist';
import {
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import AnimatedPressable from '../components/AnimatedPressable';
import ExercisePicker from '../components/ExercisePicker';
import CategoryPills from '../components/CategoryPills';
import CategoryField from '../components/CategoryField';
import { Ionicons } from '@expo/vector-icons';
import SwipeToDelete from '../components/SwipeToDelete';

export const Pressable = AnimatedPressable;

const SUPERSET_COLORS = [
  '#f97316',
  '#0ea5e9',
  '#22c55e',
  '#8b5cf6',
  '#ef4444',
  '#14b8a6',
];

function createUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Math.floor(Math.random() * 256);
  }

  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'));
  return [
    hex.slice(0, 4).join(''),
    hex.slice(4, 6).join(''),
    hex.slice(6, 8).join(''),
    hex.slice(8, 10).join(''),
    hex.slice(10, 16).join(''),
  ].join('-');
}



export default function WorkoutDetails({
  navigation,
  route,
  workouts,
  availableExercises,
  categories,
  onAddExercisesToWorkout,
  onCreateExercise,
  onDeleteExercise,
  onRenameWorkout,
  onSetWorkoutCategories,
  onAddCategory,
  onReorderWorkoutExercises,
  onSetSuperset,
  onUpdateWeightExercise,
}) {
  const { workoutId, title } = route.params;
  const [isSupersetSelectionMode, setIsSupersetSelectionMode] = useState(false);
  const [selectedSupersetExerciseIds, setSelectedSupersetExerciseIds] = useState([]);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  

  // used by the DragList reorder so a long press doesn't also count as a tap
  const suppressTapAfterLongPressRef = useRef(false);

  const workout = workouts.find((item) => item.workout_id === workoutId);
  const exercises = workout?.exercises ?? [];
  const [name, setName] = useState(workout?.name ?? title);

  useEffect(() => {
    setSelectedSupersetExerciseIds((currentIds) =>
      currentIds.filter((exerciseId) =>
        exercises.some((exercise) => exercise.workout_exercise_id === exerciseId)
      )
    );
  }, [exercises]);

  const handleItemLongPress = (onDragStart) => {
    suppressTapAfterLongPressRef.current = true;
    onDragStart();
  };

  const handleItemPressOut = (onDragEnd) => {
    if (suppressTapAfterLongPressRef.current) {
      onDragEnd();
    }
  };

  const shouldSkipTap = () => {
    if (!suppressTapAfterLongPressRef.current) {
      return false;
    }

    suppressTapAfterLongPressRef.current = false;
    return true;
  };

  const supersetIds = Array.from(
    new Set(exercises.map((exercise) => exercise.superset_group_id).filter(Boolean))
  );

  const supersetMetaById = supersetIds.reduce((meta, supersetId, index) => {
    meta[supersetId] = {
      label: String.fromCharCode(65 + index),
      color: SUPERSET_COLORS[index % SUPERSET_COLORS.length],
    };
    return meta;
  }, {});

  const handleRemoveFromSuperset = (item) => {
    onSetSuperset(workoutId, [item.workout_exercise_id], null);
  };

  const selectedSupersetExercises = exercises.filter((exercise) =>
    selectedSupersetExerciseIds.includes(exercise.workout_exercise_id)
  );

  const selectedExistingSupersetIds = Array.from(
    new Set(selectedSupersetExercises.map((exercise) => exercise.superset_group_id).filter(Boolean))
  );

  const selectedExistingSupersetId =
    selectedExistingSupersetIds.length === 1 ? selectedExistingSupersetIds[0] : null;

  const isSupersetSelectionInvalid = selectedExistingSupersetIds.length > 1;

  // bottom bar: enabled with 2+ picked from at most one existing superset
  const selectedCount = selectedSupersetExerciseIds.length;
  const canApplySuperset = !isSupersetSelectionInvalid && selectedCount >= 2;
  const supersetBarAction = selectedExistingSupersetId
    ? `Add to ${supersetMetaById[selectedExistingSupersetId]?.label ?? 'superset'}`
    : 'Create superset';
  const supersetBarLabel =
    selectedCount > 0 ? `${supersetBarAction} (${selectedCount})` : supersetBarAction;

  const toggleSupersetSelection = (item) => {
    setSelectedSupersetExerciseIds((currentIds) => {
      if (currentIds.includes(item.workout_exercise_id)) {
        return currentIds.filter((exerciseId) => exerciseId !== item.workout_exercise_id);
      }

      return [...currentIds, item.workout_exercise_id];
    });
  };

  const clearSupersetSelection = () => {
    setIsSupersetSelectionMode(false);
    setSelectedSupersetExerciseIds([]);
  };

  const handleApplySupersetSelection = () => {
    if (isSupersetSelectionInvalid || selectedSupersetExercises.length < 2) {
      return;
    }

    // reuse the existing superset, or start a new one
    const supersetId = selectedExistingSupersetId ?? createUuid();

    // only the selected exercises not already in this superset need saving
    const idsToTag = selectedSupersetExercises
      .filter((exercise) => exercise.superset_group_id !== supersetId)
      .map((exercise) => exercise.workout_exercise_id);

    onSetSuperset(workoutId, idsToTag, supersetId);

    clearSupersetSelection();
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TextInput
            style={styles.title}
            value={name}
            onChangeText={setName}
            onEndEditing={() => {
              const trimmed = name.trim();
              if (!trimmed) {
                setName(workout?.name ?? title); // blank: put the old name back
                return;
              }
              //if its no the same as the old one, rename it
              if (trimmed !== workout?.name) onRenameWorkout(workoutId, trimmed);
            }}
            autoFocus={route.params.isNew}
            selectTextOnFocus
            returnKeyType="done"
          />
          <Pressable
            style={styles.supersetToolbarButton}
            hitSlop={10}
            onPress={() => {
              if (isSupersetSelectionMode) {
                clearSupersetSelection();
                return;
              }

              setIsSupersetSelectionMode(true);
            }}
          >
            <Text style={styles.supersetToolbarButtonText}>
              {isSupersetSelectionMode ? 'Cancel' : 'Superset'}
            </Text>
          </Pressable>
        </View>

      {!workout ? (
        <Text style={styles.emptyText}>This workout no longer exists.</Text>
      ) : (
        <>
          {/* tap to tag the workout via the category sheet */}
          <CategoryField
            categories={categories}
            selectedIds={(workout.categories ?? []).map((c) => c.category_id)}
            onChange={(ids) => onSetWorkoutCategories(workoutId, ids)}
            onCreate={onAddCategory}
            style={styles.workoutCategories}
          />
          <ExercisePicker
            availableExercises={availableExercises}
            categories={categories}
            existingExerciseIds={exercises.map((e) => e.exercise_id)}
            //can be added as a superset or added normally
            onAddExercises={async (exerciseIds, asSuperset) => {
              const added = await onAddExercisesToWorkout(workoutId, exerciseIds);
              if (asSuperset && added.length >= 2) {
                //adds then makes the superset if you want it with the added exercises returned
                onSetSuperset(workoutId, added.map((e) => e.workout_exercise_id), createUuid());
              }
            }}
            onCreateExercise={onCreateExercise}
            workoutName={name}
            visible={isPickerOpen}
            onClose={() => setIsPickerOpen(false)}
          />

          {availableExercises.length === 0 ? (
            <Text style={styles.helperText}>
              Add exercises in the Exercises tab first.
            </Text>
          ) : null}


          {isSupersetSelectionMode ? (
            <View style={styles.supersetBanner}>
              <Text style={styles.supersetBannerText}>
                {isSupersetSelectionInvalid
                  ? 'Select exercises from only one existing superset at a time.'
                  : selectedExistingSupersetId
                    ? `Select exercises to add to superset ${supersetMetaById[selectedExistingSupersetId]?.label ?? 'this superset'}.`
                    : 'Select 2 or more exercises to create a superset.'}
              </Text>
            </View>
          ) : null}

          <View style={styles.workoutListZone}>
            <DragList
              data={exercises}
              keyExtractor={(item) => item.workout_exercise_id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator
              keyboardShouldPersistTaps="handled"
              onReordered={async (fromIndex, toIndex) => {
                const reordered = [...exercises];
                const moved = reordered.splice(fromIndex, 1)[0];
                reordered.splice(toIndex, 0, moved);
                onReorderWorkoutExercises(workoutId, reordered);
              }}
              renderItem={({ 
                  item, 
                  index, 
                  onDragStart, 
                  onDragEnd, 
                  isActive }) => {
                const linkedExercise = availableExercises.find(
                  (exercise) => exercise.exercise_id === item.exercise_id
                );
                const exerciseCategories = linkedExercise?.categories ?? [];
                //
                const supersetMeta = item.superset_group_id ? supersetMetaById[item.superset_group_id] ?? null : null;
                // gray timeline line joins every row: no line above the first, none below the last
                const isFirst = index === 0;
                const isLast = index === exercises.length - 1;
                const isSupersetSelected =
                  isSupersetSelectionMode && selectedSupersetExerciseIds.includes(item.workout_exercise_id);

                return (
                  // swipe right to delete, asks to confirm (off while picking a superset or dragging)
                  <SwipeToDelete
                    title={item.name}
                    onDelete={() => onDeleteExercise(workoutId, item.workout_exercise_id)}
                    confirm={false} // removing from a workout is easy to redo, no alert
                    // swipe left ungroups (only exercises in a superset)
                    onSwipeLeft={supersetMeta ? () => handleRemoveFromSuperset(item) : undefined}
                    enabled={!isSupersetSelectionMode && !isActive}
                    style={styles.swipeContainer}
                  >
                  <Pressable
                    style={[
                      styles.itemRow,
                      isSupersetSelected && styles.itemRowSelectedForSuperset,
                      isActive && styles.itemRowActive,
                    ]}
                    delayLongPress={180}
                    onLongPress={() => handleItemLongPress(onDragStart)}
                    onPressOut={() => handleItemPressOut(onDragEnd)}
                    // the whole row is the tap target: select in superset mode, else open the exercise
                    onPress={() => {
                      if (isSupersetSelectionMode) {
                        toggleSupersetSelection(item);
                        return;
                      }

                      if (shouldSkipTap() || !item.exercise_id) {
                        return;
                      }

                      navigation.navigate('ExerciseDetails', {
                        exerciseId: item.exercise_id,
                        title: item.name,
                      });
                    }}
                  >
                    <View style={styles.iconColumn}>
                        {/* gray timeline line through every row */}
                        {!isFirst ? <View style={[styles.line, styles.lineTop]} /> : null}
                        {!isLast ? <View style={[styles.line, styles.lineBottom]} /> : null}

                        {/* ring: orange + check when picked for a superset, else the superset colour (gray if none) */}
                        <View
                          style={[
                            styles.iconRing,
                            { borderColor: isSupersetSelected ? '#f97316' : supersetMeta?.color ?? '#d1d5db' },
                          ]}
                        >
                          <Ionicons
                            name={isSupersetSelected ? 'checkmark' : 'barbell-outline'}
                            size={22}
                            color={isSupersetSelected ? '#f97316' : '#374151'}
                          />
                          {supersetMeta ? (
                            <View style={[styles.badge, { backgroundColor: supersetMeta.color }]}>
                              <Text style={styles.badgeText}>{supersetMeta.label}</Text>
                            </View>
                          ) : null}
                        </View>
                    </View>

                    <View style={styles.itemInfo}>
                      <Text style={styles.itemText} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.metricsText}>
                        {linkedExercise?.sets || 'N/A'} x {linkedExercise?.reps || 'N/A'}  - {linkedExercise?.weight_lb || 'N/A'}lb
                      </Text>
                    </View>

                    {/* categories on the right; capped so long names keep room */}
                    <View style={styles.pillsColumn}>
                      <CategoryPills categories={exerciseCategories} stacked />
                    </View>

                  </Pressable>
                  </SwipeToDelete>
                );
              }}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No exercises yet.</Text>
              }
            />
          </View>
        </>
      )}

        {/* floating + opens the Add exercises sheet (the superset bar takes its place in superset mode) */}
        {!isSupersetSelectionMode ? (
          <Pressable style={styles.addExercisesButton} onPress={() => setIsPickerOpen(true)}>
            <Ionicons name="add" size={28} color="#fff" />
          </Pressable>
        ) : null}

        {/* superset mode: one big thumb-reach button to create / add to the superset */}
        {isSupersetSelectionMode ? (
          <Pressable
            style={[styles.supersetBar, !canApplySuperset && styles.supersetBarDisabled]}
            onPress={handleApplySupersetSelection}
            disabled={!canApplySuperset}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canApplySuperset }}
          >
            <Text style={styles.supersetBarText}>{supersetBarLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </TouchableWithoutFeedback>
  );
}

export const styles = StyleSheet.create({
  addExercisesButton: {
    backgroundColor: '#f97316',
    position: 'absolute',
    right: 20,
    bottom: 20,
    height: 56,
    width: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  supersetBar: {
    position: 'absolute', // same spot as the floating +, but full width
    left: 16,
    right: 16,
    bottom: 20,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#f97316',
    alignItems: 'center',
    justifyContent: 'center',
  },
  supersetBarDisabled: {
    opacity: 0.4,
  },
  supersetBarText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center', // button lines up with the title
    marginHorizontal: 6,
    marginBottom: 6,
  },
  workoutCategories: {
    marginHorizontal: 6,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  supersetToolbarButton: {
    backgroundColor: '#fff7ed', // light orange tint
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  supersetToolbarButtonText: {
    color: '#f97316',
    fontSize: 15,
    fontWeight: '600',
  },
  helperText: {
    color: '#6b7280',
    marginBottom: 10,
  },
  supersetBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff7ed',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  supersetBannerText: {
    flex: 1,
    color: '#1f2937',
    fontSize: 13,
    fontWeight: '500',
  },
  workoutListZone: {
    flex: 1, // runs right down to the tab bar
    minHeight: 280,
  },
  listContent: {
    paddingBottom: 96, // last row can scroll above the floating + / superset bar
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  iconColumn: {
    width: 48,
    alignSelf: 'stretch', // full row height so lines can reach the edges
    alignItems: 'center',
    justifyContent: 'flex-start', // icon at the top, so the text sits lower than it
  },
  line: {
    position: 'absolute',
    width: 2,
    backgroundColor: '#d1d5db',
  },
  lineTop: { top: -10, bottom: '50%' },    // -10 = row paddingVertical, reaches the row above
  lineBottom: { top: '50%', bottom: -10 },
  iconRing: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  badge: {
    position: 'absolute', // sits on the ring's top-right edge
    top: -5,
    right: -7,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  itemInfo: {
    flex: 1,
    gap: 4,
    marginTop: 6, // text sits a little lower than the icon
  },
  pillsColumn: {
    flexShrink: 0, // pills keep their size; the name truncates instead
  },
  swipeContainer: {
    marginBottom: 0, // rows sit flush, like a list
  },
  itemRowSelectedForSuperset: {
    backgroundColor: '#fff7ed', // light orange
  },
  itemRowActive: {
    backgroundColor: '#ffffff', // lifted row floats above the line
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  supersetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  supersetInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  supersetBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  supersetBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  supersetHintText: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '500',
  },
  supersetSelectionIndicator: {
    backgroundColor: '#f3f4f6',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  supersetSelectionIndicatorActive: {
    backgroundColor: '#f97316',
  },
  supersetSelectionIndicatorText: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '600',
  },
  supersetSelectionIndicatorTextActive: {
    color: '#ffffff',
  },
  itemText: {
    fontSize: 13,
    color: '#111827',
  },
  
  metricsText: {
    /*Grayer, smaller text */
    fontSize: 11,
    color: '#555555'
  },
  categoryPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  categoryPillText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    marginTop: 20,
  },
});
