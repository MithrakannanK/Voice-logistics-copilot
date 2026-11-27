import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function AuthScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Driver Profile</Text>
      <View style={styles.card}>
        <Text style={styles.name}>Alex Mercer</Text>
        <Text style={styles.sub}>DRV-001 · Rivian EDV-700</Text>
        <Text style={styles.rating}>⭐ 4.96 / 5.0 Rating</Text>
        <Text style={styles.token}>JWT Session: Active &amp; Encrypted</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B14', padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#FFF', marginTop: 40, marginBottom: 16 },
  card: { backgroundColor: '#131C31', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#1E293B' },
  name: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  sub: { color: '#00F0FF', marginTop: 4 },
  rating: { color: '#F59E0B', fontWeight: 'bold', marginTop: 10 },
  token: { color: '#10B981', fontSize: 12, marginTop: 10 }
});
