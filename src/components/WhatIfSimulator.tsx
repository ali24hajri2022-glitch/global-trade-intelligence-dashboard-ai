import { useState, useMemo } from "react";
import { 
  SlidersHorizontal, 
  HelpCircle, 
  TrendingUp, 
  Percent, 
  RotateCcw, 
  ArrowUpRight, 
  ArrowDownRight,
  ShieldAlert,
  Ship,
  Scale
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from "recharts";
import { AdvancedAnalyticsResult, ScenarioSettings } from "../types";
import { formatUSD } from "../utils";

interface WhatIfSimulatorProps {
  analytics: AdvancedAnalyticsResult;
  isDarkMode?: boolean;
  auditLogger?: (action: string, details: string) => void;
}

export default function WhatIfSimulator({ 
  analytics, 
  isDarkMode = false,
  auditLogger
}: WhatIfSimulatorProps) {
  // Scenario simulation parameters
  const [settings, setSettings] = useState<ScenarioSettings>({
    customDutyMultiplier: 1.0,  // e.g. 1.0 (no change), 1.5 is +50% duty
    freightCostMultiplier: 1.0, // 1.0 is neutral
    exchangeRateFluctuation: 0, // +-30%
    productPriceMultiplier: 1.0, // wholesale base unit price multiplier
    restrictedCountry: "None",   // Country to place regional limits on
    portCapacityMultiplier: 1.0  // Port cargo flow reduction multiplier (congestion limits)
  });

  const countries = ["None", "China", "United States", "Saudi Arabia", "Germany", "Japan", "Brazil", "Australia"];

  // Helper to reset sliders
  const handleReset = () => {
    setSettings({
      customDutyMultiplier: 1.0,
      freightCostMultiplier: 1.0,
      exchangeRateFluctuation: 0,
      productPriceMultiplier: 1.0,
      restrictedCountry: "None",
      portCapacityMultiplier: 1.0
    });
    if (auditLogger) {
      auditLogger("Reset Simulation Lab", "Reverted all policy What-If multipliers back to neutral baselines.");
    }
  };

  // Compute the live Simulated impact compared to baseline analytics
  const simulatedImpact = useMemo(() => {
    const baselineTrade = analytics.landedCost.tradeValue;
    const baselineFreight = analytics.landedCost.freightCost;
    const baselineInsurance = analytics.landedCost.insuranceCost;
    const baselineCustoms = analytics.landedCost.customsDuty;
    const baselineLanded = analytics.landedCost.totalLandedCost;

    // Apply sliders
    const priceFactor = settings.productPriceMultiplier;
    const exchangeFactor = 1.0 + (settings.exchangeRateFluctuation / 100);
    const dutyFactor = settings.customDutyMultiplier;
    const freightFactor = settings.freightCostMultiplier;

    //Embargo impact calculation
    const countryFactor = settings.restrictedCountry === "None" ? 1.0 : 0.15; // EMBARGO: cuts -85% of values for highlighted country
    const portFactor = settings.portCapacityMultiplier; // Congestion limit impact

    // Aggregate simulations
    const simTrade = baselineTrade * priceFactor * exchangeFactor * countryFactor;
    const simFreight = baselineFreight * freightFactor * portFactor * exchangeFactor;
    const simInsurance = baselineInsurance * exchangeFactor;
    const simCustoms = baselineCustoms * dutyFactor * exchangeFactor * countryFactor;

    const simLanded = simTrade + simFreight + simInsurance + simCustoms;

    // High Risk exposures increases if custom duty or prices are raised significantly (incentivizing smuggling/tax evasion)
    const riskExposureMultiplier = Math.max(0.5, Math.min(3.0, (priceFactor * 0.4 + dutyFactor * 0.6) / portFactor));
    const simRisk = Math.min(100, analytics.riskIntelligence.highRiskPercent * riskExposureMultiplier);

    // Profit margins: Net Cargo Revenue (Sales) vs Direct Landed Costs. Fictional margin metric on exports
    const baseRevenue = analytics.tradeBalance.exports;
    const simRevenue = baseRevenue * priceFactor * exchangeFactor * countryFactor;
    const simExportsLanded = (analytics.tradeBalance.exports * 1.08 /* indirect ratio */);
    
    // Net Margin = simulated revenue - simulated landed components on margin
    const netProfitBase = baseRevenue - (baselineTrade * 0.65 + baselineFreight * 0.5 + baselineCustoms * 0.4);
    const netProfitSim = simRevenue - (simTrade * 0.65 + simFreight * 0.5 + simCustoms * 0.4);
    
    const marginBasePercent = baseRevenue > 0 ? (netProfitBase / baseRevenue) * 100 : 25;
    const marginSimPercent = simRevenue > 0 ? (netProfitSim / simRevenue) * 100 : 25;

    // YoY growth shifts based on custom price adjustments
    const baseGrowth = analytics.yoy.total.growthPercent;
    const simGrowth = baseGrowth * priceFactor * exchangeFactor * portFactor;

    return {
      baseline: {
        tradeValue: baselineTrade,
        freightCost: baselineFreight,
        customsDuty: baselineCustoms,
        totalLanded: baselineLanded,
        risk: analytics.riskIntelligence.highRiskPercent,
        netProfit: netProfitBase,
        marginPercent: marginBasePercent,
        growth: baseGrowth
      },
      simulated: {
        tradeValue: simTrade,
        freightCost: simFreight,
        customsDuty: simCustoms,
        totalLanded: simLanded,
        risk: simRisk,
        netProfit: netProfitSim,
        marginPercent: marginSimPercent,
        growth: simGrowth
      }
    };
  }, [analytics, settings]);

  // Delta color calculators
  const getSimDeltaColor = (sim: number, base: number, preferLower = false) => {
    const diff = sim - base;
    if (Math.abs(diff) < 10) return "text-slate-400";
    if (preferLower) {
      return diff < 0 ? "text-emerald-500 font-bold" : "text-rose-500 font-bold";
    }
    return diff > 0 ? "text-emerald-500 font-bold" : "text-rose-500 font-bold";
  };

  const deltaPct = (sim: number, base: number) => {
    if (base === 0) return "+0.0%";
    const pct = ((sim - base) / base) * 100;
    return `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`;
  };

  // Recharts payload comparison
  const statsChartData = [
    { name: "Raw Product Cargo", Baseline: Math.round(simulatedImpact.baseline.tradeValue / 1e6), Simulated: Math.round(simulatedImpact.simulated.tradeValue / 1e6) },
    { name: "Oceanic Freight", Baseline: Math.round(simulatedImpact.baseline.freightCost / 1e6), Simulated: Math.round(simulatedImpact.simulated.freightCost / 1e6) },
    { name: "Duty Tariffs", Baseline: Math.round(simulatedImpact.baseline.customsDuty / 1e6), Simulated: Math.round(simulatedImpact.simulated.customsDuty / 1e6) },
    { name: "Final Landed Cost", Baseline: Math.round(simulatedImpact.baseline.totalLanded / 1e6), Simulated: Math.round(simulatedImpact.simulated.totalLanded / 1e6) }
  ];

  return (
    <div className={`p-4 rounded-xl border ${
      isDarkMode 
        ? "bg-slate-900 border-slate-800 text-slate-100" 
        : "bg-white border-slate-100 text-slate-800"
    } shadow-sm overflow-hidden flex flex-col h-[400px]`}>
      
      {/* Header board */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3 pb-2 border-b border-slate-700/10">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#a855f7] flex items-center gap-1.5 font-mono">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Phase 6 Scenario Lab
          </span>
          <h2 className="text-sm font-bold font-sans tracking-tight">Macroeconomic Policy Simulator</h2>
          <p className="text-[10px] text-slate-500 font-mono">Model customs tariffs, freight spikes, restrictions & inflation</p>
        </div>

        <button
          onClick={handleReset}
          className={`p-1.5 px-3 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition ${
            isDarkMode 
              ? "bg-slate-800 hover:bg-slate-700 text-[#a855f7] border border-slate-700" 
              : "bg-purple-50/50 hover:bg-purple-50 text-purple-700 border border-purple-100"
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Parameters
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        
        {/* Sliders Control Panel */}
        <div className="col-span-1 lg:col-span-4 space-y-3 overflow-y-auto pr-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Policy Multipliers sliders</span>
          
          {/* Duty */}
          <div className="flex flex-col text-xs font-sans">
            <div className="flex justify-between font-mono mb-1 text-[10px]">
              <span className="font-medium text-slate-500 flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-purple-400" /> Customs Duties
              </span>
              <strong className="text-purple-600 font-extrabold">{settings.customDutyMultiplier.toFixed(1)}x ({((settings.customDutyMultiplier - 1.0)*100).toFixed(0)}%)</strong>
            </div>
            <input
              type="range"
              min="0.0"
              max="3.0"
              step="0.1"
              value={settings.customDutyMultiplier}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setSettings(prev => ({ ...prev, customDutyMultiplier: val }));
              }}
              className="h-1 bg-slate-300 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Freight */}
          <div className="flex flex-col text-xs font-sans">
            <div className="flex justify-between font-mono mb-1 text-[10px]">
              <span className="font-medium text-slate-500 flex items-center gap-1">
                <Ship className="w-3.5 h-3.5 text-cyan-400" /> Ocean Freight Surcharge
              </span>
              <strong className="text-cyan-500 font-extrabold">{settings.freightCostMultiplier.toFixed(1)}x ({((settings.freightCostMultiplier - 1.0)*100).toFixed(0)}%)</strong>
            </div>
            <input
              type="range"
              min="0.5"
              max="3.5"
              step="0.1"
              value={settings.freightCostMultiplier}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setSettings(prev => ({ ...prev, freightCostMultiplier: val }));
              }}
              className="h-1 bg-slate-300 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Products prices */}
          <div className="flex flex-col text-xs font-sans">
            <div className="flex justify-between font-mono mb-1 text-[10px]">
              <span className="font-medium text-slate-500 flex items-center gap-1">
                <Percent className="w-3.5 h-3.5 text-yellow-500" /> Base product wholesale Cost
              </span>
              <strong className="text-yellow-600 font-extrabold">{settings.productPriceMultiplier.toFixed(1)}x</strong>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.5"
              step="0.1"
              value={settings.productPriceMultiplier}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setSettings(prev => ({ ...prev, productPriceMultiplier: val }));
              }}
              className="h-1 bg-slate-300 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Embargo / Country Block selection */}
          <div className="flex flex-col text-xs font-sans">
            <label className="block text-[10px] font-mono text-slate-500 mb-1">
              Select Regional Trade Restriction / Embargo
            </label>
            <select
              value={settings.restrictedCountry}
              onChange={(e) => {
                const c = e.target.value;
                setSettings(prev => ({ ...prev, restrictedCountry: c }));
                if (auditLogger) {
                  auditLogger("Place Trade Lock", `Applied embargo parameters restricting trade flow from "${c}"`);
                }
              }}
              className={`w-full p-1.5 text-xs rounded-md border focus:outline-none focus:border-[#a855f7] ${
                isDarkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            >
              {countries.map((c) => (
                <option key={c} value={c}>{c === "None" ? "No Regional Sanctions" : `Restrict ${c} (85% value block)`}</option>
              ))}
            </select>
          </div>

          {/* Port congestion factor */}
          <div className="flex flex-col text-xs font-sans">
            <div className="flex justify-between font-mono mb-1 text-[10px]">
              <span className="font-medium text-slate-500 flex items-center gap-1">
                <Percent className="w-3.5 h-3.5 text-rose-400" /> Port congestion flow block
              </span>
              <strong className="text-rose-500 font-extrabold">{Math.round((1 - settings.portCapacityMultiplier)*100)}% restricted</strong>
            </div>
            <input
              type="range"
              min="0.2"
              max="1.0"
              step="0.1"
              value={settings.portCapacityMultiplier}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setSettings(prev => ({ ...prev, portCapacityMultiplier: val }));
              }}
              className="h-1 bg-slate-300 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

        </div>

        {/* Live Simulator Dash output */}
        <div className="col-span-1 lg:col-span-8 flex flex-col gap-3 min-h-0">
          
          {/* Comparison Cards dashboard */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mr-1">
            
            {/* Total Landed cost */}
            <div className={`p-2 rounded-lg border text-xs font-sans ${isDarkMode ? "bg-slate-950/20 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
              <div className="text-[9px] font-mono text-slate-500 uppercase leading-none truncate">Simulated Landed Cost</div>
              <div className="text-xs font-black tracking-tight mt-1 font-sans truncate">
                {formatUSD(simulatedImpact.simulated.totalLanded)}
              </div>
              <div className={`text-[9px] font-mono mt-0.5 flex items-center gap-0.5 ${getSimDeltaColor(simulatedImpact.simulated.totalLanded, simulatedImpact.baseline.totalLanded, true)}`}>
                {simulatedImpact.simulated.totalLanded >= simulatedImpact.baseline.totalLanded ? "📈" : "📉"}
                {deltaPct(simulatedImpact.simulated.totalLanded, simulatedImpact.baseline.totalLanded)}
              </div>
            </div>

            {/* Profit Margin */}
            <div className={`p-2 rounded-lg border text-xs font-sans ${isDarkMode ? "bg-slate-950/20 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
              <div className="text-[9px] font-mono text-slate-500 uppercase leading-none truncate">Simulated Margin %</div>
              <div className="text-xs font-black tracking-tight mt-1 font-sans truncate">
                {simulatedImpact.simulated.marginPercent.toFixed(1)}% ({formatUSD(simulatedImpact.simulated.netProfit)})
              </div>
              <div className={`text-[9px] font-mono mt-0.5 flex items-center gap-0.5 ${getSimDeltaColor(simulatedImpact.simulated.marginPercent, simulatedImpact.baseline.marginPercent)}`}>
                {simulatedImpact.simulated.marginPercent >= simulatedImpact.baseline.marginPercent ? "📈" : "📉"}
                {deltaPct(simulatedImpact.simulated.marginPercent, simulatedImpact.baseline.marginPercent)}
              </div>
            </div>

            {/* Risk Index */}
            <div className={`p-2 rounded-lg border text-xs font-sans ${isDarkMode ? "bg-slate-950/20 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
              <div className="text-[9px] font-mono text-slate-500 uppercase leading-none truncate">Risk Exposure Index</div>
              <div className="text-xs font-black tracking-tight mt-1 font-sans truncate">
                {simulatedImpact.simulated.risk.toFixed(1)}% Exposure
              </div>
              <div className={`text-[9px] font-mono mt-0.5 flex items-center gap-0.5 ${getSimDeltaColor(simulatedImpact.simulated.risk, simulatedImpact.baseline.risk, true)}`}>
                {simulatedImpact.simulated.risk >= simulatedImpact.baseline.risk ? "⚠️ Raise" : "🟢 Lower"}
                {deltaPct(simulatedImpact.simulated.risk, simulatedImpact.baseline.risk)}
              </div>
            </div>

            {/* Growth Shift */}
            <div className={`p-2 rounded-lg border text-xs font-sans ${isDarkMode ? "bg-slate-950/20 border-slate-800" : "bg-slate-50 border-slate-100"}`}>
              <div className="text-[9px] font-mono text-slate-500 uppercase leading-none truncate">Simulated YoY Growth</div>
              <div className="text-xs font-black tracking-tight mt-1 font-sans truncate">
                {simulatedImpact.simulated.growth.toFixed(1)}% YoY
              </div>
              <div className={`text-[9px] font-mono mt-0.5 flex items-center gap-0.5 ${getSimDeltaColor(simulatedImpact.simulated.growth, simulatedImpact.baseline.growth)}`}>
                {simulatedImpact.simulated.growth >= simulatedImpact.baseline.growth ? "📈" : "📉"}
                {deltaPct(simulatedImpact.simulated.growth, simulatedImpact.baseline.growth)}
              </div>
            </div>

          </div>

          {/* Recharts chart comparing before vs after in Millions USD */}
          <div className="flex-1 w-full min-h-0 text-[10px] mt-1 mr-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statsChartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#1e293b" : "#edf2f7"} />
                <XAxis 
                  dataKey="name" 
                  stroke={isDarkMode ? "#64748b" : "#94a3b8"} 
                  tick={{ fontSize: 9 }} 
                />
                <YAxis 
                  stroke={isDarkMode ? "#64748b" : "#94a3b8"} 
                  tickFormatter={(val) => `$${val}M`}
                  tick={{ fontSize: 8, fontFamily: "monospace" }}
                />
                <Tooltip 
                  contentStyle={isDarkMode ? { backgroundColor: "#020617", border: "1px solid #1e293b", fontSize: "10px" } : { fontSize: "10px" }}
                  formatter={(value) => [`$${value}M`, "Current Price Breakdown"]}
                />
                
                {/* Baseline bar in indigo */}
                <Bar dataKey="Baseline" fill="#6366f1" radius={[3, 3, 0, 0]} activeBar={false} name="Baseline Data (USD Millions)" />

                {/* Simulated bar in purple */}
                <Bar dataKey="Simulated" fill="#a855f7" radius={[3, 3, 0, 0]} activeBar={false} name="Simulated Scenario Data (USD Millions)" />
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>

      </div>

    </div>
  );
}
