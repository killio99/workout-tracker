import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function StatusBanner({ status }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    setIsVisible(true);

    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 10000);

    return () => clearTimeout(timer);
  }, [status.phase, status.message]);

  if (!isVisible || !status.message) {
    return null;
  }

  return (
    <View
      style={[
        styles.banner,
        status.phase === 'success' && styles.bannerSuccess,
        status.phase === 'error' && styles.bannerError,
      ]}
    >
      <Ionicons
        name={status.phase === 'success' ? 'checkmark-circle' : 'alert-circle'}
        size={18}
        color="#ffffff"
      />
      <Text style={styles.bannerText}>{status.message}</Text>
      <Pressable onPress={() => setIsVisible(false)} hitSlop={8}>
        <Ionicons name="close" size={18} color="#ffffff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: 12,
    right: 12,
    top: 52,
    backgroundColor: '#1f2937',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    zIndex: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerSuccess: {
    backgroundColor: '#065f46',
  },
  bannerError: {
    backgroundColor: '#991b1b',
  },
  bannerText: {
    flex: 1,
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
});
