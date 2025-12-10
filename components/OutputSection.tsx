import React, { useMemo } from 'react';
import { CalculationResult, SensitivityCell } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as ReTooltip, Legend } from 'recharts';
import { TrendingUp, AlertOctagon, CheckCircle, AlertCircle } from 'lucide-react';

interface OutputSectionProps {
  result: CalculationResult;
  sensitivityMatrix: SensitivityCell[];
}

const COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#10b981', '#64748b'];

const OutputSection: React.FC<OutputSectionProps> = ({ result, sensitivityMatrix }) => {
  
  const pieData = useMemo(() => {
    const { productCost, dutyCost, freightCost, fbaFee, referralFee, adCost, returnLoss, otherLoss } = result.breakdown;
    return [
      { name: 'Product', value: productCost },
      { name: 'Logistics', value: parseFloat((freightCost + dutyCost).toFixed(2)) },
      { name: 'Platform Fees', value: parseFloat((fbaFee + referralFee).toFixed(2)) },
      { name: 'Marketing', value: adCost },
      { name: 'Losses', value: parseFloat((returnLoss + otherLoss).toFixed(2)) },
    ];
  }, [result]);

  const riskColor = 
    result.riskLevel === 'Critical' ? 'text-red-500' : 
    result.riskLevel === 'Warning' ? 'text-yellow-500' : 'text-green-500';

  const riskIcon = 
    result.riskLevel === 'Critical' ? <AlertOctagon size={24} /> : 
    result.riskLevel === 'Warning' ? <AlertCircle size={24} /> : <CheckCircle size={24} />;

  // Group sensitivity matrix by Tacos for row rendering
  const matrixRows = useMemo(() => {
    const rows: { [key: number]: SensitivityCell[] } = {};
    sensitivityMatrix.forEach(cell => {
      if (!rows[cell.tacos]) rows[cell.tacos] = [];
      rows[cell.tacos].push(cell);
    });
    return Object.entries(rows).sort((a,b) => parseFloat(a[0]) - parseFloat(b[0]));
  }, [sensitivityMatrix]);

  const getCellColor = (margin: number) => {
    if (margin < 0) return 'bg-red-900/50 text-red-200';
    if (margin < 15) return 'bg-orange-900/50 text-orange-200';
    if (margin < 25) return 'bg-yellow-900/40 text-yellow-200';
    return 'bg-green-900/40 text-green-200';
  };

  return (
    <div className="h-full flex flex-col space-y-4 overflow-y-auto">
      
      {/* 1. KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-400 text-xs uppercase font-bold">Net Profit</p>
          <p className={`text-2xl font-bold ${result.grossProfit < 0 ? 'text-red-400' : 'text-white'}`}>
            {result.currencySymbol}{result.grossProfit.toFixed(2)}
          </p>
          <p className="text-slate-500 text-[10px]">per unit</p>
        </div>
        
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-400 text-xs uppercase font-bold">Margin</p>
          <p className={`text-2xl font-bold ${result.margin < 15 ? 'text-red-400' : 'text-emerald-400'}`}>
            {result.margin}%
          </p>
          <p className="text-slate-500 text-[10px]">Target: &gt;20%</p>
        </div>

        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-400 text-xs uppercase font-bold">ROI</p>
          <p className={`text-2xl font-bold ${result.roi < 30 ? 'text-yellow-400' : 'text-blue-400'}`}>
            {result.roi}%
          </p>
          <p className="text-slate-500 text-[10px]">Return on Invest.</p>
        </div>

        <div className={`bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col justify-between ${result.riskLevel === 'Critical' ? 'border-red-500/50' : ''}`}>
           <div>
             <p className="text-slate-400 text-xs uppercase font-bold">Risk Level</p>
             <div className={`flex items-center gap-2 font-bold text-lg mt-1 ${riskColor}`}>
               {riskIcon} {result.riskLevel}
             </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-[300px]">
        {/* 2. Breakdown Chart */}
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-slate-200 font-bold text-sm">Cost Structure Analysis</h3>
            <span className="text-xs text-slate-500 bg-slate-900 px-2 py-1 rounded">FBA Tier: {result.fbaTierName}</span>
          </div>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0)" />
                  ))}
                </Pie>
                <ReTooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                  itemStyle={{ color: '#f1f5f9' }}
                  formatter={(value: number) => [`${result.currencySymbol}${value}`, 'Cost']}
                />
                <Legend 
                   verticalAlign="bottom" 
                   height={36} 
                   iconSize={10}
                   formatter={(value) => <span className="text-xs text-slate-400 ml-1">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4 text-xs text-slate-400 border-t border-slate-700 pt-3">
             <div className="flex justify-between"><span>Break-even ACOS:</span> <span className="text-white">{result.breakEvenAcos}%</span></div>
             <div className="flex justify-between"><span>FBA Fee:</span> <span className="text-white">{result.currencySymbol}{result.breakdown.fbaFee}</span></div>
          </div>
        </div>

        {/* 3. Sensitivity Matrix */}
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-blue-400"/>
            <h3 className="text-slate-200 font-bold text-sm">Sensitivity Analysis (Margin %)</h3>
          </div>
          
          <div className="flex-1 overflow-auto">
             <div className="min-w-[300px] text-xs">
                {/* Header Row (Prices) */}
                <div className="flex mb-1">
                   <div className="w-16 shrink-0 flex items-end justify-center text-slate-500 font-bold pb-1 border-b border-slate-600">
                     TACOS \ Price
                   </div>
                   {matrixRows[0]?.[1].map((cell, idx) => (
                      <div key={idx} className="flex-1 text-center pb-1 text-slate-400 border-b border-slate-600">
                         {result.currencySymbol}{cell.price.toFixed(1)}
                      </div>
                   ))}
                </div>

                {/* Data Rows */}
                {matrixRows.map(([tacos, cells]) => (
                  <div key={tacos} className="flex mb-1">
                     <div className="w-16 shrink-0 flex items-center justify-center text-slate-400 font-medium border-r border-slate-600 pr-1">
                       {tacos}%
                     </div>
                     {cells.map((cell, idx) => (
                        <div 
                          key={idx} 
                          className={`flex-1 text-center py-2 m-0.5 rounded ${getCellColor(cell.margin)} transition-all hover:scale-105 cursor-default`}
                        >
                           {cell.margin.toFixed(0)}%
                        </div>
                     ))}
                  </div>
                ))}
             </div>
             <p className="text-[10px] text-slate-500 mt-2 text-center italic">
               X-Axis: Selling Price | Y-Axis: Total ACOS
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OutputSection;
