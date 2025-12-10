import { InputState, Market, CalculationResult, CostBreakdown, SensitivityCell } from "../types";
import { 
  US_FBA_BASE, US_FBA_LARGE_STD, US_DIM_DIVISOR, 
  EU_FBA_SMALL, EU_FBA_STD_1, EU_FBA_STD_2, EU_FBA_STD_3, EU_DIM_DIVISOR 
} from "../constants";

// Helper: Round to 2 decimals
const round2 = (num: number) => Math.round((num + Number.EPSILON) * 100) / 100;

// 1. FBA Calculator
const calculateFBA = (inputs: InputState): { fee: number; tier: string } => {
  const { dimensions, market, isApparel } = inputs;
  const { length, width, height, weight } = dimensions; // cm, kg

  if (market === Market.US) {
    // Convert to inches and lbs
    const l_in = length / 2.54;
    const w_in = width / 2.54;
    const h_in = height / 2.54;
    const weight_lb = weight * 2.20462;
    
    const volWeight = (l_in * w_in * h_in) / US_DIM_DIVISOR;
    const billingWeight = Math.max(weight_lb, volWeight);
    
    // Simplified Logic
    if (weight_lb <= 1 && l_in <= 15 && w_in <= 12 && h_in <= 0.75) {
      return { fee: US_FBA_BASE + (isApparel ? 0.4 : 0), tier: "Small Standard" };
    } else {
      // Large Standard approximation
      let fee = US_FBA_LARGE_STD;
      if (billingWeight > 1) {
        // Add roughly $0.30 per lb over 1lb (simplified)
        fee += (Math.ceil(billingWeight) - 1) * 0.30;
      }
      if (isApparel) fee += 0.4;
      return { fee: round2(fee), tier: "Large Standard" };
    }
  } else {
    // EU (DE Logic)
    // Dim weight
    const volWeight = (length * width * height) / EU_DIM_DIVISOR;
    // For standard parcel, Amazon often uses actual weight unless dim is huge. 
    // We will use max(actual, dim) for safety.
    const billingWeight = Math.max(weight, volWeight);

    let fee = 0;
    let tier = "Standard Parcel";

    if (billingWeight <= 0.4) fee = EU_FBA_SMALL;
    else if (billingWeight <= 0.9) fee = EU_FBA_STD_1;
    else if (billingWeight <= 1.4) fee = EU_FBA_STD_2;
    else if (billingWeight <= 1.9) fee = EU_FBA_STD_3;
    else {
      fee = 6.00 + (Math.ceil(billingWeight - 1.9)) * 0.5; // Rough overflow
      tier = "Oversize/Heavy";
    }
    
    return { fee: round2(fee), tier };
  }
};

