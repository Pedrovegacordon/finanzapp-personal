import { OCRResult } from '../../types';

/**
 * Parse Swiss receipt text and extract structured data
 * Optimized for Swiss receipts (Migros, Coop, etc.)
 */
export const parseReceiptText = (text: string): OCRResult['extractedData'] => {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const fullText = text.toUpperCase();
  
  const result: OCRResult['extractedData'] = {
    currency: 'CHF', // Default for Swiss receipts
  };
  
  // Extract vendor name (usually first non-empty lines)
  const vendorPatterns = [
    /^(MIGROS|COOP|DENNER|ALDI|LIDL|MANOR|GLOBUS|VOLG)/i,
    /^(RESTAURANT|HOTEL|CAFE|BAR|SHOP)/i,
  ];
  
  for (const line of lines.slice(0, 5)) {
    for (const pattern of vendorPatterns) {
      if (pattern.test(line)) {
        result.vendor = line;
        break;
      }
    }
    if (result.vendor) break;
  }
  
  if (!result.vendor && lines.length > 0) {
    // Use first substantial line as vendor
    const firstLine = lines.find(l => l.length > 3 && !/^\d/.test(l));
    if (firstLine) {
      result.vendor = firstLine.slice(0, 50);
    }
  }
  
  // Extract total amount
  const totalPatterns = [
    /(?:TOTAL|SUMME|BETRAG|GESAMT|MONTANT)[:\s]*(?:CHF)?[\s]*([\d',.]+)/i,
    /(?:CHF|FR\.?)[\s]*([\d',.]+)(?:\s*(?:TOTAL|SUMME))?/i,
    /([\d',.]+)[\s]*(?:CHF|FR\.?)/i,
    /ZAHLEN[:\s]*([\d',.]+)/i,
  ];
  
  for (const pattern of totalPatterns) {
    const match = text.match(pattern);
    if (match) {
      const amountStr = match[1].replace(/[',]/g, '').replace(',', '.');
      const amount = parseFloat(amountStr);
      if (!isNaN(amount) && amount > 0 && amount < 100000) {
        result.amount = Math.round(amount * 100) / 100;
        break;
      }
    }
  }
  
  // If no total found, look for the largest number that looks like a price
  if (!result.amount) {
    const pricePattern = /([\d',.]+)/g;
    const prices: number[] = [];
    let match;
    while ((match = pricePattern.exec(text)) !== null) {
      const amountStr = match[1].replace(/[',]/g, '').replace(',', '.');
      const amount = parseFloat(amountStr);
      if (!isNaN(amount) && amount > 1 && amount < 10000) {
        prices.push(amount);
      }
    }
    if (prices.length > 0) {
      // Assume the largest reasonable price is the total
      result.amount = Math.max(...prices.filter(p => p < 5000));
    }
  }
  
  // Extract date
  const datePatterns = [
    /(\d{2})[.\/\-](\d{2})[.\/\-](\d{4})/, // DD.MM.YYYY
    /(\d{2})[.\/\-](\d{2})[.\/\-](\d{2})/, // DD.MM.YY
    /(\d{4})[.\/\-](\d{2})[.\/\-](\d{2})/, // YYYY-MM-DD
  ];
  
  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      let year, month, day;
      if (match[3].length === 4) {
        // DD.MM.YYYY
        day = match[1];
        month = match[2];
        year = match[3];
      } else if (match[1].length === 4) {
        // YYYY-MM-DD
        year = match[1];
        month = match[2];
        day = match[3];
      } else {
        // DD.MM.YY
        day = match[1];
        month = match[2];
        year = '20' + match[3];
      }
      
      const dateStr = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      const parsedDate = new Date(dateStr);
      if (!isNaN(parsedDate.getTime())) {
        result.date = dateStr;
        break;
      }
    }
  }
  
  // Extract VAT (MwSt/TVA)
  const vatPatterns = [
    /(?:MWST|MWSt|TVA|VAT)[:\s]*(?:([\d.,]+)%)?[:\s]*(?:CHF)?[\s]*([\d',.]+)/i,
    /([\d.,]+)[\s]*%[\s]*(?:MWST|MWSt|TVA)/i,
  ];
  
  for (const pattern of vatPatterns) {
    const match = text.match(pattern);
    if (match) {
      if (match[1]) {
        const rate = parseFloat(match[1].replace(',', '.'));
        if (!isNaN(rate) && rate > 0 && rate < 30) {
          result.vatRate = rate;
        }
      }
      if (match[2]) {
        const amount = parseFloat(match[2].replace(/[',]/g, '').replace(',', '.'));
        if (!isNaN(amount) && amount > 0) {
          result.vatAmount = Math.round(amount * 100) / 100;
        }
      }
      break;
    }
  }
  
  // Swiss standard VAT rates
  if (!result.vatRate && result.amount) {
    // Default to 8.1% (standard Swiss VAT as of 2024)
    result.vatRate = 8.1;
  }
  
  return result;
};

/**
 * Process image for OCR (would connect to OCR service)
 * For production, integrate with Google Cloud Vision, AWS Textract, or ML Kit
 */
export const processReceiptImage = async (imageBase64: string): Promise<OCRResult> => {
  try {
    // In production, this would call an OCR API
    // For now, return a placeholder that indicates OCR is not configured
    
    // Simulated response for demo purposes
    // In real implementation, replace this with actual API call:
    /*
    const response = await fetch('YOUR_OCR_API_ENDPOINT', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageBase64 }),
    });
    const data = await response.json();
    const extractedData = parseReceiptText(data.text);
    */
    
    return {
      success: false,
      error: 'OCR service not configured. Please enter data manually.',
      extractedData: {
        currency: 'CHF',
        date: new Date().toISOString().split('T')[0],
      },
    };
  } catch (error) {
    console.error('OCR processing error:', error);
    return {
      success: false,
      error: 'Failed to process receipt image',
    };
  }
};

/**
 * Validate and clean extracted data
 */
export const validateOCRData = (data: OCRResult['extractedData']): OCRResult['extractedData'] => {
  const cleaned: OCRResult['extractedData'] = {};
  
  if (data?.amount && data.amount > 0 && data.amount < 100000) {
    cleaned.amount = Math.round(data.amount * 100) / 100;
  }
  
  if (data?.date) {
    const date = new Date(data.date);
    if (!isNaN(date.getTime()) && date <= new Date()) {
      cleaned.date = data.date;
    }
  }
  
  if (data?.vendor && data.vendor.length > 0) {
    cleaned.vendor = data.vendor.slice(0, 100).trim();
  }
  
  if (data?.vatRate && data.vatRate > 0 && data.vatRate < 30) {
    cleaned.vatRate = data.vatRate;
  }
  
  if (data?.vatAmount && data.vatAmount > 0) {
    cleaned.vatAmount = Math.round(data.vatAmount * 100) / 100;
  }
  
  cleaned.currency = data?.currency || 'CHF';
  
  return cleaned;
};
