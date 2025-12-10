export enum Market {
  US = 'US',
  EU = 'EU',
}

export interface ProductDimensions {
  length: number; // cm
  width: number;  // cm
  height: number; // cm
  weight: number; // kg
}

export interface InputState {
  market: Market;
  exchangeRate: number; // USD/CNY or EUR/CNY
  
  // Product
  dimensions: ProductDimensions;
  isApparel: boolean;
  
  // Supply Chain (RMB)
  fobCostRmb: number;
  freightCostRmb: number;
  
  // Market Financials (Target Currency)
  sellingPrice: number;
  dutyRate: number; // % (US Only)
  vatRate: number;  // % (EU Only)
  referralFeeRate: number; // %
  
  // Operations & Risk
  targetTacos: number; // %
  returnRate: number;  // %
  otherLoss: number;   // Fixed amount in Target Currency
}

export interface CostBreakdown {
  productCost: number;
  dutyCost: number;
  freightCost: number;
  fbaFee: number;
  referralFee: number;
  adCost: number;
  returnLoss: number;
  otherLoss: number;
  vatCost: number; // Only for EU internal calc visibility
  totalCost: number;
}

export interface CalculationResult {
  currencySymbol: string;
  netRevenue: number; // Revenue after VAT (for EU) or Gross Sales (for US)
  grossProfit: number; // Net Revenue - COGS - FBA - Referral - Ads - Returns - Other
  margin: number; // %
  roi: number; // %
  breakEvenAcos: number; // %
  breakEvenPrice: number;
  fbaTierName: string;
  breakdown: CostBreakdown;
  riskLevel: 'Safe' | 'Warning' | 'Critical';
}

export interface SensitivityCell {
  price: number;
  tacos: number;
  margin: number;
}