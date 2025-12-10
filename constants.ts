import { InputState, Market } from "./types";

export const DEFAULT_INPUTS: InputState = {
  market: Market.US,
  exchangeRate: 7.30,
  dimensions: {
    length: 30,
    width: 20,
    height: 10,
    weight: 0.5,
  },
  isApparel: false,
  fobCostRmb: 25,
  freightCostRmb: 8,
  sellingPrice: 29.99,
  dutyRate: 15, // US tariff
  vatRate: 19,  // Germany VAT
  referralFeeRate: 15,
  targetTacos: 10,
  returnRate: 5,
  otherLoss: 0.20,
};

// Simplified FBA Fee Tables (Estimations for MVP)
// US: Based on Large Standard < 3lb structure
export const US_FBA_BASE = 3.50; // Small Standard
export const US_FBA_LARGE_STD = 5.50; // Large Standard Base
export const US_DIM_DIVISOR = 139;

// EU: Based on DE FBA
export const EU_FBA_SMALL = 3.25;
export const EU_FBA_STD_1 = 3.75; // < 900g
export const EU_FBA_STD_2 = 4.88; // < 1.4kg
export const EU_FBA_STD_3 = 5.44; // < 1.9kg
export const EU_DIM_DIVISOR = 5000;
