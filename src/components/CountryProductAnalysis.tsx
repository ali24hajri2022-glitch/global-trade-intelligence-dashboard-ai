import { useMemo, useState } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Ship, 
  Percent,
  Layers,
  Globe,
  Tag
} from "lucide-react";
import { AdvancedAnalyticsResult } from "../types";
import { formatUSD } from "../utils";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

interface CountryProductAnalysisProps {
  analytics: AdvancedAnalyticsResult;
  topN: number;
}

export default function CountryProductAnalysis({ analytics, topN }: CountryProductAnalysisProps) {
  const [landedCostTab, setLandedCostTab] = useState<"imports" | "exports">("imports");

  const colorsBreakdown = ["#2563eb", "#f59e0b", "#10b981", "#ef4444"];

  const currentBreakdown = useMemo(() => {
    return landedCostTab === "imports" 
      ? analytics.landedCost.importLandedCostBreakdown 
      : analytics.landedCost.exportLandedCostBreakdown;
  }, [analytics, landedCostTab]);

  return (
    <div className="space-y-6">
      
      {/* 1. YoY Growth Trends: Countries & Products Gainers & Decliners */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Country Performance: Gainers & Decliners */}
        <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
            <Globe className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-850 uppercase tracking-wide">Country YoY Momentum Indicators</h3>
              <p className="text-[10px] text-slate-400 font-mono">Top growing vs declining trading nations from 2024 to 2025</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Gainers */}
            <div>
              <div className="flex items-center gap-1 mb-2">
                <span className="p-0.5 bg-emerald-50 rounded text-emerald-600">
                  <TrendingUp className="w-3.5 h-3.5" />
                </span>
                <span className="text-[11px] font-black text-slate-700 uppercase">Top Growing (Gainer)</span>
              </div>
              <div className="space-y-2">
                {analytics.gainers.countries.slice(0, Math.min(topN, 5)).map((item) => (
                  <div key={item.name} className="bg-slate-50 border border-slate-100 rounded p-2 flex items-center justify-between text-xs">
                    <div className="truncate max-w-[110px]">
                      <div className="font-extrabold text-slate-800">{item.name}</div>
                      <div className="text-[9px] text-slate-400 font-mono">{formatUSD(item.val25)}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-emerald-700 font-black font-mono">+{item.growth.toFixed(1)}%</span>
                      <div className="text-[8px] text-slate-400 font-mono">Growth</div>
                    </div>
                  </div>
                ))}
                {analytics.gainers.countries.length === 0 && (
                  <div className="text-xs text-slate-450 italic p-3 text-center">No gainer data available</div>
                )}
              </div>
            </div>

            {/* Decliners */}
            <div>
              <div className="flex items-center gap-1 mb-2">
                <span className="p-0.5 bg-red-50 rounded text-red-600">
                  <TrendingDown className="w-3.5 h-3.5" />
                </span>
                <span className="text-[11px] font-black text-slate-700 uppercase">Top Declining</span>
              </div>
              <div className="space-y-2">
                {analytics.gainers.declinersCountries.slice(0, Math.min(topN, 5)).map((item) => (
                  <div key={item.name} className="bg-slate-50 border border-slate-100 rounded p-2 flex items-center justify-between text-xs animate-pulse-once">
                    <div className="truncate max-w-[110px]">
                      <div className="font-extrabold text-slate-850">{item.name}</div>
                      <div className="text-[9px] text-slate-400 font-mono">{formatUSD(item.val25)}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-red-700 font-black font-mono">{item.growth.toFixed(1)}%</span>
                      <div className="text-[8px] text-slate-400 font-mono">Decline</div>
                    </div>
                  </div>
                ))}
                {analytics.gainers.declinersCountries.length === 0 && (
                  <div className="text-xs text-slate-400 text-center py-4 italic border border-dashed rounded bg-slate-50">
                    No declining trade partners registered.
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Product Performance: Gainers & Decliners */}
        <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
            <Tag className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-850 uppercase tracking-wide">Commodity YoY Momentum Indicators</h3>
              <p className="text-[10px] text-slate-400 font-mono">Commodity segments experiencing fastest growth vs contraction</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Gainers */}
            <div>
              <div className="flex items-center gap-1 mb-2">
                <span className="p-0.5 bg-emerald-50 rounded text-emerald-600">
                  <TrendingUp className="w-3.5 h-3.5" />
                </span>
                <span className="text-[11px] font-black text-slate-700 uppercase">Top Material Gainers</span>
              </div>
              <div className="space-y-2">
                {analytics.gainers.products.slice(0, Math.min(topN, 5)).map((item) => (
                  <div key={item.name} className="bg-slate-50 border border-slate-100 rounded p-2 flex items-center justify-between text-xs">
                    <div className="truncate max-w-[110px]">
                      <div className="font-extrabold text-slate-855">{item.name}</div>
                      <div className="text-[9px] text-slate-400 font-mono">{formatUSD(item.val25)}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-emerald-700 font-black font-mono">+{item.growth.toFixed(1)}%</span>
                      <div className="text-[8px] text-slate-400 font-mono">Growth</div>
                    </div>
                  </div>
                ))}
                {analytics.gainers.products.length === 0 && (
                  <div className="text-xs text-slate-450 italic p-3 text-center">No gainer products identified</div>
                )}
              </div>
            </div>

            {/* Decliners */}
            <div>
              <div className="flex items-center gap-1 mb-2">
                <span className="p-0.5 bg-red-50 rounded text-red-600">
                  <TrendingDown className="w-3.5 h-3.5" />
                </span>
                <span className="text-[11px] font-black text-slate-700 uppercase">Top Material Decliners</span>
              </div>
              <div className="space-y-2">
                {analytics.gainers.declinersProducts.slice(0, Math.min(topN, 5)).map((item) => (
                  <div key={item.name} className="bg-slate-50 border border-slate-100 rounded p-2 flex items-center justify-between text-xs">
                    <div className="truncate max-w-[110px]">
                      <div className="font-extrabold text-slate-855">{item.name}</div>
                      <div className="text-[9px] text-slate-400 font-mono">{formatUSD(item.val25)}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-red-700 font-black font-mono">{item.growth.toFixed(1)}%</span>
                      <div className="text-[8px] text-slate-400 font-mono">Decline</div>
                    </div>
                  </div>
                ))}
                {analytics.gainers.declinersProducts.length === 0 && (
                  <div className="text-xs text-slate-400 text-center py-4 italic border border-dashed rounded bg-slate-50">
                    No contracting commodities registered.
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* 2. Landed Cost Analysis Block */}
      <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 shadow-sm hover:shadow-md transition">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-850 uppercase tracking-wide">Final Landed Cost Structural Breakdown</h3>
              <p className="text-[10px] text-slate-400 font-mono">Components representing overall procurement overhead: Base price, freight, insurance and customs</p>
            </div>
          </div>

          {/* Toggle Tab */}
          <div className="inline-flex rounded-md p-0.5 bg-slate-100 border border-slate-200">
            <button
              onClick={() => setLandedCostTab("imports")}
              className={`text-[10px] uppercase font-bold py-1 px-3 rounded-md transition cursor-pointer ${
                landedCostTab === "imports" 
                  ? "bg-white text-slate-800 shadow-sm" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Imports (الواردات)
            </button>
            <button
              onClick={() => setLandedCostTab("exports")}
              className={`text-[10px] uppercase font-bold py-1 px-3 rounded-md transition cursor-pointer ${
                landedCostTab === "exports" 
                  ? "bg-white text-slate-800 shadow-sm" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Exports (الصادرات)
            </button>
          </div>
        </div>

        {/* Breakdown Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 relative overflow-hidden">
            <div className="text-[9px] uppercase font-bold text-blue-600 tracking-wider">Product Baseline Value</div>
            <div className="text-lg font-black text-blue-900 mt-1">{formatUSD(analytics.landedCost.tradeValue)}</div>
            <div className="text-[8px] text-blue-500 font-mono mt-0.5">({analytics.landedCost.baseValuePercent.toFixed(1)}% of landed cost)</div>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 relative overflow-hidden">
            <div className="text-[9px] uppercase font-bold text-amber-600 tracking-wider">Freight Transportation Expense</div>
            <div className="text-lg font-black text-amber-900 mt-1">{formatUSD(analytics.landedCost.freightCost)}</div>
            <div className="text-[8px] text-amber-500 font-mono mt-0.5">({analytics.landedCost.freightPercent.toFixed(1)}% of landed cost)</div>
          </div>

          <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3 relative overflow-hidden">
            <div className="text-[9px] uppercase font-bold text-emerald-600 tracking-wider">Maritime/Air Cargo Insurance</div>
            <div className="text-lg font-black text-emerald-900 mt-1">{formatUSD(analytics.landedCost.insuranceCost)}</div>
            <div className="text-[8px] text-emerald-500 font-mono mt-0.5">({analytics.landedCost.insurancePercent.toFixed(1)}% of landed cost)</div>
          </div>

          <div className="bg-red-50 border border-red-100 rounded-lg p-3 relative overflow-hidden">
            <div className="text-[9px] uppercase font-bold text-red-600 tracking-wider">Customs Duties & Tariffs</div>
            <div className="text-lg font-black text-red-900 mt-1">{formatUSD(analytics.landedCost.customsDuty)}</div>
            <div className="text-[8px] text-red-500 font-mono mt-0.5">({analytics.landedCost.customsPercent.toFixed(1)}% of landed cost)</div>
          </div>
        </div>

        {/* Multi-Dimensional Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Component Proportion Pie */}
          <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 flex flex-col justify-between items-center h-[280px]">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-wide self-start">Procurement Expense Proportions</span>
            
            <div className="w-full h-[180px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={currentBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {currentBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colorsBreakdown[index]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => formatUSD(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend indicators */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[9px] font-bold text-slate-600 mt-2 w-full px-2">
              {currentBreakdown.map((item, idx) => (
                <div key={item.name} className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full block flex-shrink-0" style={{ backgroundColor: colorsBreakdown[idx] }} />
                  <span className="truncate">{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Highest Landed Cost Products (Vertical Bars) */}
          <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 col-span-1 lg:col-span-2 flex flex-col justify-between h-[280px]">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-2 block">Top High-Friction Product Commodities (Highest Landed Cost)</span>
            
            <div className="w-full h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.landedCost.topProducts.slice(0, Math.min(topN, 6))}
                  layout="vertical"
                  margin={{ top: 5, right: 15, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#cbd5e1" strokeOpacity={0.3} />
                  <XAxis type="number" fontSize={9} stroke="#64748b" tickFormatter={(v) => formatUSD(v).replace("$", "")} />
                  <YAxis dataKey="name" type="category" fontSize={9} stroke="#64748b" width={80} />
                  <Tooltip formatter={(v: any) => [formatUSD(v), "Landed Cost (USD)"]} />
                  <Bar dataKey="cost" fill="#2563eb" radius={[0, 4, 4, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
