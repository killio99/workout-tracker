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
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <Pressable
              style={styles.itemTitleButton}
              onPress={() =>
                navigation.navigate('WorkoutDetails', {
                  workoutId: item.workout_id,
                  title: item.name,
                })
              }
            >
              <Text style={styles.itemText}>{item.name}</Text>
            </Pressable>
            <Pressable
              style={styles.deleteButton}
              onPress={() => onDeleteWorkout(item.workout_id)}
            >
              <Text style={styles.deleteButtonText}>X</Text>
            </Pressable>
          </View>
        )}
      />
      ) : (
        <Text style={styles.emptyText}>No workouts yet.</Text>
      )}
      

      <Pressable style={styles.addButton} onPress={async () => {
        const w = await onAddWorkout('New workout');
        console.log(w);
        if (w) navigation.navigate('WorkoutDetails', { workoutId: w.workout_id, title: w.name });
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
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    color: '#111827',
  },
  searchInput: {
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
    paddingBottom: 24,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
  },
  itemText: {
    fontSize: 16,
    color: '#111827',
  },
  itemTitleButton: {
    flex: 1,
    marginRight: 8,
  },
  deleteButton: {
    marginLeft: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#dc2626',
  },
  deleteButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    marginTop: 20,
  },
});
