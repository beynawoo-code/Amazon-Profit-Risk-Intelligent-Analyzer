import React from 'react';
import { Calculator, DollarSign, Box, Truck, Percent, AlertTriangle } from 'lucide-react';
import { InputState, Market } from '../types';

interface InputSectionProps {
  inputs: InputState;
  setInputs: React.Dispatch<React.SetStateAction<InputState>>;
}

const InputSection: React.FC<InputSectionProps> = ({ inputs, setInputs }) => {
  
  const handleChange = (field: keyof InputState, value: any) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const handleDimChange = (field: keyof InputState['dimensions'], value: number) => {
    setInputs(prev => ({
      ...prev,
      dimensions: { ...prev.dimensions, [field]: value }
    }));
  };

  const isUS = inputs.market === Market.US;
  const currencyLabel = isUS ? 'USD ($)' : 'EUR (€)';

  return (
    <div className="space-y-6 h-full overflow-y-auto pr-2">
      
      {/* 1. Global Settings */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm">
        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
          <Calculator size={14} /> Market Configuration
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-400 text-xs mb-1">Marketplace</label>
            <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-600">
              <button
                onClick={() => handleChange('market', Market.US)}
                className={`flex-1 text-sm py-1.5 rounded-md transition-colors ${isUS ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-white'}`}
              >
                🇺🇸 US
              </button>
              <button
                onClick={() => handleChange('market', Market.EU)}
                className={`flex-1 text-sm py-1.5 rounded-md transition-colors ${!isUS ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-white'}`}
              >
                🇪🇺 EU
              </button>
            </div>
          </div>
          <div>
            <label className="block text-slate-400 text-xs mb-1">Exchange Rate ({isUS ? '$/¥' : '€/¥'})</label>
            <input
              type="number"
              value={inputs.exchangeRate}
              onChange={(e) => handleChange('exchangeRate', parseFloat(e.target.value))}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-slate-200 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* 2. Product Specs */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm">
        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
          <Box size={14} /> Product Specifications (CM / KG)
        </h3>
        <div className="grid grid-cols-4 gap-2 mb-3">
          {['length', 'width', 'height'].map((dim) => (
            <div key={dim}>
              <label className="block text-slate-500 text-[10px] uppercase mb-1">{dim}</label>
              <input
                type="number"
                value={inputs.dimensions[dim as keyof typeof inputs.dimensions]}
                onChange={(e) => handleDimChange(dim as any, parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-2 py-1.5 text-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
          ))}
          <div>
            <label className="block text-slate-500 text-[10px] uppercase mb-1">Weight</label>
            <input
              type="number"
              value={inputs.dimensions.weight}
              onChange={(e) => handleDimChange('weight', parseFloat(e.target.value))}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-2 py-1.5 text-slate-200 text-sm focus:border-blue-500 outline-none"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isApparel"
            checked={inputs.isApparel}
            onChange={(e) => handleChange('isApparel', e.target.checked)}
            className="w-4 h-4 bg-slate-900 border-slate-600 rounded text-blue-600 focus:ring-offset-slate-800"
          />
          <label htmlFor="isApparel" className="text-sm text-slate-300">Is Apparel / Clothing?</label>
        </div>
      </div>

      {/* 3. Sourcing (RMB) */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-2 opacity-10">
          <span className="text-4xl font-bold">¥</span>
        </div>
        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
          <Truck size={14} /> Sourcing (RMB ¥ Inputs)
        </h3>
        <div className="space-y-3">
          <div>
            <label className="flex justify-between text-slate-400 text-xs mb-1">
              <span>FOB Cost (¥)</span>
              <span className="text-blue-400">≈ {(inputs.fobCostRmb / inputs.exchangeRate).toFixed(2)} {isUS ? '$' : '€'}</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-slate-500">¥</span>
              <input
                type="number"
                value={inputs.fobCostRmb}
                onChange={(e) => handleChange('fobCostRmb', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-7 pr-3 py-2 text-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
          </div>
          <div>
            <label className="flex justify-between text-slate-400 text-xs mb-1">
              <span>Freight Cost / Unit (¥)</span>
              <span className="text-blue-400">≈ {(inputs.freightCostRmb / inputs.exchangeRate).toFixed(2)} {isUS ? '$' : '€'}</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-slate-500">¥</span>
              <input
                type="number"
                value={inputs.freightCostRmb}
                onChange={(e) => handleChange('freightCostRmb', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-7 pr-3 py-2 text-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4. Financials (Target) */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-2 opacity-10">
          <span className="text-4xl font-bold">{isUS ? '$' : '€'}</span>
        </div>
        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
          <DollarSign size={14} /> Sales & Fees ({currencyLabel})
        </h3>
        
        <div className="grid grid-cols-2 gap-4 mb-3">
          <div className="col-span-2">
            <label className="block text-slate-400 text-xs mb-1">Selling Price</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-slate-500">{isUS ? '$' : '€'}</span>
              <input
                type="number"
                value={inputs.sellingPrice}
                onChange={(e) => handleChange('sellingPrice', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-blue-500/50 rounded-lg pl-7 pr-3 py-2 text-white font-semibold text-sm focus:ring-2 focus:ring-blue-500 outline-none shadow-[0_0_10px_rgba(59,130,246,0.2)]"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-slate-400 text-xs mb-1">{isUS ? 'Import Duty (%)' : 'VAT Rate (%)'}</label>
            <div className="relative">
              <input
                type="number"
                value={isUS ? inputs.dutyRate : inputs.vatRate}
                onChange={(e) => handleChange(isUS ? 'dutyRate' : 'vatRate', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-slate-200 text-sm focus:border-blue-500 outline-none"
              />
              <span className="absolute right-3 top-2 text-slate-500">%</span>
            </div>
          </div>

          <div>
            <label className="block text-slate-400 text-xs mb-1">Referral Fee (%)</label>
            <div className="relative">
              <input
                type="number"
                value={inputs.referralFeeRate}
                onChange={(e) => handleChange('referralFeeRate', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-slate-200 text-sm focus:border-blue-500 outline-none"
              />
              <span className="absolute right-3 top-2 text-slate-500">%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Ops & Risk */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm border-l-4 border-l-yellow-500">
        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
          <AlertTriangle size={14} /> Operations & Risk
        </h3>
        <div className="grid grid-cols-3 gap-2">
           <div>
            <label className="block text-slate-400 text-[10px] mb-1">Target TACOS</label>
            <div className="relative">
              <input
                type="number"
                value={inputs.targetTacos}
                onChange={(e) => handleChange('targetTacos', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-2 py-1.5 text-slate-200 text-sm focus:border-blue-500 outline-none"
              />
              <span className="absolute right-2 top-1.5 text-slate-500 text-xs">%</span>
            </div>
          </div>
          <div>
            <label className="block text-slate-400 text-[10px] mb-1">Return Rate</label>
            <div className="relative">
              <input
                type="number"
                value={inputs.returnRate}
                onChange={(e) => handleChange('returnRate', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-2 py-1.5 text-slate-200 text-sm focus:border-blue-500 outline-none"
              />
              <span className="absolute right-2 top-1.5 text-slate-500 text-xs">%</span>
            </div>
          </div>
          <div>
            <label className="block text-slate-400 text-[10px] mb-1">Other Loss ({isUS ? '$' : '€'})</label>
             <input
                type="number"
                value={inputs.otherLoss}
                onChange={(e) => handleChange('otherLoss', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-2 py-1.5 text-slate-200 text-sm focus:border-blue-500 outline-none"
              />
          </div>
        </div>
      </div>

    </div>
  );
};

export default InputSection;
