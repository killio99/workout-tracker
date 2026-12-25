import { StyleSheet, Text, View } from 'react-native';
import { UNCATEGORIZED } from '../utils/categories';

// Row of colored pills for an item's categories; a gray "Uncategorized" pill when empty
export default function CategoryPills({ categories }) {
  const pills = categories.length > 0
    ? categories
    : [{ category_id: 'none', name: UNCATEGORIZED, color: '#6b7280' }];

  return (
    <View style={styles.row}>
      {pills.map((c) => (
        <View key={c.category_id} style={[styles.pill, { backgroundColor: c.color }]}>
          <Text style={styles.pillText}>{c.name}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pillText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
});
