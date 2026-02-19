import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Animated,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PinInputProps {
  onComplete: (pin: string) => void;
  title: string;
  error?: string;
  onClear?: () => void;
}

const PinInput: React.FC<PinInputProps> = ({ onComplete, title, error, onClear }) => {
  const [pin, setPin] = useState('');
  const inputRef = useRef<TextInput>(null);
  const shakeAnimation = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    // Focus input on mount
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);
  
  useEffect(() => {
    if (error) {
      // Shake animation on error
      Animated.sequence([
        Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnimation, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnimation, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
      setPin('');
    }
  }, [error]);
  
  const handleChange = (text: string) => {
    // Only allow digits
    const cleanedText = text.replace(/[^0-9]/g, '');
    if (cleanedText.length <= 6) {
      setPin(cleanedText);
      onClear?.();
      
      if (cleanedText.length === 6) {
        Keyboard.dismiss();
        onComplete(cleanedText);
      }
    }
  };
  
  const handleDotPress = () => {
    inputRef.current?.focus();
  };
  
  const handleBackspace = () => {
    setPin(prev => prev.slice(0, -1));
  };
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      
      <Animated.View 
        style={[
          styles.dotsContainer,
          { transform: [{ translateX: shakeAnimation }] }
        ]}
      >
        <TouchableOpacity onPress={handleDotPress} activeOpacity={1} style={styles.dotsRow}>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <View
              key={index}
              style={[
                styles.dot,
                pin.length > index && styles.dotFilled,
                error && styles.dotError,
              ]}
            />
          ))}
        </TouchableOpacity>
      </Animated.View>
      
      {error && <Text style={styles.errorText}>{error}</Text>}
      
      <TextInput
        ref={inputRef}
        style={styles.hiddenInput}
        value={pin}
        onChangeText={handleChange}
        keyboardType="number-pad"
        maxLength={6}
        autoFocus
        secureTextEntry
      />
      
      {pin.length > 0 && (
        <TouchableOpacity style={styles.backspaceButton} onPress={handleBackspace}>
          <Ionicons name="backspace-outline" size={28} color="#666" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 40,
    textAlign: 'center',
  },
  dotsContainer: {
    marginBottom: 20,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#1a5f2a',
    backgroundColor: 'transparent',
  },
  dotFilled: {
    backgroundColor: '#1a5f2a',
  },
  dotError: {
    borderColor: '#dc3545',
    backgroundColor: '#dc3545',
  },
  errorText: {
    color: '#dc3545',
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    height: 0,
    width: 0,
  },
  backspaceButton: {
    marginTop: 30,
    padding: 10,
  },
});

export default PinInput;
