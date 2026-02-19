// Record type for expenses and income
export interface FinanceRecord {
  id: string;
  date: string; // ISO format YYYY-MM-DD
  type: 'expense' | 'income';
  merchant: string;
  gross: number; // Gross amount in CHF
  vatRate: number; // VAT rate percentage (e.g., 7.7, 8.1)
  vatAmount: number; // Calculated VAT amount
  net: number; // Net amount (gross - vatAmount for expenses, gross for income)
  note?: string;
  receiptImagePath?: string; // Path to stored image
  receiptImageBase64?: string; // Base64 for thumbnail display
  ocrText?: string; // For future OCR feature
  ocrExtractedData?: string; // JSON string for future OCR extracted fields
  createdAt: string;
  updatedAt: string;
}

// Settings stored in the app
export interface AppSettings {
  language: 'es' | 'de';
  pinHash?: string;
  pinSalt?: string;
  isPinEnabled: boolean;
}

// Totals summary for display
export interface TotalsSummary {
  totalGross: number;
  totalVat: number;
  totalNet: number;
  count: number;
}

// Language type
export type Language = 'es' | 'de';

// Export format type
export type ExportFormat = 'csv' | 'pdf';
