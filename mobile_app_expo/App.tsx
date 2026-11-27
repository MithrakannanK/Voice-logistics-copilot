import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';

import DashboardScreen from './src/screens/DashboardScreen';
import VoiceCopilotScreen from './src/screens/VoiceCopilotScreen';
import NavigationScreen from './src/screens/NavigationScreen';
import ParcelScannerScreen from './src/screens/ParcelScannerScreen';
import DeliveryHistoryScreen from './src/screens/DeliveryHistoryScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';
import AuthScreen from './src/screens/AuthScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#0E1526',
            borderTopColor: 'rgba(56, 189, 248, 0.12)',
            height: 60,
            paddingBottom: 8
          },
          tabBarActiveTintColor: '#00F0FF',
          tabBarInactiveTintColor: '#64748B'
        }}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Copilot" component={VoiceCopilotScreen} options={{ tabBarLabel: '🎙️ Copilot' }} />
        <Tab.Screen name="Navigation" component={NavigationScreen} />
        <Tab.Screen name="Scanner" component={ParcelScannerScreen} />
        <Tab.Screen name="History" component={DeliveryHistoryScreen} />
        <Tab.Screen name="Analytics" component={AnalyticsScreen} />
        <Tab.Screen name="Profile" component={AuthScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
