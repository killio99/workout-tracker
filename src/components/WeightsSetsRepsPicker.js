import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import NumberStrip from './NumberStrip';

const SET_OPTIONS = ['1', '2', '3', '4', '5', '6', '8', '10'];
const REP_OPTIONS = ['3', '5', '6', '8', '10', '12', '15', '20', '25', '30'];
const WEIGHT_STEP = 5;


export default function WeightsSetsRepsPicker({ exercise, onUpdateWeightExercise }){

    const [weightDraft, setWeightDraft] = useState(null);

    //the number displayed
    const weight = weightDraft ?? exercise.weight_lb ?? '';

    // save only when the value actually changed

    //field is the col name: weight, sets, or reps
    //value is the new value
    const save = (field, value) => {
        if (value !== (exercise[field] ?? '')) {
            onUpdateWeightExercise(exercise.exercise_id, { [field]: value });
        }
    };

    const commitWeight = () => {
        if (weightDraft === null) return;
        const value = weightDraft.trim();
        setWeightDraft(null);
        save('weight_lb', value);
    };

    //delta is the positive or negative value
    const stepWeight = (delta) => {
        const current = parseFloat(weight) || 0;
        setWeightDraft(null);

        //we save as strings to allow for flexability such as BW (bodyweight) or a range. Currently dont allow this but
        // we save sets reps and weights as all strings
        save('weight_lb', String(Math.max(0, current + delta)));
    };

    return (
        <View>
            {/* weight first: +/-5 covers most changes, the box takes anything else */}
            <View style={styles.weightRow}>
                <Text style={styles.label}>Weight</Text>
                <Pressable
                    style={[styles.stepButton, styles.stepDown]}
                    onPress={() => stepWeight(-WEIGHT_STEP)}
                >
                    <Text style={styles.stepDownText}>−{WEIGHT_STEP}</Text>
                </Pressable>
                <View style={styles.weightValue}>
                    <TextInput
                        style={styles.weightInput}
                        value={weight}
                        onChangeText={(text) => setWeightDraft(text.replace(/[^0-9.]/g, ''))}
                        onEndEditing={commitWeight}
                        keyboardType="decimal-pad"
                        selectTextOnFocus
                    />
                    <Text style={styles.weightUnit}>lb</Text>
                </View>
                <Pressable
                    style={[styles.stepButton, styles.stepUp]}
                    onPress={() => stepWeight(WEIGHT_STEP)}
                >
                    <Text style={styles.stepUpText}>+{WEIGHT_STEP}</Text>
                </Pressable>
            </View>

            <NumberStrip
                label="Sets"
                value={exercise.sets ?? ''}
                options={SET_OPTIONS}
                onCommit={(value) => save('sets', value)}
                placeholder="4"
            />
            <NumberStrip
                label="Reps"
                value={exercise.reps ?? ''}
                options={REP_OPTIONS}
                onCommit={(value) => save('reps', value)}
                placeholder="8-12"
                allowed={/[^0-9-]/g} // allow ranges like 8-12
            />
        </View>
    );
}

const styles = StyleSheet.create({
  label: {
    width: 64,
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  stepButton: {
    width: 52,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDown: {
    backgroundColor: '#f3f4f6',
  },
  stepUp: {
    backgroundColor: '#f97316',
  },
  stepDownText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  stepUpText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  weightValue: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 3,
  },
  weightInput: {
    minWidth: 60,
    textAlign: 'right',
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    padding: 0,
  },
  weightUnit: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6b7280',
  },
});