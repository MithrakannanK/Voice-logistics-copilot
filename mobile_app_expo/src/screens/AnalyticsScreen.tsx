import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function AnalyticsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Performance Analytics</Text>
      <View style={styles.metric}>
        <Text style={styles.num}>96.8%</Text>
        <Text style={styles.lbl}>Delivery Success Rate</Text>
      </View>
      <View style={styles.metric}>
        <Text style={styles.num}>14.2m</Text>
        <Text style={styles.lbl}>Average Drop Time</Text>
      </View>
      <View style={styles.metric}>
        <Text style={styles.num}>94.8 / 100</Text>
        <Text style={styles.lbl}>Route Optimization Efficiency Score</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B14', padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#FFF', marginTop: 40, marginBottom: 20 },
  metric: { backgroundColor: '#131C31', padding: 20, borderRadius: 14, marginBottom: 14, borderWidth: 1, borderColor: '#1E293B' },
  num: { fontSize: 32, fontWeight: 'bold', color: '#00F0FF' },
  lbl: { color: '#94A3B8', marginTop: 4 }
});
