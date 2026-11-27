import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { apiService } from '../services/api';

export default function ParcelScannerScreen() {
  const [barcode, setBarcode] = useState('PKG-88219');
  const [result, setResult] = useState<any>(null);

  const handleVerify = async () => {
    const res = await apiService.verifyBarcode(barcode);
    setResult(res);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Parcel Scanner</Text>
      <View style={styles.viewfinder}>
        <Text style={styles.finderText}>📷 Optical QR / Barcode Reader</Text>
      </View>

      <TextInput 
        style={styles.input}
        value={barcode}
        onChangeText={setBarcode}
        placeholder="Enter barcode..."
        placeholderTextColor="#64748B"
      />

      <TouchableOpacity style={styles.btn} onPress={handleVerify}>
        <Text style={styles.btnText}>Verify Package Match</Text>
      </TouchableOpacity>

      {result && (
        <View style={styles.resCard}>
          <Text style={styles.resTitle}>{result.verified ? '✓ MATCH VERIFIED' : '✗ NOT FOUND'}</Text>
          <Text style={styles.resMsg}>{result.message}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B14', padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#FFF', marginTop: 40, marginBottom: 16 },
  viewfinder: { height: 260, backgroundColor: '#0E1526', borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#00F0FF', borderStyle: 'dashed' },
  finderText: { color: '#00F0FF', fontWeight: 'bold' },
  input: { backgroundColor: '#131C31', color: '#FFF', padding: 14, borderRadius: 12, marginVertical: 14, borderWidth: 1, borderColor: '#1E293B' },
  btn: { backgroundColor: '#0066FF', padding: 16, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: 'bold' },
  resCard: { marginTop: 16, padding: 16, backgroundColor: '#131C31', borderRadius: 12, borderWidth: 1, borderColor: '#10B981' },
  resTitle: { color: '#10B981', fontWeight: 'bold', fontSize: 16 },
  resMsg: { color: '#94A3B8', marginTop: 4 }
});
