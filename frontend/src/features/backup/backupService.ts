import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BackupData, FinanceRecord, Category } from '../../types';
import { getCategories } from '../categories/categoriesService';

const RECORDS_KEY = '@finanzapp_records';
const CATEGORIES_KEY = '@finanzapp_categories';
const SETTINGS_KEY = '@finanzapp_settings';
const BACKUP_VERSION = '1.0.0';

/**
 * Create a full backup of all app data
 */
export const createBackup = async (): Promise<string> => {
  try {
    // Get all data
    const recordsData = await AsyncStorage.getItem(RECORDS_KEY);
    const categoriesData = await AsyncStorage.getItem(CATEGORIES_KEY);
    const settingsData = await AsyncStorage.getItem(SETTINGS_KEY);
    
    const backupData: BackupData = {
      version: BACKUP_VERSION,
      exportDate: new Date().toISOString(),
      records: recordsData ? JSON.parse(recordsData) : [],
      categories: categoriesData ? JSON.parse(categoriesData) : [],
      settings: settingsData ? JSON.parse(settingsData) : {},
    };
    
    // Create backup file
    const fileName = `FinanzApp_Backup_${new Date().toISOString().split('T')[0]}.json`;
    const filePath = `${FileSystem.cacheDirectory}${fileName}`;
    
    await FileSystem.writeAsStringAsync(
      filePath,
      JSON.stringify(backupData, null, 2),
      { encoding: FileSystem.EncodingType.UTF8 }
    );
    
    return filePath;
  } catch (error) {
    console.error('Error creating backup:', error);
    throw new Error('Failed to create backup');
  }
};

/**
 * Share the backup file
 */
export const shareBackup = async (): Promise<boolean> => {
  try {
    const filePath = await createBackup();
    
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      throw new Error('Sharing not available');
    }
    
    await Sharing.shareAsync(filePath, {
      mimeType: 'application/json',
      dialogTitle: 'Export FinanzApp Backup',
    });
    
    return true;
  } catch (error) {
    console.error('Error sharing backup:', error);
    return false;
  }
};

/**
 * Pick a backup file to restore
 */
export const pickBackupFile = async (): Promise<BackupData | null> => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/json',
      copyToCacheDirectory: true,
    });
    
    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }
    
    const fileUri = result.assets[0].uri;
    const content = await FileSystem.readAsStringAsync(fileUri);
    const backupData: BackupData = JSON.parse(content);
    
    // Validate backup structure
    if (!backupData.version || !backupData.records || !Array.isArray(backupData.records)) {
      throw new Error('Invalid backup file format');
    }
    
    return backupData;
  } catch (error) {
    console.error('Error picking backup file:', error);
    return null;
  }
};

/**
 * Restore from backup (replaces all data)
 */
export const restoreFromBackup = async (backupData: BackupData): Promise<boolean> => {
  try {
    // Create a pre-restore backup first (safety)
    await createBackup();
    
    // Restore records
    if (backupData.records) {
      await AsyncStorage.setItem(RECORDS_KEY, JSON.stringify(backupData.records));
    }
    
    // Restore categories
    if (backupData.categories) {
      await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(backupData.categories));
    }
    
    // Restore settings (except PIN)
    if (backupData.settings) {
      const currentSettings = await AsyncStorage.getItem(SETTINGS_KEY);
      const current = currentSettings ? JSON.parse(currentSettings) : {};
      const restored = { ...backupData.settings };
      // Preserve PIN-related settings
      delete restored.pinHash;
      delete restored.pinSalt;
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...current, ...restored }));
    }
    
    return true;
  } catch (error) {
    console.error('Error restoring backup:', error);
    return false;
  }
};

/**
 * Merge backup with existing data (adds new records, doesn't replace)
 */
export const mergeFromBackup = async (backupData: BackupData): Promise<{ records: number; categories: number }> => {
  try {
    let recordsAdded = 0;
    let categoriesAdded = 0;
    
    // Merge records
    const existingRecordsData = await AsyncStorage.getItem(RECORDS_KEY);
    const existingRecords: FinanceRecord[] = existingRecordsData ? JSON.parse(existingRecordsData) : [];
    const existingRecordIds = new Set(existingRecords.map(r => r.id));
    
    const newRecords = backupData.records.filter(r => !existingRecordIds.has(r.id));
    if (newRecords.length > 0) {
      existingRecords.push(...newRecords);
      await AsyncStorage.setItem(RECORDS_KEY, JSON.stringify(existingRecords));
      recordsAdded = newRecords.length;
    }
    
    // Merge categories
    const existingCategoriesData = await AsyncStorage.getItem(CATEGORIES_KEY);
    const existingCategories: Category[] = existingCategoriesData ? JSON.parse(existingCategoriesData) : [];
    const existingCategoryIds = new Set(existingCategories.map(c => c.id));
    
    const newCategories = (backupData.categories || []).filter(c => !existingCategoryIds.has(c.id));
    if (newCategories.length > 0) {
      existingCategories.push(...newCategories);
      await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(existingCategories));
      categoriesAdded = newCategories.length;
    }
    
    return { records: recordsAdded, categories: categoriesAdded };
  } catch (error) {
    console.error('Error merging backup:', error);
    throw error;
  }
};

/**
 * Get backup file info (for preview before restore)
 */
export const getBackupInfo = (backupData: BackupData): {
  version: string;
  date: string;
  recordCount: number;
  categoryCount: number;
  hasSettings: boolean;
} => {
  return {
    version: backupData.version,
    date: backupData.exportDate,
    recordCount: backupData.records?.length || 0,
    categoryCount: backupData.categories?.length || 0,
    hasSettings: !!backupData.settings && Object.keys(backupData.settings).length > 0,
  };
};
