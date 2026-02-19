import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import { FinanceRecord, TotalsSummary, Language } from '../types';
import { formatCHF, formatDate } from '../utils/formatting';
import { getTranslation } from '../i18n';

/**
 * Export records to CSV format
 */
export const exportToCSV = async (
  records: FinanceRecord[],
  year: number,
  language: Language
): Promise<string> => {
  const t = (key: string) => getTranslation(language, key);
  
  // CSV header
  const headers = [
    'Date',
    'Type',
    'Merchant',
    'Gross (CHF)',
    'VAT Rate (%)',
    'VAT Amount (CHF)',
    'Net (CHF)',
    'Note',
    'Receipt Image Path',
    'OCR Text',
  ].join(',');
  
  // CSV rows
  const rows = records.map(record => {
    const type = record.type === 'expense' ? t('expense') : t('incomeType');
    return [
      record.date,
      `"${type}"`,
      `"${record.merchant.replace(/"/g, '""')}"`,
      record.gross.toFixed(2),
      record.vatRate.toFixed(1),
      record.vatAmount.toFixed(2),
      record.net.toFixed(2),
      `"${(record.note || '').replace(/"/g, '""')}"`,
      `"${record.receiptImagePath || ''}"`,
      `"${(record.ocrText || '').replace(/"/g, '""')}"`,
    ].join(',');
  });
  
  const csvContent = [headers, ...rows].join('\n');
  
  // Add BOM for Excel compatibility
  const bom = '\uFEFF';
  const csvWithBom = bom + csvContent;
  
  // Save to file
  const fileName = `FinanzApp_${year}_${language}.csv`;
  const filePath = `${FileSystem.cacheDirectory}${fileName}`;
  
  await FileSystem.writeAsStringAsync(filePath, csvWithBom, {
    encoding: FileSystem.EncodingType.UTF8,
  });
  
  return filePath;
};

/**
 * Generate HTML for PDF export
 */
