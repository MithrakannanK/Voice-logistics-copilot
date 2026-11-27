import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

export default function DashboardScreen({ navigation }: any) {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Delivery Command Center</Text>
      <Text style={styles.sub}>Agentic Mobile AI · Rivian EDV-700</Text>

      {/* Main KPI */}
      <View style={styles.card}>
        <Text style={styles.label}>NEXT SCHEDULED STOP</Text>
        <Text style={styles.stopName}>Alice Smith (ORD-001)</Text>
        <Text style={styles.stopAddr}>123 Main St, Springfield</Text>
        <Text style={styles.eta}>ETA: 8 mins</Text>

        <TouchableOpacity 
          style={styles.navBtn}
          onPress={() => navigation.navigate('Navigation')}
        >
          <Text style={styles.navBtnText}>Start Conversational Navigation</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Launch Voice */}
      <TouchableOpacity 
        style={styles.voiceHero}
        onPress={() => navigation.navigate('Copilot')}
      >
        <Text style={styles.voiceHeroText}>🎙️ Open AI Voice Copilot</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B14', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#FFF', marginTop: 40 },
  sub: { fontSize: 13, color: '#94A3B8', marginBottom: 20 },
  card: { backgroundColor: '#131C31', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#1E293B', marginBottom: 16 },
  label: { color: '#00F0FF', fontSize: 11, fontWeight: 'bold', marginBottom: 6 },
  stopName: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  stopAddr: { color: '#94A3B8', fontSize: 14, marginVertical: 4 },
  eta: { color: '#10B981', fontSize: 16, fontWeight: 'bold', marginVertical: 8 },
  navBtn: { backgroundColor: '#0066FF', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  navBtnText: { color: '#FFF', fontWeight: 'bold' },
  voiceHero: { backgroundColor: '#00F0FF', padding: 18, borderRadius: 16, alignItems: 'center' },
  voiceHeroText: { color: '#070B14', fontWeight: 'bold', fontSize: 16 }
});