// 2. Main Financial Calculator
export const calculateProfit = (inputs: InputState): CalculationResult => {
  const { 
    market, exchangeRate, fobCostRmb, freightCostRmb, 
    sellingPrice, dutyRate, vatRate, referralFeeRate, 
    targetTacos, returnRate, otherLoss 
  } = inputs;

  const currencySymbol = market === Market.US ? "$" : "€";
  
  // --- A. Supply Chain Conversions ---
  const fobCost = round2(fobCostRmb / exchangeRate);
  const freightCost = round2(freightCostRmb / exchangeRate);

  // --- B. Auto FBA ---
  const fbaData = calculateFBA(inputs);
  const fbaFee = fbaData.fee;

  // --- C. Market Specifics ---
  let netRevenue = 0;
  let dutyCost = 0;
  let vatCost = 0; // Just for tracking, usually VAT is deducted from price to get Net Rev

  // Calculated Costs
  let referralFee = 0;
  let adCost = 0;
  let returnLoss = 0;

  if (market === Market.US) {
    netRevenue = sellingPrice;
    dutyCost = round2(fobCost * (dutyRate / 100));
    referralFee = round2(sellingPrice * (referralFeeRate / 100));
    adCost = round2(sellingPrice * (targetTacos / 100));
    returnLoss = round2(sellingPrice * (returnRate / 100));
  } else {
    // EU Model: VAT separation
    // Gross Price = Net Price * (1 + VAT) => Net = Gross / (1 + VAT)
    netRevenue = round2(sellingPrice / (1 + (vatRate / 100)));
    vatCost = round2(sellingPrice - netRevenue);
    
    dutyCost = 0; // Typically handled in DDP freight for EU or separate import VAT, we assume 0 tariff here for simplicity unless added to freight.

    // EU Referral/Ads/Returns are usually based on GROSS Price
    referralFee = round2(sellingPrice * (referralFeeRate / 100));
    adCost = round2(sellingPrice * (targetTacos / 100));
    returnLoss = round2(sellingPrice * (returnRate / 100));
  }

  // --- D. Totals ---
  // Total Cost excluding VAT (since we started from Net Revenue or handled it)
  // Note: For EU, NetRevenue is used as base. Costs are subtracted.
  const totalCost = round2(
    fobCost + dutyCost + freightCost + fbaFee + referralFee + adCost + returnLoss + otherLoss
  );

  const grossProfit = round2(netRevenue - totalCost);
  
  // Margin = Profit / Gross Revenue (Selling Price)
  // *Standard retail margin definition often uses Selling Price as denominator*
  const margin = sellingPrice > 0 ? round2((grossProfit / sellingPrice) * 100) : 0;
  
  // ROI = Profit / Investment (Product + Freight + Duty)
  const investment = fobCost + freightCost + dutyCost;
  const roi = investment > 0 ? round2((grossProfit / investment) * 100) : 0;

  // Break-even ACOS
  // Profit = 0 => Rev - FixedCosts - (Price*Ref) - (Price*ACOS) - VarCosts = 0
  // ACOS = (Profit_Pre_Ad) / Price
  const profitPreAd = grossProfit + adCost;
  const breakEvenAcos = sellingPrice > 0 ? round2((profitPreAd / sellingPrice) * 100) : 0;

  // Break-even Price (simplified iteration not needed, algebraic solve)
  // Price = (FixedCosts) / (1 - Variable%Rates)
  // Variable Rates based on Price: Ref, Ads, Return. 
  // VAT complicates EU. 
  // Let's approximate BE Price as: Cost / (1 - (Ref% + Return% + Tacos% + (VAT effect)))
  // This is complex, returning 0 for MVP or simple approximation.
  const breakEvenPrice = 0; // Placeholder for advanced version

  // Risk
  let riskLevel: 'Safe' | 'Warning' | 'Critical' = 'Safe';
  if (margin < 15) riskLevel = 'Critical';
  else if (margin < 20 || roi < 30) riskLevel = 'Warning';

  const breakdown: CostBreakdown = {
    productCost: fobCost,
    dutyCost,
    freightCost,
    fbaFee,
    referralFee,
    adCost,
    returnLoss,
    otherLoss,
    vatCost,
    totalCost
  };

  return {
    currencySymbol,
    netRevenue,
    grossProfit,
    margin,
    roi,
    breakEvenAcos,
    breakEvenPrice,
    fbaTierName: fbaData.tier,
    breakdown,
    riskLevel
  };
};

// 3. Sensitivity Matrix Generator
export const generateSensitivity = (baseInputs: InputState): SensitivityCell[] => {
  const matrix: SensitivityCell[] = [];
  const basePrice = baseInputs.sellingPrice;
  const baseTacos = baseInputs.targetTacos;

  // Generate range: Price +/- 10%, 5 steps. TACOS 5% to 25%, 5 steps.
  const priceSteps = [0.8, 0.9, 1.0, 1.1, 1.2]; // multipliers
  const tacosSteps = [5, 10, 15, 20, 25, 30]; // absolute %

  priceSteps.forEach(pMult => {
    tacosSteps.forEach(tVal => {
      const testInputs = {
        ...baseInputs,
        sellingPrice: basePrice * pMult,
        targetTacos: tVal
      };
      const res = calculateProfit(testInputs);
      matrix.push({
        price: testInputs.sellingPrice,
        tacos: tVal,
        margin: res.margin
      });
    });
  });

  return matrix;
};
