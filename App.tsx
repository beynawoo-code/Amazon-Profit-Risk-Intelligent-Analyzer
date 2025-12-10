import React, { useState, useEffect, useMemo } from 'react';
import { InputState, CalculationResult } from './types';
import { DEFAULT_INPUTS } from './constants';
import { calculateProfit, generateSensitivity } from './services/calculator';
import InputSection from './components/InputSection';
import OutputSection from './components/OutputSection';
import { Activity } from 'lucide-react';

const App: React.FC = () => {
  const [inputs, setInputs] = useState<InputState>(DEFAULT_INPUTS);
  const [result, setResult] = useState<CalculationResult | null>(null);
  
  // Real-time calculation effect
  useEffect(() => {
    const res = calculateProfit(inputs);
    setResult(res);
  }, [inputs]);

  const sensitivityMatrix = useMemo(() => {
    return generateSensitivity(inputs);
  }, [inputs]);

  if (!result) return <div className="text-white p-10">Initializing Financial Engine...</div>;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans selection:bg-blue-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/20">
              <Activity className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">Amazon Profit & Risk Intelligent Analyzer</h1>
              <p className="text-xs text-slate-400">Professional FBA Financial Modeling MVP</p>
            </div>
          </div>
          <div className="hidden md:flex gap-4 text-xs text-slate-500 font-mono">
            <span>Model: {inputs.market}</span>
            <span>Rate: {inputs.exchangeRate}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 lg:p-6 h-[calc(100vh-80px)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
          
          {/* Left Panel: Inputs (4 columns wide on lg) */}
          <div className="lg:col-span-4 h-full overflow-hidden flex flex-col">
            <h2 className="text-sm font-semibold text-slate-300 mb-4 px-1 uppercase tracking-wider">Input Parameters</h2>
            <InputSection inputs={inputs} setInputs={setInputs} />
          </div>

          {/* Right Panel: Output (8 columns wide on lg) */}
          <div className="lg:col-span-8 h-full overflow-hidden flex flex-col">
             <h2 className="text-sm font-semibold text-slate-300 mb-4 px-1 uppercase tracking-wider">Analysis & Visualization</h2>
             <OutputSection result={result} sensitivityMatrix={sensitivityMatrix} />
          </div>

        </div>
      </main>
      
    </div>
  );
};

export default App;
