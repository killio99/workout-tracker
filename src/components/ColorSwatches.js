import { Pressable, StyleSheet, View } from 'react-native';
import { CATEGORY_COLORS } from '../utils/categoryColors';

// Preset category colours; the selected one gets a dark ring.
export default function ColorSwatches({ value, onChange, size = 36 }) {
  return (
    <View style={styles.grid}>
      {CATEGORY_COLORS.map((color) => (
        <Pressable
          key={color}
          onPress={() => onChange(color)}
          accessibilityLabel={`Colour ${color}`}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
            borderWidth: 3,
            borderColor: color === value ? '#111827' : '#ffffff',
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
