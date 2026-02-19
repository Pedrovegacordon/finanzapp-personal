import { Language } from '../types';

/**
 * Format a number as CHF currency with 2 decimals
 */
export const formatCHF = (amount: number): string => {
  return `CHF ${amount.toFixed(2)}`;
};

/**
 * Format a date string (YYYY-MM-DD) for display
 */
export const formatDate = (dateString: string, language: Language): string => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  
  // German format: DD.MM.YYYY, Spanish format: DD/MM/YYYY
  return language === 'de' ? `${day}.${month}.${year}` : `${day}/${month}/${year}`;
};

/**
 * Get ISO date string (YYYY-MM-DD) from Date object
 */
export const toISODateString = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

/**
 * Parse decimal input with proper handling
 */
export const parseDecimal = (input: string): number => {
  // Replace comma with dot for decimal separator
  const normalized = input.replace(',', '.');
  const parsed = parseFloat(normalized);
  return isNaN(parsed) ? 0 : Math.round(parsed * 100) / 100;
};

/**
 * Format percentage
 */
export const formatPercentage = (value: number): string => {
  return `${value.toFixed(1)}%`;
};

/**
 * Get years array for selector (current year + past 10 years)
 */
export const getYearsArray = (): number[] => {
  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  for (let i = currentYear; i >= currentYear - 10; i--) {
    years.push(i);
  }
  return years;
};
