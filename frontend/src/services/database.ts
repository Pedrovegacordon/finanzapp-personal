import { Platform } from 'react-native';
import { FinanceRecord, TotalsSummary, Language } from '../types';
import { v4 as uuidv4 } from 'uuid';

const DB_NAME = 'finanzapp.db';
const DB_VERSION = 1;

// SQLite is only supported on native platforms
let SQLite: any = null;
let db: any = null;

// Only import SQLite on native platforms
if (Platform.OS !== 'web') {
  SQLite = require('expo-sqlite');
}

/**
 * Initialize and get database instance
 */
export const getDatabase = async (): Promise<any> => {
  // On web, return null - SQLite not supported
  if (Platform.OS === 'web' || !SQLite) {
    console.warn('SQLite is not supported on web platform');
    return null;
  }
  
  if (db) return db;
  
  db = await SQLite.openDatabaseAsync(DB_NAME);
  await initializeTables();
  return db;
};

/**
 * Initialize database tables
 */
const initializeTables = async (): Promise<void> => {
  if (!db) return;
  
  // Create records table
  await db.execAsync(`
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
  
  // Create settings table
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  
  // Create index for faster queries
  await db.execAsync(`
    CREATE INDEX IF NOT EXISTS idx_records_date ON records(date);
    CREATE INDEX IF NOT EXISTS idx_records_type ON records(type);
  `);
};

/**
 * Create a new record
 */
export const createRecord = async (record: Omit<FinanceRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<FinanceRecord> => {
  const database = await getDatabase();
  const now = new Date().toISOString();
  const id = uuidv4();
  
  const newRecord: FinanceRecord = {
    ...record,
    id,
    createdAt: now,
    updatedAt: now,
  };
  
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
  
  return newRecord;
};

/**
 * Update an existing record
 */
export const updateRecord = async (id: string, updates: Partial<FinanceRecord>): Promise<void> => {
  const database = await getDatabase();
  const now = new Date().toISOString();
  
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
};

/**
 * Delete a record
 */
export const deleteRecord = async (id: string): Promise<void> => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM records WHERE id = ?', [id]);
};

/**
 * Get a single record by ID
 */
export const getRecordById = async (id: string): Promise<FinanceRecord | null> => {
  const database = await getDatabase();
  const result = await database.getFirstAsync<FinanceRecord>(
    'SELECT * FROM records WHERE id = ?',
    [id]
  );
  return result || null;
};

/**
 * Get all records for a specific year and type
 */
export const getRecordsByYearAndType = async (
  year: number,
  type: 'expense' | 'income'
): Promise<FinanceRecord[]> => {
  const database = await getDatabase();
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;
  
  const results = await database.getAllAsync<FinanceRecord>(
    `SELECT * FROM records 
     WHERE date >= ? AND date <= ? AND type = ?
     ORDER BY date DESC`,
    [startDate, endDate, type]
  );
  
  return results;
};

/**
 * Get all records for a specific year
 */
export const getRecordsByYear = async (year: number): Promise<FinanceRecord[]> => {
  const database = await getDatabase();
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;
  
  const results = await database.getAllAsync<FinanceRecord>(
    `SELECT * FROM records 
     WHERE date >= ? AND date <= ?
     ORDER BY date DESC`,
    [startDate, endDate]
  );
  
  return results;
};

/**
 * Get totals summary for a specific year and type
 */
export const getTotalsByYearAndType = async (
  year: number,
  type: 'expense' | 'income'
): Promise<TotalsSummary> => {
  const database = await getDatabase();
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;
  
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
};

/**
 * Get setting value
 */
export const getSetting = async (key: string): Promise<string | null> => {
  const database = await getDatabase();
  const result = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    [key]
  );
  return result?.value || null;
};

/**
 * Set setting value
 */
export const setSetting = async (key: string, value: string): Promise<void> => {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`,
    [key, value]
  );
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
  const database = await getDatabase();
  const results = await database.getAllAsync<{ year: string }>(
    `SELECT DISTINCT strftime('%Y', date) as year FROM records ORDER BY year DESC`
  );
  return results.map(r => parseInt(r.year, 10));
};
