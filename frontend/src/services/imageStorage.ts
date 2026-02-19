import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { v4 as uuidv4 } from 'uuid';

const RECEIPTS_DIRECTORY = `${FileSystem.documentDirectory}receipts/`;

/**
 * Ensure receipts directory exists
 */
export const ensureReceiptsDirectory = async (): Promise<void> => {
  const dirInfo = await FileSystem.getInfoAsync(RECEIPTS_DIRECTORY);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(RECEIPTS_DIRECTORY, { intermediates: true });
  }
};

/**
 * Request camera permissions
 */
export const requestCameraPermission = async (): Promise<boolean> => {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  return status === 'granted';
};

/**
 * Request media library permissions
 */
export const requestMediaLibraryPermission = async (): Promise<boolean> => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return status === 'granted';
};

/**
 * Take a photo with the camera
 */
export const takePhoto = async (): Promise<{ uri: string; base64: string } | null> => {
  const hasPermission = await requestCameraPermission();
  if (!hasPermission) {
    return null;
  }
  
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.7,
    base64: true,
  });
  
  if (result.canceled || !result.assets[0]) {
    return null;
  }
  
  const asset = result.assets[0];
  return {
    uri: asset.uri,
    base64: asset.base64 || '',
  };
};

/**
 * Pick an image from the gallery
 */
export const pickImage = async (): Promise<{ uri: string; base64: string } | null> => {
  const hasPermission = await requestMediaLibraryPermission();
  if (!hasPermission) {
    return null;
  }
  
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.7,
    base64: true,
  });
  
  if (result.canceled || !result.assets[0]) {
    return null;
  }
  
  const asset = result.assets[0];
  return {
    uri: asset.uri,
    base64: asset.base64 || '',
  };
};

/**
 * Save image to app's private storage
 */
export const saveReceiptImage = async (sourceUri: string): Promise<string> => {
  await ensureReceiptsDirectory();
  
  const fileName = `receipt_${uuidv4()}.jpg`;
  const destinationUri = `${RECEIPTS_DIRECTORY}${fileName}`;
  
  await FileSystem.copyAsync({
    from: sourceUri,
    to: destinationUri,
  });
  
  return destinationUri;
};

/**
 * Delete a receipt image
 */
export const deleteReceiptImage = async (imagePath: string): Promise<void> => {
  try {
    const fileInfo = await FileSystem.getInfoAsync(imagePath);
    if (fileInfo.exists) {
      await FileSystem.deleteAsync(imagePath);
    }
  } catch (error) {
    console.error('Error deleting receipt image:', error);
  }
};

/**
 * Get image as base64 for display
 */
export const getImageBase64 = async (imagePath: string): Promise<string | null> => {
  try {
    const base64 = await FileSystem.readAsStringAsync(imagePath, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return base64;
  } catch (error) {
    console.error('Error reading image as base64:', error);
    return null;
  }
};
