import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import * as Speech from 'expo-speech';
import { apiService } from '../services/api';

export default function VoiceCopilotScreen({ navigation }: any) {
  const [messages, setMessages] = useState([
    { id: '1', sender: 'assistant', text: 'Hey driver! Voice Copilot is ready. Tap and speak.' }
  ]);
  const [isListening, setIsListening] = useState(false);
  const [speed, setSpeed] = useState(0);

  const speak = (text: string) => {
    Speech.speak(text, { language: 'en-US', rate: 1.0 });
  };

  const handleCommand = async (cmd: string) => {
    setMessages(prev => [...prev, { id: String(Date.now()), sender: 'user', text: cmd }]);
    try {
      const resp = await apiService.sendVoiceCommand(cmd, speed);
      setMessages(prev => [...prev, { id: String(Date.now() + 1), sender: 'assistant', text: resp.reply_text }]);
      speak(resp.reply_text);

      if (resp.action_type === 'START_NAV') {
        navigation.navigate('Navigation');
      } else if (resp.action_type === 'SCAN_READY') {
        navigation.navigate('Scanner');
      }
    } catch {
      speak('Could not reach backend');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Voice Copilot</Text>
      <Text style={styles.subtitle}>Autonomous Hands-Free Driving Assistant</Text>

      {/* Safety alert */}
      {speed > 20 && (
        <View style={styles.safetyBox}>
          <Text style={styles.safetyText}>⚠️ Safety Lockout Active (&gt;20 km/h) - Hands-free Voice Only</Text>
        </View>
      )}

      {/* Chat Transcript */}
      <ScrollView style={styles.chatScroll}>
        {messages.map(m => (
          <View key={m.id} style={[styles.bubble, m.sender === 'user' ? styles.userBubble : styles.aiBubble]}>
            <Text style={styles.bubbleText}>{m.text}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Voice Trigger Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.micButton} 
          onPress={() => handleCommand("Next delivery please")}
        >
          <Text style={styles.micText}>🎙️ Tap to Speak (Demo: Next Delivery)</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryButton} 
          onPress={() => handleCommand("Call the customer")}
        >
          <Text style={styles.secText}>📞 Demo: Call Customer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B14', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginTop: 30 },
  subtitle: { fontSize: 13, color: '#94A3B8', marginBottom: 16 },
  safetyBox: { backgroundColor: 'rgba(239,68,68,0.2)', padding: 12, borderRadius: 8, marginBottom: 12 },
  safetyText: { color: '#EF4444', fontWeight: 'bold', fontSize: 12 },
  chatScroll: { flex: 1, marginVertical: 10 },
  bubble: { padding: 14, borderRadius: 16, marginVertical: 6, maxWidth: '85%' },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#0066FF' },
  aiBubble: { alignSelf: 'flex-start', backgroundColor: '#131C31', borderWidth: 1, borderColor: '#1E293B' },
  bubbleText: { color: '#FFFFFF', fontSize: 14 },
  footer: { marginTop: 10 },
  micButton: { backgroundColor: '#00F0FF', padding: 18, borderRadius: 30, alignItems: 'center', marginBottom: 8 },
  micText: { color: '#070B14', fontWeight: 'bold', fontSize: 15 },
  secondaryButton: { backgroundColor: '#131C31', padding: 14, borderRadius: 30, alignItems: 'center' },
  secText: { color: '#00F0FF', fontWeight: '600', fontSize: 13 }
});
