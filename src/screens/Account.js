import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AnimatedPressable from '../components/AnimatedPressable';

const Pressable = AnimatedPressable;

export default function Account({ navigation, session, categories, onLogout }) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Account</Text>
        {session?.user ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Supabase account</Text>
            <Text style={styles.detailLabel}>Email</Text>
            <Text style={styles.detailValue}>{session.user.email ?? 'No email set'}</Text>
            <Text style={styles.detailLabel}>User ID</Text>
            <Text style={styles.detailValue}>{session.user.id}</Text>
            <Text style={styles.detailLabel}>Created</Text>
            <Text style={styles.detailValue}>
              {session.user.created_at ? new Date(session.user.created_at).toLocaleString() : 'Unknown'}
            </Text>
          </View>
        ) : (
          <Text style={styles.subtitle}>No active session.</Text>
        )}

        <Pressable style={styles.linkRow} onPress={() => navigation.navigate('Categories')}>
          <View style={styles.dots}>
            {categories.slice(0, 3).map((c) => (
              <View key={c.category_id} style={[styles.dot, { backgroundColor: c.color }]} />
            ))}
          </View>
          <Text style={styles.linkText}>Categories</Text>
          <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
        </Pressable>

        <Pressable style={styles.logoutButton} onPress={onLogout}>
          <Text style={styles.logoutButtonText}>Log out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f5',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  subtitle: {
    color: '#6b7280',
    fontSize: 16,
  },
  section: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  detailLabel: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    textTransform: 'uppercase',
  },
  detailValue: {
    color: '#111827',
    fontSize: 15,
    marginTop: 2,
  },
  linkRow: {
    marginTop: 18,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
  },
  dots: {
    flexDirection: 'row',
    gap: 3,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  linkText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  logoutButton: {
    marginTop: 18,
    backgroundColor: '#f97316',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
});
