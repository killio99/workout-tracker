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
  onAddExerciseToWorkout,
  onDeleteExercise,
  onRenameWorkout,
  onReorderWorkoutExercises,
  onSetSuperset,
  onUpdateWeightExercise,
}) {
  const { workoutId, title } = route.params;
  const [isSupersetSelectionMode, setIsSupersetSelectionMode] = useState(false);
  const [selectedSupersetExerciseIds, setSelectedSupersetExerciseIds] = useState([]);
  const [completedExerciseIds, setCompletedExerciseIds] = useState([]);
  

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

  useEffect(() => {
    setCompletedExerciseIds((currentIds) =>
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
      label: `S${index + 1}`,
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

  const toggleSupersetSelection = (item) => {
    setSelectedSupersetExerciseIds((currentIds) => {
      if (currentIds.includes(item.workout_exercise_id)) {
        return currentIds.filter((exerciseId) => exerciseId !== item.workout_exercise_id);
      }

      return [...currentIds, item.workout_exercise_id];
    });
  };

  const toggleExerciseCompleted = (exerciseId) => {
    setCompletedExerciseIds((currentIds) => {
      if (currentIds.includes(exerciseId)) {
        return currentIds.filter((id) => id !== exerciseId);
      }

      return [...currentIds, exerciseId];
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
            style={[
              styles.supersetToolbarButton,
              isSupersetSelectionMode && styles.supersetToolbarButtonActive,
            ]}
            onPress={() => {
              if (isSupersetSelectionMode) {
                clearSupersetSelection();
                return;
              }

              setIsSupersetSelectionMode(true);
            }}
          >
            <Text style={styles.supersetToolbarButtonText}>
              {isSupersetSelectionMode ? 'Cancel superset' : 'New superset'}
            </Text>
          </Pressable>
        </View>

      {!workout ? (
        <Text style={styles.emptyText}>This workout no longer exists.</Text>
      ) : (
        <>
          <ExercisePicker
            availableExercises={availableExercises}
            categories={categories}
            onAddExercise={(exerciseId) => onAddExerciseToWorkout(workoutId, exerciseId)}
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
                    ? `Select exercises to add to ${supersetMetaById[selectedExistingSupersetId]?.label ?? 'this superset'}.`
                    : 'Select 2 or more exercises to create a superset.'}
              </Text>
              <View style={styles.supersetBannerActions}>
                <Text style={styles.supersetSelectionCount}>
                  {selectedSupersetExerciseIds.length} selected
                </Text>
                <Pressable
                  style={[
                    styles.supersetBannerButton,
                    (isSupersetSelectionInvalid || selectedSupersetExerciseIds.length < 2) &&
                      styles.supersetBannerButtonDisabled,
                  ]}
                  onPress={handleApplySupersetSelection}
                  disabled={isSupersetSelectionInvalid || selectedSupersetExerciseIds.length < 2}
                >
                  <Text style={styles.supersetBannerButtonText}>
                    {selectedExistingSupersetId ? 'Apply' : 'Create'}
                  </Text>
                </Pressable>
              </View>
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
              renderItem={({ item, onDragStart, onDragEnd, isActive }) => {
                const linkedExercise = availableExercises.find(
                  (exercise) => exercise.exercise_id === item.exercise_id
                );
                const exerciseCategories = linkedExercise?.categories ?? [];
                const supersetMeta = item.superset_group_id
                  ? supersetMetaById[item.superset_group_id] ?? null
                  : null;
                const isSupersetSelected = selectedSupersetExerciseIds.includes(item.workout_exercise_id);
                const isCompleted = completedExerciseIds.includes(item.workout_exercise_id);

                return (
                  <Pressable
                    style={[
                      styles.itemRow,
                      isCompleted && styles.itemRowCompleted,
                      supersetMeta && {
                        borderLeftWidth: 6,
                        borderLeftColor: supersetMeta.color,
                      },
                      isSupersetSelectionMode && styles.itemRowSelectable,
                      isSupersetSelected && styles.itemRowSelectedForSuperset,
                      isActive && styles.itemRowActive,
                    ]}
                    delayLongPress={180}
                    onLongPress={() => handleItemLongPress(onDragStart)}
                    onPressOut={() => handleItemPressOut(onDragEnd)}
                    onPress={() => {
                      if (!isSupersetSelectionMode) {
                        return;
                      }

                      toggleSupersetSelection(item);
                    }}
                  >
                    <View style={styles.itemTopRow}>
                      <Pressable
                        style={[
                          styles.completedCircle,
                          isCompleted && styles.completedCircleActive,
                        ]}
                        onPress={() => toggleExerciseCompleted(item.workout_exercise_id)}
                      >
                        <Text
                          style={[
                            styles.completedCircleText,
                            isCompleted && styles.completedCircleTextActive,
                          ]}
                        >
                          {isCompleted ? '✓' : ''}
                        </Text>
                      </Pressable>

                      <Pressable
                        style={styles.itemInfoRow}
                        delayLongPress={180}
                        onLongPress={() => handleItemLongPress(onDragStart)}
                        onPressOut={() => handleItemPressOut(onDragEnd)}
                        onPress={() => {
                          if (isSupersetSelectionMode) {
                            toggleSupersetSelection(item);
                            return;
                          }

                          if (shouldSkipTap()) {
                            return;
                          }

                          if (!item.exercise_id) {
                            return;
                          }

                          navigation.navigate('ExerciseDetails', {
                            exerciseId: item.exercise_id,
                            title: item.name,
                          });
                        }}
                      >
                        <Text style={[styles.itemText, isCompleted && styles.itemTextCompleted]}>
                          {item.name}
                        </Text>
                        <CategoryPills categories={exerciseCategories} />
                      </Pressable>
                      {supersetMeta && (
                        <>
                      <Pressable
                        style={styles.supersetRemoveButton}
                        onPress={() => {
                          if (isSupersetSelectionMode) {
                            toggleSupersetSelection(item);
                            return;
                          }

                          handleRemoveFromSuperset(item);
                        }}
                      >
                        <Text style={styles.supersetRemoveButtonText}>Ungroup</Text>
                      </Pressable>
                      <Pressable
                        style={styles.deleteButton}
                        delayLongPress={180}
                        onLongPress={() => handleItemLongPress(onDragStart)}
                        onPressOut={() => handleItemPressOut(onDragEnd)}
                        onPress={() => {
                          if (isSupersetSelectionMode) {
                            toggleSupersetSelection(item);
                            return;
                          }

                          if (shouldSkipTap()) {
                            return;
                          }

                          onDeleteExercise(workoutId, item.workout_exercise_id);
                        }}
                      >
                        <Text style={styles.deleteButtonText}>X</Text>
                      </Pressable>
                      </>)}
                    </View>
                    <View style={styles.metricsRow}>
                      <Text style={[styles.metricsText, isCompleted && styles.metricsTextCompleted]}>
                        {linkedExercise?.sets || 'N/A'} x {linkedExercise?.reps || 'N/A'}  - {linkedExercise?.weight_lb || 'N/A'}lb
                      </Text>
                    </View>
                  </Pressable>
                );
              }}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No exercises yet.</Text>
              }
            />
          </View>
        </>
      )}

      </View>
    </TouchableWithoutFeedback>
  );
}

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f5',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  header: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  supersetToolbarButton: {
    display: 'flex',
    justifyContent: 'center',
    height: 45,
    backgroundColor: '#111827',
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  supersetToolbarButtonActive: {
    backgroundColor: '#2563eb',
  },
  supersetToolbarButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  helperText: {
    color: '#6b7280',
    marginBottom: 10,
  },
  supersetToolbar: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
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
    fontWeight: '600',
    marginRight: 8,
  },
  supersetBannerActions: {
    alignItems: 'flex-end',
    gap: 8,
  },
  supersetSelectionCount: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '600',
  },
  supersetBannerButton: {
    borderWidth: 1,
    borderColor: '#c2410c',
    backgroundColor: '#ffffff',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  supersetBannerButtonDisabled: {
    opacity: 0.45,
  },
  supersetBannerButtonText: {
    color: '#c2410c',
    fontWeight: '600',
    fontSize: 12,
  },
  workoutListZone: {
    flex: 1,
    minHeight: 280,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 10,
    marginBottom: 8,
  },
  listContent: {
    paddingBottom: 24,
  },
  itemRow: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 4,
  },
  itemRowCompleted: {
    backgroundColor: '#ecfdf5',
    borderColor: '#22c55e',
  },
  itemRowSelectable: {
    borderColor: '#cbd5e1',
  },
  itemRowSelectedForSuperset: {
    backgroundColor: '#fff7ed',
    borderColor: '#f97316',
  },
  itemRowActive: {
    opacity: 0.9,
    borderColor: '#d1d5db',
  },
  itemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  completedCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    backgroundColor: '#ffffff',
  },
  completedCircleActive: {
    borderColor: '#16a34a',
    backgroundColor: '#16a34a',
  },
  completedCircleText: {
    color: 'transparent',
    fontSize: 12,
    fontWeight: '700',
  },
  completedCircleTextActive: {
    color: '#ffffff',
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
  supersetRemoveButton: {
    backgroundColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  supersetRemoveButtonText: {
    color: '#111827',
    fontSize: 10,
    fontWeight: '600',
  },
  itemInfoRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 8,
  },
  itemText: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  itemTextCompleted: {
    color: '#166534',
    fontWeight: '600',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  
  metricsText: {
    /*Grayer, smaller text */
    fontSize: 12,
    color: '#555555'
  },
  metricsTextCompleted: {
    color: '#166534',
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
  deleteButton: {
    marginLeft: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#dc2626',
  },
  deleteButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    marginTop: 20,
  },
});
