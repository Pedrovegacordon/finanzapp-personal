import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FinanceRecord, TotalsSummary, Language } from '../types';
import { v4 as uuidv4 } from 'uuid';

const DB_NAME = 'finanzapp.db';
const STORAGE_KEY = '@finanzapp_records';
const SETTINGS_KEY = '@finanzapp_settings';

// For native platforms, use SQLite
let db: any = null;
let isNative = Platform.OS !== 'web';

// ===== Web Storage Implementation (AsyncStorage) =====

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

// ===== SQLite Implementation (Native only) =====

const initSQLite = async () => {
  if (Platform.OS === 'web') return null;
  
  try {
    const SQLite = require('expo-sqlite');
    const database = await SQLite.openDatabaseAsync(DB_NAME);
    
    // Create tables
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS records (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('expense', 'income')),
        merchant TEXT NOT NULL,
        gross REAL NOT NULL,
        vatRate REAL NOT NULL DEFAULT 0,
        vatAmount REAL NOT NULL DEFAULT 0,
        net REAL NOT NULL,
        note TEXT,
        receiptImagePath TEXT,
        receiptImageBase64 TEXT,
        ocrText TEXT,
        ocrExtractedData TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );
    `);
    
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
    
    await database.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_records_date ON records(date);
      CREATE INDEX IF NOT EXISTS idx_records_type ON records(type);
    `);
    
    return database;
  } catch (error) {
    console.error('Error initializing SQLite:', error);
    return null;
  }
};

/**
 * Initialize and get database instance
 */
