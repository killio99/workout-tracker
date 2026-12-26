import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

// One row: label, a text box, then a sideways-scrolling row of preset chips.
// The box always shows the current value; a chip lights up when it matches.
// Chips save straight away; typing saves when you leave the box.
export default function NumberStrip({
  label,
  value,
  options,
  onCommit,
  placeholder,
  allowed = /[^0-9]/g, // characters to strip while typing
}) {
  const [draft, setDraft] = useState(null); // text being typed, null when not editing
  const shown = draft ?? value ?? '';

  const commit = () => {
    if (draft === null) return;
    onCommit(draft.trim());
    setDraft(null);
  };

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.box}
        value={shown}
        onChangeText={(text) => setDraft(text.replace(allowed, ''))}
        onEndEditing={commit}
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        keyboardType="numbers-and-punctuation"
        returnKeyType="done"
        selectTextOnFocus
        accessibilityLabel={label}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.chips}
      >
        {options.map((option) => {
          const on = shown === option;
          return (
            <Pressable
              key={option}
              onPress={() => {
                setDraft(null);
                onCommit(option);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={[styles.chip, on && styles.chipOn]}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{option}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingLeft: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  label: {
    width: 64,
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  box: {
    width: 60,
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#111827',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  chips: {
    gap: 6,
    paddingRight: 20,
  },
  chip: {
    minWidth: 44,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 22,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: {
    backgroundColor: '#111827',
  },
  chipText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  chipTextOn: {
    color: '#ffffff',
  },
});
