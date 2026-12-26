import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AnimatedPressable from './AnimatedPressable';
import CategoryPills from './CategoryPills';
import CategorySheet from './CategorySheet';

// Field showing the chosen categories as pills; tap opens CategorySheet to pick, search or create.
// Used for exercises (ExerciseDetails) and workouts (WorkoutDetails).
export default function CategoryField({ categories, selectedIds, onChange, onCreate, style }) {
  const [sheetOpen, setSheetOpen] = useState(false);

  const selected = categories.filter((c) => selectedIds.includes(c.category_id));

  return (
    <>
      <AnimatedPressable
        onPress={() => setSheetOpen(true)}
        pressScale={0.98}
        accessibilityRole="button"
        accessibilityLabel="Edit categories"
        style={[styles.field, style]}
      >
        <View style={styles.content}>
          {selected.length > 0 ? (
            <CategoryPills categories={selected} />
          ) : (
            <Text style={styles.placeholder}>Add categories</Text>
          )}
        </View>
        <Ionicons
          name={selected.length > 0 ? 'chevron-forward' : 'add'}
          size={20}
          color="#9ca3af"
        />
      </AnimatedPressable>
      <CategorySheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        categories={categories}
        selectedIds={selectedIds}
        onChange={onChange}
        onCreate={onCreate}
      />
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  content: {
    flex: 1,
  },
  placeholder: {
    fontSize: 15,
    color: '#9ca3af',
  },
});
