/**
 * Calculate VAT amount from gross and VAT rate
 * VAT Amount = Gross * (VATRate / (100 + VATRate))
 */
export const calculateVatAmount = (gross: number, vatRate: number): number => {
  if (vatRate <= 0 || gross <= 0) return 0;
  const vatAmount = gross * (vatRate / (100 + vatRate));
  return Math.round(vatAmount * 100) / 100; // Round to 2 decimals
};

/**
 * Calculate net amount from gross and VAT amount
 * Net = Gross - VAT Amount
 */
export const calculateNet = (gross: number, vatAmount: number): number => {
  const net = gross - vatAmount;
  return Math.round(net * 100) / 100; // Round to 2 decimals
};

/**
 * Calculate all VAT values from gross and rate
 */
export const calculateVatValues = (gross: number, vatRate: number): { vatAmount: number; net: number } => {
  const vatAmount = calculateVatAmount(gross, vatRate);
  const net = calculateNet(gross, vatAmount);
  return { vatAmount, net };
};