const generatePdfHtml = (
  records: FinanceRecord[],
  expenseTotals: TotalsSummary,
  incomeTotals: TotalsSummary,
  year: number,
  language: Language
): string => {
  const t = (key: string) => getTranslation(language, key);
  
  const expenseRecords = records.filter(r => r.type === 'expense');
  const incomeRecords = records.filter(r => r.type === 'income');
  
  const formatRecordRows = (recs: FinanceRecord[]) => 
    recs.map(r => `
      <tr>
        <td>${formatDate(r.date, language)}</td>
        <td>${r.merchant}</td>
        <td class="number">${formatCHF(r.gross)}</td>
        <td class="number">${r.vatRate.toFixed(1)}%</td>
        <td class="number">${formatCHF(r.vatAmount)}</td>
        <td class="number">${formatCHF(r.net)}</td>
        <td>${r.note || ''}</td>
      </tr>
    `).join('');
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          font-size: 12px;
        }
        h1 {
          color: #1a5f2a;
          text-align: center;
        }
        h2 {
          color: #333;
          border-bottom: 2px solid #1a5f2a;
          padding-bottom: 5px;
          margin-top: 30px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
        }
        th, td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: left;
        }
        th {
          background-color: #1a5f2a;
          color: white;
        }
        tr:nth-child(even) {
          background-color: #f9f9f9;
        }
        .number {
          text-align: right;
        }
        .totals-box {
          background-color: #e8f5e9;
          padding: 15px;
          border-radius: 8px;
          margin: 10px 0;
        }
        .totals-grid {
          display: flex;
          justify-content: space-between;
        }
        .total-item {
          text-align: center;
        }
        .total-label {
          font-weight: bold;
          color: #666;
        }
        .total-value {
          font-size: 16px;
          color: #1a5f2a;
          font-weight: bold;
        }
        .footer {
          margin-top: 30px;
          text-align: center;
          color: #666;
          font-size: 10px;
        }
      </style>
    </head>
    <body>
      <h1>FinanzApp - ${t('year')} ${year}</h1>
      
      <h2>${t('expenses')}</h2>
      <div class="totals-box">
        <div class="totals-grid">
          <div class="total-item">
            <div class="total-label">${t('totalGross')}</div>
            <div class="total-value">${formatCHF(expenseTotals.totalGross)}</div>
          </div>
          <div class="total-item">
            <div class="total-label">${t('totalVat')}</div>
            <div class="total-value">${formatCHF(expenseTotals.totalVat)}</div>
          </div>
          <div class="total-item">
            <div class="total-label">${t('totalNet')}</div>
            <div class="total-value">${formatCHF(expenseTotals.totalNet)}</div>
          </div>
          <div class="total-item">
            <div class="total-label">${t('records')}</div>
            <div class="total-value">${expenseTotals.count}</div>
          </div>
        </div>
      </div>
      ${expenseRecords.length > 0 ? `
        <table>
          <thead>
            <tr>
              <th>${t('date')}</th>
              <th>${t('merchant')}</th>
              <th>${t('gross')}</th>
              <th>${t('vatRate')}</th>
              <th>${t('vatAmount')}</th>
              <th>${t('net')}</th>
              <th>${t('note')}</th>
            </tr>
          </thead>
          <tbody>
            ${formatRecordRows(expenseRecords)}
          </tbody>
        </table>
      ` : `<p>${t('noRecords')}</p>`}
      
      <h2>${t('income')}</h2>
      <div class="totals-box">
        <div class="totals-grid">
          <div class="total-item">
            <div class="total-label">${t('totalGross')}</div>
            <div class="total-value">${formatCHF(incomeTotals.totalGross)}</div>
          </div>
          <div class="total-item">
            <div class="total-label">${t('totalVat')}</div>
            <div class="total-value">${formatCHF(incomeTotals.totalVat)}</div>
          </div>
          <div class="total-item">
            <div class="total-label">${t('totalNet')}</div>
            <div class="total-value">${formatCHF(incomeTotals.totalNet)}</div>
          </div>
          <div class="total-item">
            <div class="total-label">${t('records')}</div>
            <div class="total-value">${incomeTotals.count}</div>
          </div>
        </div>
      </div>
      ${incomeRecords.length > 0 ? `
        <table>
          <thead>
            <tr>
              <th>${t('date')}</th>
              <th>${t('merchant')}</th>
              <th>${t('gross')}</th>
              <th>${t('vatRate')}</th>
              <th>${t('vatAmount')}</th>
              <th>${t('net')}</th>
              <th>${t('note')}</th>
            </tr>
          </thead>
          <tbody>
            ${formatRecordRows(incomeRecords)}
          </tbody>
        </table>
      ` : `<p>${t('noRecords')}</p>`}
      
      <div class="footer">
        <p>Generated by FinanzApp - ${new Date().toLocaleDateString()}</p>
      </div>
    </body>
    </html>
  `;
};

/**
 * Export records to PDF format
 */
export const exportToPDF = async (
  records: FinanceRecord[],
  expenseTotals: TotalsSummary,
  incomeTotals: TotalsSummary,
  year: number,
  language: Language
): Promise<string> => {
  const html = generatePdfHtml(records, expenseTotals, incomeTotals, year, language);
  
  const { uri } = await Print.printToFileAsync({
    html,
    base64: false,
  });
  
  // Move to cache with proper filename
  const fileName = `FinanzApp_${year}_${language}.pdf`;
  const newPath = `${FileSystem.cacheDirectory}${fileName}`;
  
  await FileSystem.moveAsync({
    from: uri,
    to: newPath,
  });
  
  return newPath;
};

/**
 * Share a file using the system share sheet
 */
export const shareFile = async (filePath: string): Promise<boolean> => {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      console.error('Sharing is not available on this device');
      return false;
    }
    
    await Sharing.shareAsync(filePath, {
      mimeType: filePath.endsWith('.pdf') ? 'application/pdf' : 'text/csv',
      dialogTitle: 'Export FinanzApp Data',
    });
    
    return true;
  } catch (error) {
    console.error('Error sharing file:', error);
    return false;
  }
};
