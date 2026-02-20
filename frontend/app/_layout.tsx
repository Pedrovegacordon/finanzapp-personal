import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../src/contexts/AppContext';
import PinGate from '../src/security/PinGate';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PinGate>
        <AppProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: '#FAFBFC' },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="(app)" />
          </Stack>
        </AppProvider>
      </PinGate>
    </SafeAreaProvider>
  );
}
