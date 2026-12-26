import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AnimatedPressable from './AnimatedPressable';
import CategoryRow from './CategoryRow';
import ColorSwatches from './ColorSwatches';
import { CATEGORY_NAME_MAX, nextUnusedColor } from '../utils/categoryColors';

// Search, toggle (saves right away), or create a category. Opened from CategoryField.
export default function CategorySheet({ visible, onClose, categories, selectedIds, onChange, onCreate }) {
  const [query, setQuery] = useState('');
  const [color, setColor] = useState(null); // null = next unused colour
  const [error, setError] = useState('');

  const name = query.trim();
  const filtered = categories.filter((c) => c.name.toLowerCase().includes(name.toLowerCase()));
  const canCreate = name && !categories.some((c) => c.name.toLowerCase() === name.toLowerCase());
  const newColor = color ?? nextUnusedColor(categories);

  const search = (text) => {
    setQuery(text);
    setColor(null);
    setError('');
  };

  const toggle = (id) =>
    onChange(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);

  const create = async () => {
    try {
      const created = await onCreate(name, newColor);
      onChange([...selectedIds, created.category_id]);
      search('');
    } catch (e) {
      setError(e.message);
    }
  };

  const close = () => {
    search('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <View style={styles.sheet}>
        <View style={styles.header}>
          <Text style={styles.title}>Categories</Text>
          <Pressable onPress={close} hitSlop={10} accessibilityLabel="Close">
            <Ionicons name="close" size={24} color="#111827" />
          </Pressable>
        </View>

        <TextInput
          style={styles.search}
          placeholder="Search or create"
          value={query}
          onChangeText={search}
          maxLength={CATEGORY_NAME_MAX}
          autoCorrect={false}
        />

        {canCreate ? (
          <View style={styles.create}>
            <ColorSwatches value={newColor} onChange={setColor} />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <AnimatedPressable style={[styles.button, { backgroundColor: newColor }]} onPress={create}>
              <Text style={styles.buttonText}>Create "{name}"</Text>
            </AnimatedPressable>
          </View>
        ) : null}

        <FlatList
          style={styles.list}
          data={filtered}
          keyExtractor={(item) => item.category_id}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const on = selectedIds.includes(item.category_id);
            return (
              <CategoryRow
                category={item}
                selected={on}
                onPress={() => toggle(item.category_id)}
                right={
                  <Ionicons
                    name={on ? 'checkmark-circle' : 'ellipse-outline'}
                    size={24}
                    color={on ? '#f97316' : '#d1d5db'}
                  />
                }
              />
            );
          }}
        />

        <AnimatedPressable style={styles.button} onPress={close}>
          <Text style={styles.buttonText}>Done</Text>
        </AnimatedPressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, padding: 20, gap: 12, backgroundColor: '#ffffff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  search: { height: 44, borderRadius: 12, backgroundColor: '#f3f4f6', paddingHorizontal: 12, fontSize: 16 },
  create: { gap: 12 },
  error: { fontSize: 13, color: '#dc2626' },
  list: { flex: 1 },
  button: { height: 50, borderRadius: 14, backgroundColor: '#f97316', alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
});
