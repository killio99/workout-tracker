import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import AnimatedPressable from './AnimatedPressable';

const Pressable = AnimatedPressable;

const CATEGORIES = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Legs', 'Core', 'Soccer'];

export const CATEGORY_COLORS = {
  Chest: '#f97316',
  Back: '#0ea5e9',
  Shoulders: '#8b5cf6',
  Biceps: '#22c55e',
  Triceps: '#ef4444',
  Legs: '#f59e0b',
  Core: '#0b3ef5',
  Soccer: '#000000',
  Uncategorized: '#6b7280'
};

const CATEGORY_FILTERS = ['All', ...CATEGORIES];

// Collapsible card for picking an exercise: search, category filter, tap to select + Add,
// or long press to start dragging (the parent screen owns the drag itself).
export default function ExercisePicker({
  availableExercises,
  draggingOption,
  onAddExercise,
  onStartDrag,
  onLayout,
}) {
  const [selectedExerciseId, setSelectedExerciseId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isCollapsed, setIsCollapsed] = useState(true);

  const sortedExerciseOptions = [...availableExercises].sort((a, b) => {
    if (a.category !== b.category) {
      return a.category.localeCompare(b.category);
    }

    return a.name.localeCompare(b.name);
  });

  const filteredExerciseOptions = sortedExerciseOptions.filter((exercise) => {
    const categoryPass =
      selectedCategory === 'All' || exercise.category === selectedCategory;
    const queryPass = exercise.name
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());

    return categoryPass && queryPass;
  });

  const selectedExercise = availableExercises.find(
    (exercise) => exercise.exercise_id === selectedExerciseId
  );

  const handleAdd = () => {
    onAddExercise(selectedExerciseId);
    setSelectedExerciseId('');
  };

  return (
    <View style={styles.selectorCard} onLayout={onLayout}>
      <Pressable
        style={styles.selectorHeader}
        onPress={() => setIsCollapsed((current) => !current)}
      >
        <Text style={styles.selectorTitle}>Add Exercise To Workout</Text>
        <Text style={styles.selectorToggleIcon}>
          {isCollapsed ? '▼' : '▲'}
        </Text>
      </Pressable>

      {!isCollapsed ? (
        <>
          <TextInput
            style={styles.searchInput}
            placeholder="Search exercises"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryFiltersRow}
          >
            {CATEGORY_FILTERS.map((categoryFilter) => {
              const isActive = selectedCategory === categoryFilter;
              return (
                <Pressable
                  key={categoryFilter}
                  style={[
                    styles.categoryFilterChip,
                    isActive && styles.categoryFilterChipActive,
                  ]}
                  onPress={() => setSelectedCategory(categoryFilter)}
                >
                  <Text
                    style={[
                      styles.categoryFilterText,
                      isActive && styles.categoryFilterTextActive,
                    ]}
                  >
                    {categoryFilter}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.optionsList}>
            <FlatList
              data={filteredExerciseOptions}
              keyExtractor={(item) => item.exercise_id}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const isSelected = selectedExerciseId === item.exercise_id;
                const isDraggingThisOption = draggingOption?.exercise_id === item.exercise_id;

                return (
                  <Pressable
                    style={[
                      styles.optionRow,
                      isSelected && styles.optionRowSelected,
                      isDraggingThisOption && styles.optionRowDraggingSource,
                    ]}
                    delayLongPress={180}
                    onPress={() => setSelectedExerciseId(item.exercise_id)}
                    onLongPress={(event) => {
                      onStartDrag(item, {
                        x: event.nativeEvent.pageX,
                        y: event.nativeEvent.pageY,
                      });
                    }}
                  >
                    <Text style={styles.optionName}>{item.name}</Text>
                    <View
                      style={[
                        styles.categoryPill,
                        { backgroundColor: CATEGORY_COLORS[item.category] },
                      ]}
                    >
                      <Text style={styles.categoryPillText}>{item.category}</Text>
                    </View>
                  </Pressable>
                );
              }}
              ListEmptyComponent={
                <Text style={styles.emptySelectorText}>No matching exercises.</Text>
              }
            />
          </View>

          <Text style={styles.dragHintText}>
            Tip: Long press an option and drag it into the workout list.
          </Text>

          <Text style={styles.selectedLabel}>
            Selected: {selectedExercise ? selectedExercise.name : 'None'}
          </Text>

          <Pressable
            style={[styles.addButton, !selectedExerciseId && styles.addButtonDisabled]}
            onPress={handleAdd}
            disabled={!selectedExerciseId}
          >
            <Text style={styles.addButtonText}>Add</Text>
          </Pressable>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  selectorCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 12,
    marginBottom: 14,
  },
  selectorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  selectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  selectorToggleIcon: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '700',
  },
  searchInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  categoryFiltersRow: {
    gap: 8,
    paddingVertical: 10,
  },
  categoryFilterChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#ffffff',
  },
  categoryFilterChipActive: {
    backgroundColor: '#f97316',
    borderColor: '#f97316',
  },
  categoryFilterText: {
    color: '#374151',
    fontWeight: '600',
    fontSize: 12,
  },
  categoryFilterTextActive: {
    color: '#ffffff',
  },
  optionsList: {
    maxHeight: 220,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 6,
    backgroundColor: '#ffffff',
  },
  dragHintText: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 8,
  },
  optionRow: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  optionRowSelected: {
    backgroundColor: '#e5e7eb',
  },
  optionRowDraggingSource: {
    opacity: 0.2,
  },
  optionName: {
    flex: 1,
    color: '#111827',
    fontWeight: '600',
    marginRight: 8,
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
  emptySelectorText: {
    textAlign: 'center',
    color: '#6b7280',
    paddingVertical: 12,
  },
  selectedLabel: {
    marginTop: 10,
    marginBottom: 8,
    color: '#4b5563',
    fontWeight: '500',
  },
  addButton: {
    backgroundColor: '#111827',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
