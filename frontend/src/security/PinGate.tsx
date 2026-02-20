import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Animated,
  Vibration,
  ActivityIndicator,
  Platform,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';

const PIN_STORAGE_KEY = 'FINANZAPP_PIN_6';
const PIN_SALT_KEY = 'FINANZAPP_PIN_SALT';
const PIN_LENGTH = 6;

interface PinGateProps {
  children: React.ReactNode;
}

type Mode = 'loading' | 'enter' | 'create' | 'confirm';

const PinGate: React.FC<PinGateProps> = ({ children }) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [mode, setMode] = useState<Mode>('loading');
  const [pin, setPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  
  const inputRef = useRef<TextInput>(null);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    checkPinExists();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);
  
  useEffect(() => {
    if (mode !== 'loading') {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [mode]);
  
  const generateSalt = async (): Promise<string> => {
    const bytes = await Crypto.getRandomBytesAsync(16);
    return Array.from(new Uint8Array(bytes))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  };
  
  const hashPin = async (pinValue: string, salt: string): Promise<string> => {
    const combined = pinValue + salt;
    return await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      combined
    );
  };
  
  const checkPinExists = async () => {
    try {
      const storedHash = await AsyncStorage.getItem(PIN_STORAGE_KEY);
      if (storedHash) {
        setMode('enter');
      } else {
        setMode('create');
      }
    } catch (error) {
      console.error('Error checking PIN:', error);
      setMode('create');
    }
  };
  
  const triggerShake = () => {
    if (Platform.OS !== 'web') {
      Vibration.vibrate(100);
    }
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 15, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -15, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };
  
  const handlePinChange = async (value: string) => {
    const cleanValue = value.replace(/[^0-9]/g, '').slice(0, PIN_LENGTH);
    setPin(cleanValue);
    setError('');
    
    if (cleanValue.length === PIN_LENGTH) {
      Keyboard.dismiss();
      
      if (mode === 'enter') {
        await verifyPin(cleanValue);
      } else if (mode === 'create') {
        setNewPin(cleanValue);
        setPin('');
        setMode('confirm');
      } else if (mode === 'confirm') {
        await confirmNewPin(cleanValue);
      }
    }
  };
  
  const verifyPin = async (inputPin: string) => {
    try {
      const storedHash = await AsyncStorage.getItem(PIN_STORAGE_KEY);
      const storedSalt = await AsyncStorage.getItem(PIN_SALT_KEY);
      
      if (!storedHash || !storedSalt) {
        setMode('create');
        return;
      }
      
      const inputHash = await hashPin(inputPin, storedSalt);
      
      if (inputHash === storedHash) {
        setIsUnlocked(true);
      } else {
        setAttempts(prev => prev + 1);
        setError(attempts >= 2 ? `Incorrect PIN (${attempts + 1} attempts)` : 'Incorrect PIN');
        setPin('');
        triggerShake();
      }
    } catch (error) {
      console.error('Error verifying PIN:', error);
      setError('Verification failed');
      setPin('');
    }
  };
  
  const confirmNewPin = async (confirmPin: string) => {
    if (confirmPin === newPin) {
      try {
        const salt = await generateSalt();
        const hash = await hashPin(newPin, salt);
        
        await AsyncStorage.setItem(PIN_STORAGE_KEY, hash);
        await AsyncStorage.setItem(PIN_SALT_KEY, salt);
        
        setIsUnlocked(true);
      } catch (error) {
        console.error('Error saving PIN:', error);
        setError('Failed to save PIN');
        setPin('');
        setNewPin('');
        setMode('create');
      }
    } else {
      setError('PINs do not match');
      setPin('');
      setNewPin('');
      setMode('create');
      triggerShake();
    }
  };
  
  const renderDots = () => {
    return (
      <View style={styles.dotsContainer}>
        {Array.from({ length: PIN_LENGTH }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              pin.length > index && styles.dotFilled,
              error && styles.dotError,
            ]}
          />
        ))}
      </View>
    );
  };
  
  const getTitle = () => {
    switch (mode) {
      case 'enter':
        return 'Enter your PIN';
      case 'create':
        return 'Create a 6-digit PIN';
      case 'confirm':
        return 'Confirm your PIN';
      default:
        return '';
    }
  };
  
  const getSubtitle = () => {
    switch (mode) {
      case 'enter':
        return 'Enter your PIN to access FinanzApp';
      case 'create':
        return 'Set up a secure PIN to protect your financial data';
      case 'confirm':
        return 'Re-enter your PIN to confirm';
      default:
        return '';
    }
  };
  
  if (isUnlocked) {
    return <>{children}</>;
  }
  
  if (mode === 'loading') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.accent.gold} />
      </View>
    );
  }
  
  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <View style={styles.content}>
        {/* Logo/Icon */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Ionicons name="shield-checkmark" size={48} color={colors.accent.gold} />
          </View>
        </View>
        
        {/* Brand */}
        <Text style={styles.brand}>FinanzApp</Text>
        <Text style={styles.brandTagline}>Swiss Finance Manager</Text>
        
        {/* Title & Subtitle */}
        <Text style={styles.title}>{getTitle()}</Text>
        <Text style={styles.subtitle}>{getSubtitle()}</Text>
        
        {/* PIN Dots */}
        <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
          <TouchableOpacity activeOpacity={1} onPress={() => inputRef.current?.focus()}>
            {renderDots()}
          </TouchableOpacity>
        </Animated.View>
        
        {/* Error */}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        
        {/* Hidden Input */}
        <TextInput
          ref={inputRef}
          style={styles.hiddenInput}
          value={pin}
          onChangeText={handlePinChange}
          keyboardType="number-pad"
          maxLength={PIN_LENGTH}
          secureTextEntry
          autoFocus
        />
        
        {/* Back button for confirm mode */}
        {mode === 'confirm' && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              setMode('create');
              setPin('');
              setNewPin('');
              setError('');
            }}
          >
            <Text style={styles.backButtonText}>Start over</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {/* Footer */}
      <View style={styles.footer}>
        <Ionicons name="lock-closed" size={14} color={colors.neutral.medium} />
        <Text style={styles.footerText}>Secured with SHA-256 encryption</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary.main,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing['2xl'],
  },
  logoContainer: {
    marginBottom: spacing.xl,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary.light,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.xl,
  },
  brand: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.contrast,
    letterSpacing: typography.letterSpacing.tight,
  },
  brandTagline: {
    fontSize: typography.fontSize.sm,
    color: colors.accent.gold,
    letterSpacing: typography.letterSpacing.wider,
    textTransform: 'uppercase',
    marginBottom: spacing['3xl'],
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary.contrast,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.fontSize.base,
    color: colors.neutral.light,
    textAlign: 'center',
    marginBottom: spacing['2xl'],
    paddingHorizontal: spacing.lg,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.neutral.light,
    backgroundColor: 'transparent',
  },
  dotFilled: {
    backgroundColor: colors.accent.gold,
    borderColor: colors.accent.gold,
  },
  dotError: {
    borderColor: colors.danger.main,
    backgroundColor: pin => pin ? colors.danger.main : 'transparent',
  },
  error: {
    color: colors.danger.light,
    fontSize: typography.fontSize.sm,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    height: 0,
    width: 0,
  },
  backButton: {
    marginTop: spacing.xl,
    padding: spacing.md,
  },
  backButtonText: {
    color: colors.neutral.light,
    fontSize: typography.fontSize.base,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: spacing['3xl'],
    gap: spacing.xs,
  },
  footerText: {
    color: colors.neutral.medium,
    fontSize: typography.fontSize.xs,
  },
});

export default PinGate;
