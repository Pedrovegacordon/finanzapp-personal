import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

const PIN_HASH_KEY = 'finanzapp_pin_hash';
const PIN_SALT_KEY = 'finanzapp_pin_salt';
const PIN_ENABLED_KEY = 'finanzapp_pin_enabled';

/**
 * Generate a random salt for PIN hashing
 */
const generateSalt = async (): Promise<string> => {
  const randomBytes = await Crypto.getRandomBytesAsync(16);
  return Array.from(new Uint8Array(randomBytes))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
};

/**
 * Hash a PIN with salt using SHA-256
 */
const hashPin = async (pin: string, salt: string): Promise<string> => {
  const combined = pin + salt;
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    combined
  );
  return hash;
};

/**
 * Check if PIN is set up
 */
export const isPinEnabled = async (): Promise<boolean> => {
  try {
    const enabled = await SecureStore.getItemAsync(PIN_ENABLED_KEY);
    return enabled === 'true';
  } catch (error) {
    console.error('Error checking PIN status:', error);
    return false;
  }
};

/**
 * Set up a new PIN
 */
export const setPin = async (pin: string): Promise<boolean> => {
  try {
    if (pin.length !== 6 || !/^\d+$/.test(pin)) {
      throw new Error('PIN must be exactly 6 digits');
    }
    
    const salt = await generateSalt();
    const hash = await hashPin(pin, salt);
    
    await SecureStore.setItemAsync(PIN_SALT_KEY, salt);
    await SecureStore.setItemAsync(PIN_HASH_KEY, hash);
    await SecureStore.setItemAsync(PIN_ENABLED_KEY, 'true');
    
    return true;
  } catch (error) {
    console.error('Error setting PIN:', error);
    return false;
  }
};

/**
 * Verify a PIN against stored hash
 */
export const verifyPin = async (pin: string): Promise<boolean> => {
  try {
    const storedHash = await SecureStore.getItemAsync(PIN_HASH_KEY);
    const storedSalt = await SecureStore.getItemAsync(PIN_SALT_KEY);
    
    if (!storedHash || !storedSalt) {
      return false;
    }
    
    const inputHash = await hashPin(pin, storedSalt);
    return inputHash === storedHash;
  } catch (error) {
    console.error('Error verifying PIN:', error);
    return false;
  }
};

/**
 * Reset/delete the PIN
 */
export const resetPin = async (): Promise<boolean> => {
  try {
    await SecureStore.deleteItemAsync(PIN_HASH_KEY);
    await SecureStore.deleteItemAsync(PIN_SALT_KEY);
    await SecureStore.setItemAsync(PIN_ENABLED_KEY, 'false');
    return true;
  } catch (error) {
    console.error('Error resetting PIN:', error);
    return false;
  }
};

/**
 * Change PIN (requires current PIN verification)
 */
export const changePin = async (currentPin: string, newPin: string): Promise<boolean> => {
  try {
    const isValid = await verifyPin(currentPin);
    if (!isValid) {
      return false;
    }
    
    return await setPin(newPin);
  } catch (error) {
    console.error('Error changing PIN:', error);
    return false;
  }
};
