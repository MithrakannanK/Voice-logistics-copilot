import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function NavigationScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Conversational Navigation</Text>
      <View style={styles.mapBox}>
        <Text style={styles.mapText}>🗺️ Interactive Route Map</Text>
        <Text style={styles.mapSub}>Turn right in 300m onto Grand Ave</Text>
      </View>
      <View style={styles.infoBox}>
        <Text style={styles.dest}>Destination: 123 Main St</Text>
        <Text style={styles.traffic}>Traffic: Moderate · Saved 7 mins via auto-reroute</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B14', padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#FFF', marginTop: 40, marginBottom: 16 },
  mapBox: { flex: 1, backgroundColor: '#0E1526', borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#00F0FF' },
  mapText: { color: '#00F0FF', fontSize: 20, fontWeight: 'bold' },
  mapSub: { color: '#FFF', marginTop: 8 },
  infoBox: { padding: 16, backgroundColor: '#131C31', borderRadius: 12, marginTop: 16 },
  dest: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  traffic: { color: '#10B981', fontSize: 13, marginTop: 4 }
});