export const getDatabase = async (): Promise<any> => {
  if (Platform.OS === 'web') {
    return null; // Use AsyncStorage on web
  }
  
  if (db) return db;
  
  db = await initSQLite();
  return db;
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
  
  if (Platform.OS === 'web') {
    const records = await getRecordsFromStorage();
    records.push(newRecord);
    await saveRecordsToStorage(records);
  } else {
    const database = await getDatabase();
    if (database) {
      await database.runAsync(
        `INSERT INTO records (id, date, type, merchant, gross, vatRate, vatAmount, net, note, receiptImagePath, receiptImageBase64, ocrText, ocrExtractedData, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newRecord.id,
          newRecord.date,
          newRecord.type,
          newRecord.merchant,
          newRecord.gross,
          newRecord.vatRate,
          newRecord.vatAmount,
          newRecord.net,
          newRecord.note || null,
          newRecord.receiptImagePath || null,
          newRecord.receiptImageBase64 || null,
          newRecord.ocrText || null,
          newRecord.ocrExtractedData || null,
          newRecord.createdAt,
          newRecord.updatedAt,
        ]
      );
    }
  }
  
  return newRecord;
};

/**
 * Update an existing record
 */
export const updateRecord = async (id: string, updates: Partial<FinanceRecord>): Promise<void> => {
  const now = new Date().toISOString();
  
  if (Platform.OS === 'web') {
    const records = await getRecordsFromStorage();
    const index = records.findIndex(r => r.id === id);
    if (index !== -1) {
      records[index] = { ...records[index], ...updates, updatedAt: now };
      await saveRecordsToStorage(records);
    }
  } else {
    const database = await getDatabase();
    if (database) {
      const fields: string[] = [];
      const values: any[] = [];
      
      Object.entries(updates).forEach(([key, value]) => {
        if (key !== 'id' && key !== 'createdAt') {
          fields.push(`${key} = ?`);
          values.push(value);
        }
      });
      
      fields.push('updatedAt = ?');
      values.push(now);
      values.push(id);
      
      await database.runAsync(
        `UPDATE records SET ${fields.join(', ')} WHERE id = ?`,
        values
      );
    }
  }
};

/**
 * Delete a record
 */
export const deleteRecord = async (id: string): Promise<void> => {
  if (Platform.OS === 'web') {
    const records = await getRecordsFromStorage();
    const filtered = records.filter(r => r.id !== id);
    await saveRecordsToStorage(filtered);
  } else {
    const database = await getDatabase();
    if (database) {
      await database.runAsync('DELETE FROM records WHERE id = ?', [id]);
    }
  }
};

/**
 * Get a single record by ID
 */
export const getRecordById = async (id: string): Promise<FinanceRecord | null> => {
  if (Platform.OS === 'web') {
    const records = await getRecordsFromStorage();
    return records.find(r => r.id === id) || null;
  } else {
    const database = await getDatabase();
    if (database) {
      const result = await database.getFirstAsync<FinanceRecord>(
        'SELECT * FROM records WHERE id = ?',
        [id]
      );
      return result || null;
    }
    return null;
  }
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
  
  if (Platform.OS === 'web') {
    const records = await getRecordsFromStorage();
    return records
      .filter(r => r.date >= startDate && r.date <= endDate && r.type === type)
      .sort((a, b) => b.date.localeCompare(a.date));
  } else {
    const database = await getDatabase();
    if (database) {
      const results = await database.getAllAsync<FinanceRecord>(
        `SELECT * FROM records 
         WHERE date >= ? AND date <= ? AND type = ?
         ORDER BY date DESC`,
        [startDate, endDate, type]
      );
      return results;
    }
    return [];
  }
};

/**
 * Get all records for a specific year
 */
export const getRecordsByYear = async (year: number): Promise<FinanceRecord[]> => {
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;
  
  if (Platform.OS === 'web') {
    const records = await getRecordsFromStorage();
    return records
      .filter(r => r.date >= startDate && r.date <= endDate)
      .sort((a, b) => b.date.localeCompare(a.date));
  } else {
    const database = await getDatabase();
    if (database) {
      const results = await database.getAllAsync<FinanceRecord>(
        `SELECT * FROM records 
         WHERE date >= ? AND date <= ?
         ORDER BY date DESC`,
        [startDate, endDate]
      );
      return results;
    }
    return [];
  }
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
  
  if (Platform.OS === 'web') {
    const records = await getRecordsFromStorage();
    const filtered = records.filter(r => r.date >= startDate && r.date <= endDate && r.type === type);
    
    return {
      totalGross: filtered.reduce((sum, r) => sum + r.gross, 0),
      totalVat: filtered.reduce((sum, r) => sum + r.vatAmount, 0),
      totalNet: filtered.reduce((sum, r) => sum + r.net, 0),
      count: filtered.length,
    };
  } else {
    const database = await getDatabase();
    if (database) {
      const result = await database.getFirstAsync<{
        totalGross: number | null;
        totalVat: number | null;
        totalNet: number | null;
        count: number;
      }>(
        `SELECT 
           COALESCE(SUM(gross), 0) as totalGross,
           COALESCE(SUM(vatAmount), 0) as totalVat,
           COALESCE(SUM(net), 0) as totalNet,
           COUNT(*) as count
         FROM records 
         WHERE date >= ? AND date <= ? AND type = ?`,
        [startDate, endDate, type]
      );
      
      return {
        totalGross: result?.totalGross || 0,
        totalVat: result?.totalVat || 0,
        totalNet: result?.totalNet || 0,
        count: result?.count || 0,
      };
    }
    return { totalGross: 0, totalVat: 0, totalNet: 0, count: 0 };
  }
};

/**
 * Get setting value
 */
export const getSetting = async (key: string): Promise<string | null> => {
  if (Platform.OS === 'web') {
    const settings = await getSettingsFromStorage();
    return settings[key] || null;
  } else {
    const database = await getDatabase();
    if (database) {
      const result = await database.getFirstAsync<{ value: string }>(
        'SELECT value FROM settings WHERE key = ?',
        [key]
      );
      return result?.value || null;
    }
    return null;
  }
};

/**
 * Set setting value
 */
export const setSetting = async (key: string, value: string): Promise<void> => {
  if (Platform.OS === 'web') {
    const settings = await getSettingsFromStorage();
    settings[key] = value;
    await saveSettingsToStorage(settings);
  } else {
    const database = await getDatabase();
    if (database) {
      await database.runAsync(
        `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`,
        [key, value]
      );
    }
  }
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
  if (Platform.OS === 'web') {
    const records = await getRecordsFromStorage();
    const years = new Set(records.map(r => new Date(r.date).getFullYear()));
    return Array.from(years).sort((a, b) => b - a);
  } else {
    const database = await getDatabase();
    if (database) {
      const results = await database.getAllAsync<{ year: string }>(
        `SELECT DISTINCT strftime('%Y', date) as year FROM records ORDER BY year DESC`
      );
      return results.map(r => parseInt(r.year, 10));
    }
    return [];
  }
};
