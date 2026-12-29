import { StyleSheet, Text, View } from 'react-native';
import AnimatedPressable from './AnimatedPressable';

// Bouncing category row: colour dot, name, then `right`. Used by CategorySheet and Account › Categories.
export default function CategoryRow({ category, selected = false, right, onPress }) {
  return (
    <AnimatedPressable onPress={onPress} style={[styles.row, selected && styles.selected]}>
      <View style={[styles.dot, { backgroundColor: category.color }]} />
      <Text style={styles.name} numberOfLines={1}>{category.name}</Text>

      {/* > icon used in category picker sheets and account categories, but checkmark icon used in catgeory picker */}
      {right}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 10, borderRadius: 10 },
  selected: { backgroundColor: '#fff7ed' },
  dot: { width: 14, height: 14, borderRadius: 7 },
  name: { flex: 1, fontSize: 16, fontWeight: '500', color: '#111827' },
});
