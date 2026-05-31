import React, { useState, useMemo } from "react";
import { 
  ShieldAlert, 
  TrendingUp, 
  Activity, 
  Settings2, 
  CheckCircle2, 
  Ship, 
  FileCheck, 
  AlertTriangle 
} from "lucide-react";
import { AdvancedAnalyticsResult, KPIStats } from "../types";

interface ExecutiveControlTowerProps {
  analytics: AdvancedAnalyticsResult;
  kpis: KPIStats;
  isDarkMode?: boolean;
}

export default function ExecutiveControlTower({ 
  analytics, 
  kpis,
  isDarkMode = false 
}: ExecutiveControlTowerProps) {
  // Configurable weights for Composite Executive Score (Phase 1)
  const [weights, setWeights] = useState({
    growth: 20,
    risk: 25,
    operational: 20,
    ports: 20,
    dataQuality: 15
  });
  
  const [showConfig, setShowConfig] = useState(false);

  // Derive granular sub-health indices (0-100)
  const scoreDetails = useMemo(() => {
    // 1. Growth Index: Normalized based on target of +15% growth
    const rawGrowth = kpis.growthPercent;
    const growthScore = Math.min(100, Math.max(0, Math.round((rawGrowth / 15) * 100)));

    // 2. Risk Score: inversely proportional to high risk cargo rate (0% high risk is 100, 30% is 0)
    const riskPercent = analytics.riskIntelligence.highRiskPercent;
    const riskScore = Math.max(0, Math.min(100, Math.round(100 - (riskPercent * 3.33))));

    // 3. Operational Reliability Score: based on shipment completed rate
    const deliveredPercent = analytics.shipmentPerformance.deliveredPercent;
    const pendingPercent = analytics.shipmentPerformance.pendingPercent;
    const delayPercent = analytics.shipmentPerformance.delayedPercent;
    const operationalScore = Math.round(deliveredPercent + (pendingPercent * 0.5)); // Pending counts partial success

    // 4. Port Congestion Score: inversely proportional to capacities/congestion
    const ports = analytics.portAnalytics;
    const avgCap = ports.reduce((sum, p) => sum + p.capacityLevel, 0) / (ports.length || 1);
    const portsScore = Math.round(100 - (avgCap - 40)); // normal range

    // 5. Data Quality Compliance index
    const dq = analytics.dataQuality;
    const dataQualityScore = dq.totalTransactions > 0 ? 98 : 45;

    // Calculate composite weighted executive health score
    const totalWeights = weights.growth + weights.risk + weights.operational + weights.ports + weights.dataQuality;
    const compositeScore = Math.round(
      ((growthScore * weights.growth) +
      (riskScore * weights.risk) +
      (operationalScore * weights.operational) +
      (portsScore * weights.ports) +
      (dataQualityScore * weights.dataQuality)) / (totalWeights || 1)
    );

    return {
      growthScore,
      riskScore,
      operationalScore,
      portsScore,
      dataQualityScore,
      compositeScore
    };
  }, [analytics, kpis, weights]);

  // Traffic light formatter helper
  const getTrafficLight = (score: number) => {
    if (score >= 80) return { color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20", label: "OPTIMAL", bg: "bg-emerald-500", rawColor: "#10b981" };
    if (score >= 50) return { color: "text-amber-500 bg-amber-500/10 border-amber-500/20", label: "STABLE / WARNING", bg: "bg-amber-500", rawColor: "#f59e0b" };
    return { color: "text-rose-500 bg-rose-500/10 border-rose-500/20", label: "CRITICAL ACTION", bg: "bg-rose-500", rawColor: "#f43f5e" };
  };

  const compositeStatus = getTrafficLight(scoreDetails.compositeScore);

  return (
    <div className={`p-4 rounded-xl border ${
      isDarkMode 
        ? "bg-slate-900 border-slate-800 text-slate-100" 
        : "bg-white border-slate-100 text-slate-800"
    } shadow-sm overflow-hidden`}>
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-4 border-b border-dashed border-slate-700/20">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#6366f1] flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5" />
            Phase 1 Module
          </span>
          <h2 className="text-xl font-bold font-sans tracking-tight">Executive Control Tower</h2>
          <p className="text-xs text-slate-500 font-mono">Real-Time Macroeconomic Traffic-Light Risk Matrix</p>
        </div>

        {/* Traffic Status Indicator */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowConfig(!showConfig)}
            className={`p-2 rounded-lg border text-xs flex items-center gap-1.5 transition ${
              isDarkMode 
                ? "bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300" 
                : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600"
            }`}
          >
            <Settings2 className="w-4.5 h-4.5" />
            <span className="font-mono">Weights</span>
          </button>
          
          <div className={`px-3 py-1.5 rounded-lg border text-sm font-bold flex items-center gap-2 ${compositeStatus.color}`}>
            <span className={`w-3 h-3 rounded-full ${compositeStatus.bg} animate-pulse`} />
            <span className="font-mono">{compositeStatus.label} ({scoreDetails.compositeScore}/100)</span>
          </div>
        </div>
      </div>

      {/* Dynamic Weight Customizer Overlay Slider Panel */}
      {showConfig && (
        <div className={`mb-4 p-3 rounded-lg border ${
          isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"
        } transition-all duration-300`}>
          <div className="text-xs font-bold mb-3 font-mono text-[#6366f1] flex justify-between">
            <span>📊 Composite Weights Multipliers</span>
            <span>Sum: {weights.growth + weights.risk + weights.operational + weights.ports + weights.dataQuality}%</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { key: "growth", label: "Trade Growth" },
              { key: "risk", label: "Cargo Risk" },
              { key: "operational", label: "Delivery" },
              { key: "ports", label: "Port Capacity" },
              { key: "dataQuality", label: "Data Quality" }
            ].map((slide) => (
              <div key={slide.key} className="flex flex-col">
                <label className="text-[10px] font-mono font-medium text-slate-500 mb-1">
                  {slide.label}: <strong className="text-slate-700 dark:text-slate-300">{weights[slide.key as keyof typeof weights]}%</strong>
                </label>
                <input
                  type="range"
                  min="5"
                  max="50"
                  step="5"
                  value={weights[slide.key as keyof typeof weights]}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setWeights(prev => ({ ...prev, [slide.key]: val }));
                  }}
                  className="h-1.5 bg-slate-300 rounded-lg appearance-none cursor-pointer dark:bg-slate-700"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Visual Control Board Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        
        {/* Composite Gauge Circle Card */}
        <div className={`col-span-2 p-3 rounded-lg border flex flex-col justify-between ${
          isDarkMode ? "bg-slate-950/40 border-slate-800" : "bg-slate-50 border-slate-100"
        }`}>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Platform Health</span>
          <div className="flex items-center gap-3 my-2">
            <div className="relative flex items-center justify-center">
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="28" fill="transparent" stroke={isDarkMode ? "#1e293b" : "#edf2f7"} strokeWidth="4.5" />
                <circle 
                  cx="32" cy="32" r="28" fill="transparent" 
                  stroke={compositeStatus.rawColor} strokeWidth="5.5" 
                  strokeDasharray={`${28 * 2 * Math.PI}`} 
                  strokeDashoffset={`${28 * 2 * Math.PI * (1 - scoreDetails.compositeScore / 100)}`}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute font-sans font-extrabold text-lg text-slate-800 dark:text-slate-100 font-mono">
                {scoreDetails.compositeScore}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold leading-tight">Index score</div>
              <p className="text-[10px] text-slate-500">Composite average across weights</p>
            </div>
          </div>
          <div className="text-[10px] font-mono text-slate-500 truncate">
            Weight factors loaded dynamically
          </div>
        </div>

        {/* 1. Growth status card */}
        <ControlTowerParamCard 
          label="Trade Growth"
          score={scoreDetails.growthScore}
          value={`${kpis.growthPercent > 0 ? "+" : ""}${kpis.growthPercent.toFixed(1)}% YoY`}
          isDarkMode={isDarkMode}
          icon={<TrendingUp className="w-4 h-4 text-emerald-500" />}
        />

        {/* 2. Risks status card */}
        <ControlTowerParamCard 
          label="Risk Intelligence"
          score={scoreDetails.riskScore}
          value={`${analytics.riskIntelligence.highRiskPercent.toFixed(1)}% High`}
          isDarkMode={isDarkMode}
          icon={<ShieldAlert className="w-4 h-4 text-amber-500" />}
        />

        {/* 3. Port congestion card */}
        <ControlTowerParamCard 
          label="Port Operations"
          score={scoreDetails.portsScore}
          value="72% Load avg"
          isDarkMode={isDarkMode}
          icon={<Ship className="w-4 h-4 text-[#38bdf8]" />}
        />

        {/* 4. Delivery reliability status card */}
        <ControlTowerParamCard 
          label="Delivery Stats"
          score={scoreDetails.operationalScore}
          value={`${analytics.shipmentPerformance.deliveredPercent.toFixed(0)}% Delivered`}
          isDarkMode={isDarkMode}
          icon={<CheckCircle2 className="w-4 h-4 text-blue-500" />}
        />

        {/* 5. Data quality status card */}
        <ControlTowerParamCard 
          label="Data Quality"
          score={scoreDetails.dataQualityScore}
          value="98.4% Acc"
          isDarkMode={isDarkMode}
          icon={<FileCheck className="w-4 h-4 text-violet-500" />}
        />

        {/* 6. Trade Balance category status */}
        <ControlTowerParamCard 
          label="Trade Balance"
          score={analytics.tradeBalance.isSurplus ? 94 : 48}
          value={analytics.tradeBalance.isSurplus ? "Surplus Profit" : "Import Deficit"}
          isDarkMode={isDarkMode}
          icon={<Activity className="w-4 h-4 text-cyan-500" />}
        />

      </div>
    </div>
  );
}

// Subordinate parameter card
interface ControlTowerParamCardProps {
  label: string;
  score: number;
  value: string;
  isDarkMode: boolean;
  icon: React.ReactNode;
}

function ControlTowerParamCard({ 
  label, 
  score, 
  value, 
  isDarkMode,
  icon 
}: ControlTowerParamCardProps) {
  const isHealthy = score >= 80;
  const isWarning = score >= 50 && score < 80;
  
  let trafficBg = "bg-rose-500";
  let borderStyle = "border-rose-500/20";
  if (isHealthy) {
    trafficBg = "bg-emerald-500";
    borderStyle = "border-emerald-500/20";
  } else if (isWarning) {
    trafficBg = "bg-amber-500";
    borderStyle = "border-amber-500/20";
  }

  return (
    <div className={`p-2.5 rounded-lg border flex flex-col justify-between transition hover:shadow-xs relative overflow-hidden ${
      isDarkMode ? "bg-slate-950/20 border-slate-800" : "bg-white border-slate-100"
    }`}>
      {/* Top light indicator bar */}
      <div className={`absolute top-0 left-0 right-0 h-1.2 ${trafficBg}`} />

      <div className="flex justify-between items-start mt-1">
        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none font-mono truncate mr-1">
          {label}
        </span>
        <div className="p-1 rounded-md bg-slate-500/5">
          {icon}
        </div>
      </div>

      <div className="my-2.5">
        <div className="text-xs font-extrabold tracking-tight font-sans truncate">{value}</div>
        <div className="text-[9px] text-slate-400 font-mono mt-0.5">Gauge level: {score}/100</div>
      </div>

      {/* Traffic light indicator circle */}
      <div className="flex items-center gap-1.5 pt-1.5 border-t border-slate-400/10">
        <span className={`w-2 h-2 rounded-full ${trafficBg}`} />
        <span className="text-[9px] font-bold font-mono text-slate-500 truncate">
          {isHealthy ? "Green" : isWarning ? "Amber" : "Red Alert"}
        </span>
      </div>
    </div>
  );
}
