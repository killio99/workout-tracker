import { ScrollView, StyleSheet, Text } from 'react-native';
import AnimatedPressable from './AnimatedPressable';

const Pressable = AnimatedPressable;

// Multi-select category chips. Empty selection = All.
// The screen owns selectedIds because it uses them to filter its list.
export default function CategoryFilterBar({ categories, selectedIds, onChange }) {
    const options = [...categories, { category_id: 'uncategorized', name: 'Uncategorized', color: '#6b7280' }];
    const isAllActive = selectedIds.length === 0;

    const toggle = (id) => {
        const next = selectedIds.includes(id)
            ? selectedIds.filter((x) => x !== id)
            : [...selectedIds, id];
        // every chip selected is the same as All
        onChange(next.length === options.length ? [] : next);
    };

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0 }}
            contentContainerStyle={styles.row}
        >
            <Pressable
                onPress={() => onChange([])}
                style={[styles.chip, isAllActive && styles.allActive]}
            >
                <Text style={[styles.text, isAllActive && styles.textActive]}>All</Text>
            </Pressable>

            {options.map((o) => {
                const isActive = selectedIds.includes(o.category_id);
                return (
                    <Pressable
                        key={o.category_id}
                        onPress={() => toggle(o.category_id)}
                        // off: light tint of the colour; on: solid colour
                        style={[styles.chip, { backgroundColor: isActive ? o.color : `${o.color}22` }]}
                    >
                        <Text style={[styles.text, isActive && styles.textActive]}>{o.name}</Text>
                    </Pressable>
                );
            })}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    row: { gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
    chip: { height: 34, paddingHorizontal: 14, borderRadius: 999, justifyContent: 'center', backgroundColor: '#f3f4f6' },
    allActive: { backgroundColor: '#111827' },
    text: { fontSize: 15, fontWeight: '600', color: '#374151' },
    textActive: { color: '#ffffff' },
});
