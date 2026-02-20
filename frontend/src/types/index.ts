// ═══════════════════════════════════════════════════════════════════════════
// TYPE DEFINITIONS - FinanzApp Professional Finance Manager
// ═══════════════════════════════════════════════════════════════════════════

// Category for organizing transactions
export interface Category {
  id: string;
  name: string;
  icon: string;      // Ionicons icon name
  color: string;     // Hex color
  type: 'expense' | 'income' | 'both';
  createdAt: string;
}

// Finance record (expense or income)
export interface FinanceRecord {
  id: string;
  date: string;                    // ISO format YYYY-MM-DD
  type: 'expense' | 'income';
  merchant: string;
  gross: number;                   // Gross amount in CHF
  vatRate: number;                 // VAT rate percentage
  vatAmount: number;               // Calculated VAT amount
  net: number;                     // Net amount
  categoryId?: string;             // Category reference
  note?: string;
  receiptImagePath?: string;       // Path to stored image
  receiptImageBase64?: string;     // Base64 for thumbnail
  ocrText?: string;                // OCR extracted text
  ocrExtractedData?: string;       // JSON for OCR fields
  createdAt: string;
  updatedAt: string;
}

// App settings
export interface AppSettings {
  language: 'es' | 'de';
  pinHash?: string;
  pinSalt?: string;
  isPinEnabled: boolean;
  currency: string;                // Default: CHF
  defaultVatRate: number;          // Default VAT rate
}

// Totals summary
export interface TotalsSummary {
  totalGross: number;
  totalVat: number;
  totalNet: number;
  count: number;
}

// Monthly summary for charts
export interface MonthlySummary {
  month: number;                   // 1-12
  year: number;
  income: number;
  expenses: number;
  net: number;
}

// Category summary for charts
export interface CategorySummary {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  total: number;
  count: number;
  percentage: number;
}

// Backup data structure
export interface BackupData {
  version: string;
  exportDate: string;
  records: FinanceRecord[];
  categories: Category[];
  settings: Partial<AppSettings>;
}

// OCR Result from receipt scanning
export interface OCRResult {
  success: boolean;
  rawText?: string;
  extractedData?: {
    amount?: number;
    date?: string;
    vendor?: string;
    vatAmount?: number;
    vatRate?: number;
    currency?: string;
  };
  confidence?: number;
  error?: string;
}

// Language type
export type Language = 'es' | 'de';

// Export format type
export type ExportFormat = 'csv' | 'pdf' | 'json';

// Chart data point
export interface ChartDataPoint {
  value: number;
  label?: string;
  color?: string;
  frontColor?: string;
  gradientColor?: string;
}

// Pie chart data
export interface PieChartData {
  value: number;
  color: string;
  text?: string;
  focused?: boolean;
}
