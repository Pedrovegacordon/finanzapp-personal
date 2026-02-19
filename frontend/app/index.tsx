import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../src/contexts/AppContext';
import PinInput from '../src/components/PinInput';

export default function PinScreen() {
  const router = useRouter();
  const { isLoading, isAuthenticated, isPinSetup, authenticate, setupPin, t } = useApp();
  
  const [mode, setMode] = useState<'enter' | 'create' | 'confirm'>('enter');
  const [newPin, setNewPin] = useState('');
  const [error, setError] = useState('');
  
  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        router.replace('/(app)/home');
      } else if (!isPinSetup) {
        setMode('create');
      } else {
        setMode('enter');
      }
    }
  }, [isLoading, isAuthenticated, isPinSetup]);
  
  const handlePinEnter = async (pin: string) => {
    const success = await authenticate(pin);
    if (!success) {
      setError(t('wrongPin'));
    }
  };
  
  const handlePinCreate = (pin: string) => {
    setNewPin(pin);
    setMode('confirm');
    setError('');
  };
  
  const handlePinConfirm = async (pin: string) => {
    if (pin === newPin) {
      const success = await setupPin(pin);
      if (!success) {
        setError(t('error'));
        setMode('create');
        setNewPin('');
      }
    } else {
      setError(t('pinMismatch'));
      setMode('create');
      setNewPin('');
    }
  };
  
  const clearError = () => setError('');
  
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#1a5f2a" />
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="lock-closed" size={48} color="#1a5f2a" />
        </View>
        
        <Text style={styles.appName}>FinanzApp</Text>
        
        {mode === 'enter' && (
          <PinInput
            title={t('enterPin')}
            onComplete={handlePinEnter}
            error={error}
            onClear={clearError}
          />
        )}
        
        {mode === 'create' && (
          <PinInput
            title={t('createPin')}
            onComplete={handlePinCreate}
            error={error}
            onClear={clearError}
          />
        )}
        
        {mode === 'confirm' && (
          <>
            <PinInput
              title={t('confirmPin')}
              onComplete={handlePinConfirm}
              error={error}
              onClear={clearError}
            />
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                setMode('create');
                setNewPin('');
                setError('');
              }}
            >
              <Text style={styles.backButtonText}>{t('cancel')}</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#e8f5e9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  appName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1a5f2a',
    marginBottom: 48,
  },
  backButton: {
    marginTop: 24,
    padding: 12,
  },
  backButtonText: {
    color: '#666',
    fontSize: 16,
  },
});
