import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../src/theme';

export default function IndexScreen() {
  const router = useRouter();
  
  useEffect(() => {
    // Redirect to home after PIN is verified (PinGate handles PIN)
    const timer = setTimeout(() => {
      router.replace('/(app)/home');
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);
  
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.accent.gold} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary.main,
  },
});
