import { useState } from 'react';
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AnimatedPressable from '../components/AnimatedPressable';
import CategoryRow from '../components/CategoryRow';
import ColorSwatches from '../components/ColorSwatches';
import SwipeToDelete from '../components/SwipeToDelete';
import { CATEGORY_NAME_MAX, nextUnusedColor } from '../utils/categoryColors';

const DELETE_MESSAGE = 'It will be removed from all exercises and workouts.';

// Account › Categories: tap a row to rename/recolour/delete, or add a new one.
export default function Categories({ categories, onAddCategory, onUpdateCategory, onDeleteCategory }) {
  const [draft, setDraft] = useState(null); // { id, name, color }; id null = new; null = closed
  const [error, setError] = useState('');

  const open = (category) => {
    setDraft(category
      ? { id: category.category_id, name: category.name, color: category.color }
      : { id: null, name: '', color: nextUnusedColor(categories) });
    setError('');
  };

  const edit = (changes) => {
    setDraft({ ...draft, ...changes });
    setError('');
  };

  const save = async () => {
    try {
      if (draft.id) await onUpdateCategory(draft.id, { name: draft.name, color: draft.color });
      else await onAddCategory(draft.name, draft.color);
      setDraft(null);
    } catch (e) {
      setError(e.message);
    }
  };

  const remove = () => {
    Alert.alert(`Delete ${draft.name}?`, DELETE_MESSAGE, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { onDeleteCategory(draft.id); setDraft(null); } },
    ]);
  };

  const canSave = draft?.name.trim().length > 0;

  return (
    <View style={styles.container}>
      <FlatList
        data={categories}
        keyExtractor={(item) => item.category_id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <SwipeToDelete
            title={item.name}
            message={DELETE_MESSAGE}
            onDelete={() => onDeleteCategory(item.category_id)}
          >
            <CategoryRow
              category={item}
              onPress={() => open(item)}
              right={<Ionicons name="chevron-forward" size={18} color="#9ca3af" />}
            />
          </SwipeToDelete>
        )}
      />

      <AnimatedPressable style={styles.button} onPress={() => open(null)}>
        <Text style={styles.buttonText}>New category</Text>
      </AnimatedPressable>

      <Modal visible={draft !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setDraft(null)}>
        {draft ? (
          <View style={styles.sheet}>
            <View style={styles.header}>
              <Pressable onPress={() => setDraft(null)} hitSlop={10}>
                <Text style={styles.action}>Cancel</Text>
              </Pressable>
              <Pressable onPress={save} disabled={!canSave} hitSlop={10}>
                <Text style={[styles.action, styles.save, !canSave && styles.disabled]}>Save</Text>
              </Pressable>
            </View>

            <TextInput
              style={styles.input}
              value={draft.name}
              onChangeText={(name) => edit({ name })}
              placeholder="Name"
              maxLength={CATEGORY_NAME_MAX}
              autoCorrect={false}
              autoFocus={!draft.id}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <ColorSwatches value={draft.color} onChange={(color) => edit({ color })} size={40} />

            {draft.id ? (
              <AnimatedPressable style={styles.delete} onPress={remove}>
                <Text style={styles.deleteText}>Delete category</Text>
              </AnimatedPressable>
            ) : null}
          </View>
        ) : null}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  list: { paddingHorizontal: 16 }, // rows start off the edge so the back swipe doesn't delete (like WorkoutDetails)
  button: { height: 50, margin: 20, borderRadius: 14, backgroundColor: '#f97316', alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  sheet: { flex: 1, padding: 20, gap: 16, backgroundColor: '#ffffff' },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  action: { fontSize: 17, color: '#f97316' },
  save: { fontWeight: '600' },
  disabled: { color: '#d1d5db' },
  input: { height: 48, borderWidth: 2, borderColor: '#111827', borderRadius: 12, paddingHorizontal: 14, fontSize: 17 },
  error: { fontSize: 13, color: '#dc2626' },
  delete: { height: 48, marginTop: 16, borderRadius: 12, backgroundColor: '#fef2f2', alignItems: 'center', justifyContent: 'center' },
  deleteText: { color: '#dc2626', fontSize: 16, fontWeight: '600' },
});
