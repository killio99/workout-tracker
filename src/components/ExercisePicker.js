import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View, Modal } from 'react-native';
import AnimatedPressable from './AnimatedPressable';
import CategoryPills from './CategoryPills';
import { matchesCategoryFilter, primaryCategoryName } from '../utils/categories';
import { Ionicons } from '@expo/vector-icons';

const Pressable = AnimatedPressable;

// Sheet for picking exercises: search, category filter, tap to multi-select, then Add.
export default function ExercisePicker({
  availableExercises,
  categories,
  onAddExercises,
  workoutName,
  onCreateExercise,
  existingExerciseIds,
  visible,
  onClose
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categoryFilters = ['All', ...categories.map((c) => c.name)];

  const sortedExerciseOptions = [...availableExercises].sort((a, b) => {
    const byCategory = primaryCategoryName(a).localeCompare(primaryCategoryName(b));
    if (byCategory !== 0) {
      return byCategory;
    }

    return a.name.localeCompare(b.name);
  });

  const filteredExerciseOptions = sortedExerciseOptions.filter((exercise) => {
    const categoryPass = matchesCategoryFilter(exercise, selectedCategory);
    const queryPass = exercise.name
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());

    return categoryPass && queryPass;
  });

  const handleAdd = (asSuperset) => {
    // one batch call so positions don't collide
    onAddExercises(selectedIds, asSuperset);
    setSelectedIds([]);
    onClose();
  };

  const toggleSelected = (id) => {
    //if its already in the list, filter it out
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((x) => x !== id));
    } else {
      //if its not in the list, add it
      setSelectedIds([...selectedIds, id]);
    }
  };

  // only offer "Create" when no exercise already has this exact name
  const trimmedQuery = searchQuery.trim();
  const canCreate =
    trimmedQuery.length > 0 &&
    !availableExercises.some((e) => e.name.toLowerCase() === trimmedQuery.toLowerCase());

  const handleCreate = async () => {
    const id = await onCreateExercise(searchQuery);
    if (id) {
      setSelectedIds([...selectedIds, id]); // new exercise comes pre-selected
      setSearchQuery('');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.sheet}>
        <View style={styles.selectorHeader}>
          <Text style={styles.selectorTitle}>Add exercises</Text>
          {/*hitslop makes hitboxes bigger*/}
          <Pressable onPress={onClose} hitSlop={10}>
            <Ionicons name="close" size={24} color="#111827" />
          </Pressable>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#6b7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search exercises"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
        </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryFiltersRow}
            style={{flexGrow: 0}}
          >
            {categoryFilters.map((categoryFilter) => {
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
                //two different styles for these items
                const isInWorkout = existingExerciseIds.includes(item.exercise_id);
                const isSelected = selectedIds.includes(item.exercise_id);

                return (
                  <Pressable
                    style={[
                      styles.optionRow,
                      isSelected && styles.optionRowSelected,
                      isInWorkout && styles.optionRowDisabled
                    ]}
                    disabled={isInWorkout}
                    onPress={() => toggleSelected(item.exercise_id)}
                  >
                    <Ionicons
                      name={isInWorkout || isSelected ? 'checkmark-circle' : 'add-circle-outline'}
                      size={26}
                      color={isInWorkout ? '#d1d5db' : isSelected ? '#2563eb' : '#9ca3af'}
                    />
                    <View style={styles.optionText}>
                      <Text style={styles.optionName}>{item.name}</Text>
                      {isInWorkout ? (
                        <Text style={styles.optionSub}>Already in this workout</Text>
                      ) : null}
                    </View>
                    <CategoryPills categories={item.categories} />
                  </Pressable>
                );
              }}
              ListEmptyComponent={
                <Text style={styles.emptySelectorText}>No matching exercises.</Text>
              }

              ListFooterComponent={
                canCreate ? (
                  <Pressable style={styles.createRow} onPress={handleCreate}>
                    <Ionicons name="add" size={20} color="#2563eb" />
                    <Text style={styles.createText}>Create "{trimmedQuery}" as a new exercise</Text>
                  </Pressable>
                ) : null
              }
            />
          </View>

        {/* Buttons on the bottom, add as superset and normal add */}
        <View style={styles.footer}>
          <Pressable
            style={[styles.addButton, selectedIds.length === 0 && styles.addButtonDisabled]}
            disabled={selectedIds.length === 0}
            onPress={() => handleAdd(false)}
          >
            <Text style={styles.addButtonText}>
              {selectedIds.length === 0 ? 'Select exercises' : `Add ${selectedIds.length} to ${workoutName}`}
            </Text>
          </Pressable>
          {selectedIds.length >= 2 ? (
            <Pressable style={styles.supersetLink} onPress={() => handleAdd(true)}>
              <Text style={styles.supersetLinkText}>Add {selectedIds.length} as a superset</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    padding: 20,
    backgroundColor: '#ffffff',
  },
  selectorTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  selectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  categoryFiltersRow: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  categoryFilterChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
  },
  categoryFilterChipActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  categoryFilterText: {
    color: '#374151',
    fontWeight: '600',
    fontSize: 14,
  },
  categoryFilterTextActive: {
    color: '#ffffff',
  },
  createRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#d1d5db',
  },
  createText: {
    flex: 1,
    color: '#2563eb',
    fontSize: 16,
    fontWeight: '600',
  },
  optionsList: {
    flex: 1, // list fills the sheet instead of a fixed 220px box
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 6,
    backgroundColor: '#ffffff',
  },
  optionRow: {
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  optionRowSelected: {
    backgroundColor: '#eff6ff',
  },
  optionRowDisabled: {
    opacity: 0.5,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionName: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '600',
  },
  optionSub: {
    fontSize: 13,
    color: '#6b7280',
  },
  emptySelectorText: {
    textAlign: 'center',
    color: '#6b7280',
    paddingVertical: 12,
  },
  footer: {
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e7eb',
  },
  addButton: {
    backgroundColor: '#2563eb',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
  },
  supersetLink: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  supersetLinkText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
});
