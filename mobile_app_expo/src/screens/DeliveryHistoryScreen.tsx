import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function DeliveryHistoryScreen() {
  const deliveries = [
    { id: 'ORD-001', cust: 'Alice Smith', addr: '123 Main St', status: 'Pending' },
    { id: 'ORD-005', cust: 'Emma Watson', addr: '550 Lakeview Dr', status: 'Delivered' },
    { id: 'ORD-006', cust: 'Liam Gallagher', addr: '210 Market St', status: 'Failed' }
  ];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Delivery History</Text>
      {deliveries.map(d => (
        <View key={d.id} style={styles.card}>
          <Text style={styles.id}>{d.id} · {d.cust}</Text>
          <Text style={styles.addr}>{d.addr}</Text>
          <Text style={[styles.status, d.status === 'Delivered' ? styles.del : styles.pend]}>{d.status}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B14', padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#FFF', marginTop: 40, marginBottom: 16 },
  card: { backgroundColor: '#131C31', padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#1E293B' },
  id: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
  addr: { color: '#94A3B8', fontSize: 13, marginTop: 4 },
  status: { fontWeight: 'bold', marginTop: 6 },
  del: { color: '#10B981' },
  pend: { color: '#F59E0B' }
});
