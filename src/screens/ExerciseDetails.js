import WeightSetsRepsPicker from "../components/WeightsSetsRepsPicker";
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import CategoryField from "../components/CategoryField";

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

  // text being typed (null when not editing); saved when you leave the field
  const [nameDraft, setNameDraft] = useState(null);
  const [notesDraft, setNotesDraft] = useState(null);

  if (!exercise) {
    return (
      <View style={styles.container}>
        <Text style={styles.name}>{title}</Text>
        <Text style={styles.summary}>This exercise no longer exists.</Text>
      </View>
    );
  }

  //can be used for anything with the exercise
  // field is 'notes', 'name', or future stuff. sets/reps/weights in WeitchSetsRepsPicker.
  const save = (field, value) => {
    if (value !== (exercise[field] ?? '')) {
      onUpdateWeightExercise(exercise.exercise_id, { [field]: value });
    }
  };

  const commitName = () => {
    if (nameDraft === null) return;
    const value = nameDraft.trim();
    setNameDraft(null);
    if (value) save('name', value); // blank name: keep the old one
  };

  const commitNotes = () => {
    if (notesDraft === null) return;
    const value = notesDraft.trim();
    setNotesDraft(null);
    save('notes', value);
  };

  const summary = `${exercise.sets || '?'} x ${exercise.reps || '?'} at ${exercise.weight_lb || 0} lb`;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <TextInput
          style={styles.name}
          value={nameDraft ?? exercise.name}
          onChangeText={setNameDraft}
          onEndEditing={commitName}
          returnKeyType="done"
        />
        <Text style={styles.summary}>{summary}</Text>
      </View>

      <WeightSetsRepsPicker 
        exercise={exercise}
        onUpdateWeightExercise={onUpdateWeightExercise}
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
          value={notesDraft ?? exercise.notes ?? ''}
          onChangeText={setNotesDraft}
          onEndEditing={commitNotes}
          onBlur={commitNotes}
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
