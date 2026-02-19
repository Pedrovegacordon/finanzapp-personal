import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FinanceRecord, TotalsSummary, Language } from '../types';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = '@finanzapp_records';
const SETTINGS_KEY = '@finanzapp_settings';

// ===== AsyncStorage Implementation (Works on all platforms) =====

const getRecordsFromStorage = async (): Promise<FinanceRecord[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading from storage:', error);
    return [];
  }
};

const saveRecordsToStorage = async (records: FinanceRecord[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (error) {
    console.error('Error saving to storage:', error);
  }
};

const getSettingsFromStorage = async (): Promise<Record<string, string>> => {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error reading settings:', error);
    return {};
  }
};

const saveSettingsToStorage = async (settings: Record<string, string>): Promise<void> => {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
};

/**
 * Initialize database (no-op for AsyncStorage)
 */
export const getDatabase = async (): Promise<any> => {
  return null; // Using AsyncStorage
};

/**
 * Create a new record
 */
export const createRecord = async (record: Omit<FinanceRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<FinanceRecord> => {
  const now = new Date().toISOString();
  const id = uuidv4();
  
  const newRecord: FinanceRecord = {
    ...record,
    id,
    createdAt: now,
    updatedAt: now,
  };
  
  const records = await getRecordsFromStorage();
  records.push(newRecord);
  await saveRecordsToStorage(records);
  
  return newRecord;
};

/**
 * Update an existing record
 */
export const updateRecord = async (id: string, updates: Partial<FinanceRecord>): Promise<void> => {
  const now = new Date().toISOString();
  
  const records = await getRecordsFromStorage();
  const index = records.findIndex(r => r.id === id);
  if (index !== -1) {
    records[index] = { ...records[index], ...updates, updatedAt: now };
    await saveRecordsToStorage(records);
  }
};

/**
 * Delete a record
 */
export const deleteRecord = async (id: string): Promise<void> => {
  const records = await getRecordsFromStorage();
  const filtered = records.filter(r => r.id !== id);
  await saveRecordsToStorage(filtered);
};

/**
 * Get a single record by ID
 */
export const getRecordById = async (id: string): Promise<FinanceRecord | null> => {
  const records = await getRecordsFromStorage();
  return records.find(r => r.id === id) || null;
};

/**
 * Get all records for a specific year and type
 */
export const getRecordsByYearAndType = async (
  year: number,
  type: 'expense' | 'income'
): Promise<FinanceRecord[]> => {
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;
  
  const records = await getRecordsFromStorage();
  return records
    .filter(r => r.date >= startDate && r.date <= endDate && r.type === type)
    .sort((a, b) => b.date.localeCompare(a.date));
};

/**
 * Get all records for a specific year
 */
export const getRecordsByYear = async (year: number): Promise<FinanceRecord[]> => {
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;
  
  const records = await getRecordsFromStorage();
  return records
    .filter(r => r.date >= startDate && r.date <= endDate)
    .sort((a, b) => b.date.localeCompare(a.date));
};

/**
 * Get totals summary for a specific year and type
 */
export const getTotalsByYearAndType = async (
  year: number,
  type: 'expense' | 'income'
): Promise<TotalsSummary> => {
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;
  
  const records = await getRecordsFromStorage();
  const filtered = records.filter(r => r.date >= startDate && r.date <= endDate && r.type === type);
  
  return {
    totalGross: filtered.reduce((sum, r) => sum + r.gross, 0),
    totalVat: filtered.reduce((sum, r) => sum + r.vatAmount, 0),
    totalNet: filtered.reduce((sum, r) => sum + r.net, 0),
    count: filtered.length,
  };
};

/**
 * Get setting value
 */
export const getSetting = async (key: string): Promise<string | null> => {
  const settings = await getSettingsFromStorage();
  return settings[key] || null;
};

/**
 * Set setting value
 */
export const setSetting = async (key: string, value: string): Promise<void> => {
  const settings = await getSettingsFromStorage();
  settings[key] = value;
  await saveSettingsToStorage(settings);
};

/**
 * Get saved language preference
 */
export const getLanguage = async (): Promise<Language> => {
  const lang = await getSetting('language');
  return (lang === 'de' || lang === 'es') ? lang : 'es'; // Default to Spanish
};

/**
 * Set language preference
 */
export const setLanguage = async (language: Language): Promise<void> => {
  await setSetting('language', language);
};

/**
 * Get all years that have records
 */
export const getYearsWithRecords = async (): Promise<number[]> => {
  const records = await getRecordsFromStorage();
  const years = new Set(records.map(r => new Date(r.date).getFullYear()));
  return Array.from(years).sort((a, b) => b - a);
};
