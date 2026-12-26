import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import CategoryField from '../components/CategoryField';
import NumberStrip from '../components/NumberStrip';

const SET_OPTIONS = ['1', '2', '3', '4', '5', '6', '8', '10'];
const REP_OPTIONS = ['3', '5', '6', '8', '10', '12', '15', '20', '25', '30'];
const WEIGHT_STEP = 5;

export default function ExerciseDetails({
  route,
  weightExercises,
  categories,
  onUpdateWeightExercise,
  onSetExerciseCategories,
  onAddCategory,
}) {
  const { exerciseId, title } = route.params;
  const exercise = weightExercises.find((item) => item.exercise_id === exerciseId);

  // text being typed per field ({ name, weight_lb, notes }); saved when you leave the field
  const [drafts, setDrafts] = useState({});

  if (!exercise) {
    return (
      <View style={styles.container}>
        <Text style={styles.name}>{title}</Text>
        <Text style={styles.summary}>This exercise no longer exists.</Text>
      </View>
    );
  }

  const shown = (field) => drafts[field] ?? exercise[field] ?? '';
  const setDraft = (field, value) => setDrafts((current) => ({ ...current, [field]: value }));
  const clearDraft = (field) =>
    setDrafts((current) => {
      const { [field]: _removed, ...rest } = current;
      return rest;
    });

  // save only when the value actually changed
  const save = (field, value) => {
    if (value !== (exercise[field] ?? '')) {
      onUpdateWeightExercise(exercise.exercise_id, { [field]: value });
    }
  };

  const commitDraft = (field) => {
    if (drafts[field] === undefined) return;
    const value = drafts[field].trim();
    clearDraft(field);
    if (field === 'name' && !value) return; // blank name: keep the old one
    save(field, value);
  };

  const stepWeight = (delta) => {
    const current = parseFloat(shown('weight_lb')) || 0;
    clearDraft('weight_lb');
    save('weight_lb', String(Math.max(0, current + delta)));
  };

  const summary = `${shown('sets') || '?'} × ${shown('reps') || '?'} at ${shown('weight_lb') || 0} lb`;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <TextInput
          style={styles.name}
          value={shown('name')}
          onChangeText={(text) => setDraft('name', text)}
          onEndEditing={() => commitDraft('name')}
          returnKeyType="done"
          accessibilityLabel="Exercise name"
        />
        <Text style={styles.summary}>{summary}</Text>
      </View>

      {/* weight first: +/-5 covers most changes, the box takes anything else */}
      <View style={styles.weightRow}>
        <Text style={styles.label}>Weight</Text>
        <Pressable
          style={[styles.stepButton, styles.stepDown]}
          onPress={() => stepWeight(-WEIGHT_STEP)}
          accessibilityRole="button"
          accessibilityLabel={`Minus ${WEIGHT_STEP} pounds`}
        >
          <Text style={styles.stepDownText}>−{WEIGHT_STEP}</Text>
        </Pressable>
        <View style={styles.weightValue}>
          <TextInput
            style={styles.weightInput}
            value={shown('weight_lb')}
            onChangeText={(text) => setDraft('weight_lb', text.replace(/[^0-9.]/g, ''))}
            onEndEditing={() => commitDraft('weight_lb')}
            keyboardType="decimal-pad"
            selectTextOnFocus
            accessibilityLabel="Weight in pounds"
          />
          <Text style={styles.weightUnit}>lb</Text>
        </View>
        <Pressable
          style={[styles.stepButton, styles.stepUp]}
          onPress={() => stepWeight(WEIGHT_STEP)}
          accessibilityRole="button"
          accessibilityLabel={`Plus ${WEIGHT_STEP} pounds`}
        >
          <Text style={styles.stepUpText}>+{WEIGHT_STEP}</Text>
        </Pressable>
      </View>

      <NumberStrip
        label="Sets"
        value={exercise.sets ?? ''}
        options={SET_OPTIONS}
        onCommit={(value) => save('sets', value)}
        placeholder="4"
      />
      <NumberStrip
        label="Reps"
        value={exercise.reps ?? ''}
        options={REP_OPTIONS}
        onCommit={(value) => save('reps', value)}
        placeholder="8-12"
        allowed={/[^0-9-]/g} // allow ranges like 8-12
      />

      <View style={styles.categories}>
        <Text style={[styles.label, styles.labelAbove]}>Categories</Text>
        <CategoryField
          categories={categories}
          selectedIds={exercise.categories.map((c) => c.category_id)}
          onChange={(ids) => onSetExerciseCategories(exercise.exercise_id, ids)}
          onCreate={onAddCategory}
        />
      </View>

      <View style={styles.notes}>
        <Text style={styles.label}>Notes</Text>
        <TextInput
          style={styles.notesInput}
          value={shown('notes')}
          onChangeText={(text) => setDraft('notes', text)}
          onEndEditing={() => commitDraft('notes')}
          onBlur={() => commitDraft('notes')}
          placeholder="Setup, grip, cues"
          placeholderTextColor="#9ca3af"
          multiline
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
    gap: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  name: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    padding: 0,
  },
  summary: {
    fontSize: 15,
    color: '#6b7280',
  },
  label: {
    width: 64,
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  labelAbove: {
    width: 'auto', // label sits above the field, not beside it
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  stepButton: {
    width: 52,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDown: {
    backgroundColor: '#f3f4f6',
  },
  stepUp: {
    backgroundColor: '#f97316',
  },
  stepDownText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  stepUpText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  weightValue: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 3,
  },
  weightInput: {
    minWidth: 60,
    textAlign: 'right',
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    padding: 0,
  },
  weightUnit: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6b7280',
  },
  categories: {
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  notes: {
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  notesInput: {
    minHeight: 60,
    fontSize: 16,
    color: '#111827',
    padding: 0,
    textAlignVertical: 'top',
  },
});
