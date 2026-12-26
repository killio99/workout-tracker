import { StyleSheet, Text, View } from 'react-native';
import { UNCATEGORIZED } from '../utils/categories';

// Row of colored pills for an item's categories; a gray "Uncategorized" pill when empty.
// stacked: max two pills per column, filling top to bottom (2 = one column, 4 = 2x2).
export default function CategoryPills({ categories, stacked = false }) {
  const pills = categories.length > 0
    ? categories
    : [{ category_id: 'none', name: UNCATEGORIZED, color: '#6b7280' }];

  const renderPill = (c) => (
    <View key={c.category_id} style={[styles.pill, { backgroundColor: c.color }]}>
      <Text style={styles.pillText}>{c.name}</Text>
    </View>
  );

  if (stacked) {
    const columns = [];
    for (let i = 0; i < pills.length; i += 2) columns.push(pills.slice(i, i + 2));

    return (
      <View style={styles.stackedRow}>
        {columns.map((column) => (
          <View key={column[0].category_id} style={styles.stackedColumn}>
            {column.map(renderPill)}
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={styles.row}>
      {pills.map(renderPill)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  stackedRow: {
    flexDirection: 'row',
    gap: 4,
  },
  stackedColumn: {
    gap: 4,
    alignItems: 'flex-end',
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
