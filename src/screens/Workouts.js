import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AnimatedPressable from '../components/AnimatedPressable';
import { Ionicons } from '@expo/vector-icons';
import SwipeToDelete from '../components/SwipeToDelete';

const Pressable = AnimatedPressable;

export default function Workouts({ navigation, workouts, onAddWorkout, onDeleteWorkout }) {
  const [searchQuery, setSearchQuery] = useState('');
  
  return (
    <View style={styles.container}>

      <TextInput
        style={styles.searchInput}
        placeholder="Search exercises"
        value={searchQuery}
        onChangeText={setSearchQuery}
        returnKeyType="search"
      />

      {workouts.length > 0 ? ( 
      <FlatList
        data={workouts}
        keyExtractor={(item) => item.workout_id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const count = item.exercises.length;
          const preview = item.exercises.slice(0, 3).map((e) => e.name).join(', ');
          return (
            // swipe right to delete (asks to confirm)
            <SwipeToDelete title={item.name} onDelete={() => onDeleteWorkout(item.workout_id)}>
            <Pressable
              style={styles.itemRow}
              onPress={() =>
                navigation.navigate('WorkoutDetails', {
                  workoutId: item.workout_id,
                  title: item.name,
                })
              }
            >
              <View style={styles.itemTextBlock}>
                <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.itemMeta} numberOfLines={1}>
                  {count} {count === 1 ? 'exercise' : 'exercises'}{preview ? `: ${preview}` : ''}
                </Text>
                {item.categories.length > 0 ? (
                  <View style={styles.pillRow}>
                    {item.categories.map((c) => (
                      <View key={c.category_id} style={[styles.pill, { backgroundColor: c.color }]}>
                        <Text style={styles.pillText}>{c.name}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
            </Pressable>
            </SwipeToDelete>
          );
        }}
      />
      ) : (
        <Text style={styles.emptyText}>No workouts yet.</Text>
      )}
      

      <Pressable style={styles.addButton} onPress={async () => {
        const w = await onAddWorkout('New workout');
        console.log(w);
        if (w) navigation.navigate('WorkoutDetails', { workoutId: w.workout_id, title: w.name, isNew: true });
      }}>
        <Ionicons name="add" size={28} color="#fff"/>
      </Pressable>

      <StatusBar style="auto" />
    </View>
    
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    color: '#111827',
  },
  searchInput: {
    marginHorizontal: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: 12,
  },
  addButton: {
    backgroundColor: '#f97316',
    position: 'absolute',
    right: 20,
    bottom: 20,
    height: 56,
    width: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 96, // room for the floating + button
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingVertical: 10,
    paddingHorizontal: 16, // padding lives in the row so swipes start at the screen edge
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  itemTextBlock: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#111827',
  },
  itemMeta: {
    fontSize: 15,
    color: '#6b7280',
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pillText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  emptyText: {
    marginHorizontal: 16,
    textAlign: 'center',
    color: '#6b7280',
    marginTop: 20,
  },
});
