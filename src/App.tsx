import { useState, useMemo, useEffect } from "react";
import {
  Globe,
  TrendingUp,
  Download,
  Printer,
  Grid,
  FileText,
  Table,
  CheckCircle2,
  AlertTriangle,
  Info,
  Maximize2,
  Anchor,
  Minimize2,
  ArrowRightLeft,
  Ship,
  Sparkles,
  Search,
  ChevronRight,
  Database,
  BarChart4,
  RefreshCw,
  Clock,
  Shield,
  Layers,
  Sparkle,
  Plus
} from "lucide-react";
import { INITIAL_TRADE_DATA } from "./mockData";
import { DashboardFilters, TradeRecord, AuditLog, TradeAlert } from "./types";
import { 
  formatUSD, 
  getFilteredData, 
  getSlicerOptions, 
  calculateKPIs, 
  calculateAdvancedAnalytics,
  SCALE_MULTIPLIER 
} from "./utils";

// Baseline Subcomponents
import SlicersPanel from "./components/SlicersPanel";
import TimelineSlicer from "./components/TimelineSlicer";
import KPICard from "./components/KPICard";
import MonthlyTrendsChart from "./components/MonthlyTrendsChart";
import ExecutiveAnalystPanel from "./components/ExecutiveAnalystPanel";

// Enterprise Analytical Subcomponents
import BenchmarkPanel from "./components/BenchmarkPanel";
import CountryProductAnalysis from "./components/CountryProductAnalysis";
import CompanyPortAnalysis from "./components/CompanyPortAnalysis";
import RiskSlicingPanel from "./components/RiskShipmentAnalysis";
import ExecutiveInsightsPanel from "./components/ExecutiveInsightsPanel";

// Global Control Tower & Phase-aligned Subcomponents
import ExecutiveControlTower from "./components/ExecutiveControlTower";
import AlertCenter from "./components/AlertCenter";
import BusinessRulesEngine from "./components/BusinessRulesEngine";
import ForecastCenter from "./components/ForecastCenter";
import WhatIfSimulator from "./components/WhatIfSimulator";
import ProfitabilityIntelligence from "./components/ProfitabilityIntelligence";
import SupplyChainCommandCenter from "./components/SupplyChainCommandCenter";
import GeographicIntelligence from "./components/GeographicIntelligence";
import AiTradeCopilot from "./components/AiTradeCopilot";
import AutomatedStorytelling from "./components/AutomatedStorytelling";

export default function App() {
  const [allTradeData, setAllTradeData] = useState<TradeRecord[]>(INITIAL_TRADE_DATA);
  
  // Slicers & filters state
  const [filters, setFilters] = useState<DashboardFilters>({
    year: "All",
    tradeType: "All",
    country: "All",
    productCategory: "All",
    riskLevel: "All"
  });

  const [activeTab, setActiveTab] = useState<"Overview" | "CoreAnalysis" | "Forecasting" | "Logistics" | "Copilot" | "DrillDown">("Overview");

  // Multi-Level Drill Down Navigation State (Phase 4)
  const [drillDownLevel, setDrillDownLevel] = useState<"All" | "Country" | "Company" | "Product" | "Shipment">("All");
  const [drillDownPath, setDrillDownPath] = useState<{ country?: string; company?: string; product?: string }>({});

  // Timeline & TopN toggles
  const [timelineRange, setTimelineRange] = useState<{ start: string; end: string } | null>(null);
  const [topN, setTopN] = useState<number>(5);

  // App Canvas Lock States (A4 Presentation vs Dynamic responsive)
  const [isLockedCanvas, setIsLockedCanvas] = useState<boolean>(false);
  const [zoomScale, setZoomScale] = useState<number>(0.85);

  // Raw Fact_Trade table views
  const [showRawTable, setShowRawTable] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Live Auto-Refresh Heartbeat (Phase 12)
  const [refreshInterval, setRefreshInterval] = useState<"Manual" | 5 | 15 | 30>("Manual");
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState<number>(300);
  const [lastSyncedTime, setLastSyncedTime] = useState<string>(() => new Date().toLocaleTimeString());
  const [systemIsHealthy, setSystemIsHealthy] = useState<boolean>(true);

  // Compliance Governance Audit Logs state (Phase 14)
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    {
      timestamp: new Date(Date.now() - 400000).toLocaleTimeString(),
      userEmail: "ali24hajri2022@gmail.com",
      action: "System Initialization",
      details: "Commercial dashboard metrics linked successfully across 6 dimensional files."
    }
  ]);

  // Auditor logger helper
  const addAuditLog = (action: string, details: string) => {
    const entry: AuditLog = {
      timestamp: new Date().toLocaleTimeString(),
      userEmail: "ali24hajri2022@gmail.com",
      action,
      details
    };
    setAuditLogs(prev => [entry, ...prev].slice(0, 100));
  };

  // Auto Refresh Interval hook (Phase 12)
  useEffect(() => {
    if (refreshInterval === "Manual") return;

    setSecondsUntilRefresh((prev) => (typeof refreshInterval === "number" ? refreshInterval * 60 : 300));
    
    const timer = setInterval(() => {
      setSecondsUntilRefresh(prev => {
        if (prev <= 1) {
          triggerLiveIngestionPatch();
          return typeof refreshInterval === "number" ? refreshInterval * 60 : 300;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [refreshInterval]);

  // Simulated Custom Live Ingestion Event (Phase 12)
  const triggerLiveIngestionPatch = () => {
    const time = new Date().toLocaleTimeString();
    
    // Choose one random record template and change values
    const templates = INITIAL_TRADE_DATA;
    const template = templates[Math.floor(Math.random() * templates.length)];
    
    const randomValIncrement = Math.round(Math.random() * 8000 + 4000);
    const simulatedInflow: TradeRecord = {
      ...template,
      Trade_Date: new Date().toISOString().split("T")[0],
      Quantity: template.Quantity + 24,
      Total_Value_USD: template.Total_Value_USD + randomValIncrement,
      Final_Landed_Cost: template.Final_Landed_Cost + Math.round(randomValIncrement * 1.12),
      Company: `Ingestion Node G_${Math.floor(Math.random() * 900 + 100)}`
    };

    setAllTradeData(prev => [simulatedInflow, ...prev]);
    setLastSyncedTime(time);
    addAuditLog("Live Ingestion Node", `Dispatched virtual custom cargo tracking: ${simulatedInflow.Company} - Value: ${formatUSD(simulatedInflow.Total_Value_USD * SCALE_MULTIPLIER)}`);
  };

  // Core Data filtering pipeline
  const filteredData = useMemo(() => {
    // If DrillDown tab is active and we have specific path selections, restrict records further to construct granular hierarchy
    let currentSet = allTradeData;

    if (activeTab === "DrillDown") {
      if (drillDownPath.country) {
        currentSet = currentSet.filter(r => r.Country === drillDownPath.country);
      }
      if (drillDownPath.company) {
        currentSet = currentSet.filter(r => r.Company === drillDownPath.company);
      }
      if (drillDownPath.product) {
        currentSet = currentSet.filter(r => r.Product === drillDownPath.product);
      }
    } else {
      currentSet = getFilteredData(allTradeData, filters, timelineRange);
    }

    return currentSet;
  }, [allTradeData, filters, timelineRange, activeTab, drillDownPath]);

  // Extract select slicer list options
  const slicerOptions = useMemo(() => {
    return getSlicerOptions(allTradeData);
  }, [allTradeData]);

  // Calc top-level metric states
  const kpis = useMemo(() => {
    return calculateKPIs(filteredData, allTradeData);
  }, [filteredData, allTradeData]);

  // Advanced operational analytics calculations
  const advancedAnalytics = useMemo(() => {
    return calculateAdvancedAnalytics(filteredData, allTradeData);
  }, [filteredData, allTradeData]);

  const handleSlicerChange = (key: keyof DashboardFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    addAuditLog("Changed Slicer Filter", `Updated "${key}" to values matching: [${value}]`);
  };

  const handleResetFilters = () => {
    setFilters({
      year: "All",
      tradeType: "All",
      country: "All",
      productCategory: "All",
      riskLevel: "All"
    });
    setTimelineRange(null);
    addAuditLog("Reset Filters", "Reverted all interactive metric slicers back to initial baseline global coverage.");
  };

  // Trade balance calculations for DrillDown navigation matrices
  const countriesDrillDownList = useMemo(() => {
    const list: { [key: string]: { value: number; count: number; exports: number; imports: number } } = {};
    allTradeData.forEach(r => {
      const v = r.Total_Value_USD * SCALE_MULTIPLIER;
      if (!list[r.Country]) {
        list[r.Country] = { value: 0, count: 0, exports: 0, imports: 0 };
      }
      list[r.Country].value += v;
      list[r.Country].count += 1;
      if (r.Trade_Type === "Export") list[r.Country].exports += v;
      else list[r.Country].imports += v;
    });
    return Object.entries(list).map(([name, obj]) => ({ name, ...obj }));
  }, [allTradeData]);

  const companiesDrillDownList = useMemo(() => {
    if (!drillDownPath.country) return [];
    const list: { [key: string]: { value: number; count: number; highRiskChance: number } } = {};
    
    allTradeData.filter(r => r.Country === drillDownPath.country).forEach(r => {
      const v = r.Total_Value_USD * SCALE_MULTIPLIER;
      if (!list[r.Company]) {
        list[r.Company] = { value: 0, count: 0, highRiskChance: 0 };
      }
      list[r.Company].value += v;
      list[r.Company].count += 1;
      if (r.Risk_Level === "High") list[r.Company].highRiskChance += 1;
    });
    return Object.entries(list).map(([name, obj]) => ({ name, ...obj }));
  }, [allTradeData, drillDownPath.country]);

  const productsDrillDownList = useMemo(() => {
    if (!drillDownPath.country || !drillDownPath.company) return [];
    const list: { [key: string]: { value: number; count: number; avgDuty: number } } = {};

    allTradeData
      .filter(r => r.Country === drillDownPath.country && r.Company === drillDownPath.company)
      .forEach(r => {
        const v = r.Total_Value_USD * SCALE_MULTIPLIER;
        if (!list[r.Product]) {
          list[r.Product] = { value: 0, count: 0, avgDuty: 0 };
        }
        list[r.Product].value += v;
        list[r.Product].count += 1;
        list[r.Product].avgDuty += (r.Customs_Duty * SCALE_MULTIPLIER);
      });
    return Object.entries(list).map(([name, obj]) => ({ name, ...obj }));
  }, [allTradeData, drillDownPath]);

  // Simulated export to physical Excel / CSV spreadsheet
  const handleExportCSV = () => {
    const headers = "Trade_Date,Country,Product,Product_Category,Company,Port,Trade_Type,Quantity,Unit_Price,Total_Value_USD,Freight_Cost,Insurance_Cost,Customs_Duty,Final_Landed_Cost,Risk_Level,Shipment_Status,Transport_Type\n";
    const rows = filteredData.map(r => 
      `"${r.Trade_Date}","${r.Country}","${r.Product}","${r.Product_Category}","${r.Company}","${r.Port}","${r.Trade_Type}",${r.Quantity},${r.Unit_Price},${r.Total_Value_USD * SCALE_MULTIPLIER},${r.Freight_Cost * SCALE_MULTIPLIER},${r.Insurance_Cost * SCALE_MULTIPLIER},${r.Customs_Duty * SCALE_MULTIPLIER},${r.Final_Landed_Cost * SCALE_MULTIPLIER},"${r.Risk_Level}","${r.Shipment_Status}","${r.Transport_Type}"`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Global_Trade_Enterprise_Report_${filters.year}_${filters.tradeType}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addAuditLog("Export Structured Report", `Triggered spreadsheet compilation. Exchanged ${filteredData.length} records.`);
  };

  const handlePrint = () => {
    addAuditLog("Run Campaign Print Dossier", "Dispatched Canvas rendering layout directly to physical paper format command.");
    window.print();
  };

  const tableData = useMemo(() => {
    if (!searchTerm) return filteredData;
    const term = searchTerm.toLowerCase();
    return filteredData.filter(r => 
      r.Country.toLowerCase().includes(term) ||
      r.Product.toLowerCase().includes(term) ||
      r.Company.toLowerCase().includes(term) ||
      r.Port.toLowerCase().includes(term) ||
      r.Trade_Type.toLowerCase().includes(term) ||
      r.Risk_Level.toLowerCase().includes(term)
    );
  }, [filteredData, searchTerm]);

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-[#0f172a] font-sans antialiased pb-12 transition-colors">
      
      {/* Top Professional Control Banner */}
      <header className="bg-[#0f172a] border-b border-slate-800 text-white py-3.5 px-6 sticky top-0 z-50 shadow-md print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600 rounded-lg text-white shadow shadow-blue-500/10">
              <Globe className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] uppercase font-bold tracking-widest text-[#6366f1] bg-[#6366f1]/10 px-1.5 py-0.5 rounded leading-none">Enterprise Level</span>
                <span className="text-[9px] uppercase font-bold tracking-widest text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded leading-none">v2.0 Stable</span>
              </div>
              <h1 className="text-base font-extrabold tracking-tight mt-1">Global Trade Intelligence Platform</h1>
              <p className="text-[10px] text-slate-400 font-mono">PwC & McKinsey Professional Customs & Logistical Decision-Support Matrix</p>
            </div>
          </div>

          {/* Workbench Controls & Canvas Toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-md border border-slate-800">
              <button
                onClick={() => setIsLockedCanvas(false)}
                className={`text-[10px] uppercase font-bold py-1 px-2.5 rounded transition cursor-pointer ${
                  !isLockedCanvas ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Responsive View
              </button>
              <button
                onClick={() => setIsLockedCanvas(true)}
                className={`text-[10px] uppercase font-bold py-1 px-2.5 rounded transition flex items-center gap-1 cursor-pointer ${
                  isLockedCanvas ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Maximize2 className="w-3 h-3" />
                Locked Presentation A4 Canvas
              </button>
            </div>

            {/* Scale adjustments */}
            {isLockedCanvas && (
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-md px-2 py-1 select-none">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Zoom:</span>
                <input 
                  type="range" 
                  min="0.5" 
                  max="1.2" 
                  step="0.05" 
                  value={zoomScale} 
                  onChange={(e) => setZoomScale(parseFloat(e.target.value))} 
                  className="w-16 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-[10px] font-mono text-slate-300">{(zoomScale * 100).toFixed(0)}%</span>
              </div>
            )}

            <div className="h-5 w-[1px] bg-slate-800 hidden md:block" />

            {/* Export & Print actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCSV}
                className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-[11px] font-extrabold uppercase py-1.5 px-3 rounded-md shadow flex items-center gap-1.5 transition cursor-pointer"
                title="Export current filtered trade records to Excel"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV Layout
              </button>
              <button
                onClick={handlePrint}
                className="bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-extrabold uppercase py-1.5 px-3 rounded-md shadow flex items-center gap-1.5 transition cursor-pointer"
                title="Print current canvas view to PDF dossier"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Dossier
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Heartbeat Status Bar (Phase 12) */}
      <section className="bg-slate-900 border-b border-slate-800 text-slate-400 py-1.5 px-6 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-[10px] gap-2 font-mono">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-bold">
              <span className={`w-2.5 h-2.5 rounded-full ${systemIsHealthy ? "bg-emerald-500 animate-ping" : "bg-rose-500 animate-ping"}`} />
              SYSTEM PORT STATE: {systemIsHealthy ? "LIVE ONLINE (OK)" : "CORRUPTED (ERROR)"}
            </span>
            <span>DATA FRESHNESS: UP TO DATE</span>
            <span>LAST INGESTED NODE: {lastSyncedTime}</span>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>AUTO HEARBEAT INGESTION:</span>
            <select
              value={refreshInterval}
              onChange={(e) => {
                const term = e.target.value;
                const nextVal = term === "Manual" ? "Manual" : parseInt(term);
                setRefreshInterval(nextVal as any);
                addAuditLog("Adjust Refresh Cycle", `Polled refresh rate configured to: ${term}`);
              }}
              className="bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-[9px] text-indigo-400 focus:outline-none"
            >
              <option value="Manual">Manual Trigger</option>
              <option value="5">Every 5 Min</option>
              <option value="15">Every 15 Min</option>
              <option value="30">Every 30 Min</option>
            </select>
            {refreshInterval !== "Manual" && (
              <span className="text-emerald-400 ml-1">Heartbeat countdown: {secondsUntilRefresh}s</span>
            )}
            <button
              onClick={triggerLiveIngestionPatch}
              title="Manually ingest fake sample shipment"
              className="p-1 px-1.5 rounded bg-slate-950/60 border border-slate-800 hover:text-white transition"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Canvas Workspace */}
      <main className="max-w-7xl mx-auto p-4 md:p-6">
        
        {/* Dynamic Scale Wrapper for A4 lock modes */}
        <div 
          className="transition-transform duration-300 origin-top"
          style={
            isLockedCanvas 
              ? {
                  transform: `scale(${zoomScale})`,
                  marginBottom: `calc((21cm * ${zoomScale}) - 21cm)`
                }
              : {}
          }
        >
          {/* Main Slate paper Container block */}
          <div 
            id="executive-canvas"
            className={`mx-auto font-sans relative flex flex-col gap-6 ${
              isLockedCanvas 
                ? "w-[29.7cm] h-[21cm] bg-[#f8fafc] overflow-y-auto border border-slate-350 rounded-lg p-[0.8cm]" 
                : "bg-[#f8fafc] border border-slate-200 rounded-xl p-5 shadow-sm"
            }`}
          >
            {/* Margins indicator lines */}
            {isLockedCanvas && (
              <div className="absolute top-0 bottom-0 left-0 right-[0.8cm] w-[2px] border-r border-[#e2e8f0]/40 pointer-events-none" />
            )}

            {/* ==================== UPPER PORTFOLIO METADATA ==================== */}
            <div className="border border-[#e2e8f0] rounded-xl p-4 bg-white shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-blue-600 mb-1">
                    <Ship className="w-5 h-5 text-indigo-500 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#0f172a]">Commercial Board of Directors Ledger</span>
                  </div>
                  <h2 className="text-[21px] font-black tracking-tight text-[#0f172a]">
                    Strategic International Trade Dashboard
                  </h2>
                  <p className="text-[11px] text-[#64748b] font-medium leading-relaxed max-w-2xl">
                    Executive-Level interactive control cockpit. Track trade balances, forecast quarterly shifts, build customizable custom governance rules, and run What-If geopolitical tariffs macros.
                  </p>
                </div>
                
                {/* Dynamic Data Quality overview ledger */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 grid grid-cols-5 gap-3 divide-x divide-slate-200 shrink-0 shadow-xs">
                  <div className="px-1 text-center">
                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Ledger Rows</span>
                    <span className="text-[10px] font-black text-slate-800 font-mono block mt-1">{filteredData.length}</span>
                  </div>
                  <div className="px-1 text-center">
                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Nations</span>
                    <span className="text-[10px] font-black text-slate-800 font-mono block mt-1">{advancedAnalytics.dataQuality.activeCountries}</span>
                  </div>
                  <div className="px-1 text-center">
                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Products</span>
                    <span className="text-[10px] font-black text-slate-800 font-mono block mt-1">{advancedAnalytics.dataQuality.activeProducts}</span>
                  </div>
                  <div className="px-1 text-center">
                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Corporates</span>
                    <span className="text-[10px] font-black text-slate-800 font-mono block mt-1">{advancedAnalytics.dataQuality.activeCompanies}</span>
                  </div>
                  <div className="px-1 text-center">
                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Ports</span>
                    <span className="text-[10px] font-black text-slate-800 font-mono block mt-1">{advancedAnalytics.dataQuality.activePorts}</span>
                  </div>
                </div>
              </div>

              {/* Core KPI highlights widget */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 border border-slate-250/50 p-2.5 rounded-lg">
                <KPICard 
                  title="Total Trade Turnover"
                  value={formatUSD(kpis.totalTradeValue)}
                  subtext="Merged ledger turnover"
                  highlightColor="bg-blue-600"
                  icon={<ArrowRightLeft className="w-4 h-4 text-blue-600" />}
                  trend={{ isPositive: kpis.growthPercent >= 0, val: `${Math.abs(kpis.growthPercent).toFixed(1)}% YoY` }}
                />

                <KPICard 
                  title="Portfolio Imports"
                  value={formatUSD(kpis.totalImports)}
                  subtext="Purchased freight values"
                  highlightColor="bg-sky-450"
                  icon={<Download className="w-4 h-4 text-sky-500" />}
                  trend={{ isPositive: kpis.totalImports > kpis.totalExports, val: `${((kpis.totalImports / (kpis.totalTradeValue || 1)) * 100).toFixed(0)}% quota` }}
                />

                <KPICard 
                  title="Portfolio Exports"
                  value={formatUSD(kpis.totalExports)}
                  subtext="Supplied global sales"
                  highlightColor="bg-emerald-500"
                  icon={<TrendingUp className="w-4 h-4 text-emerald-600" />}
                  trend={{ isPositive: kpis.totalExports > kpis.totalImports, val: `${((kpis.totalExports / (kpis.totalTradeValue || 1)) * 100).toFixed(0)}% quota` }}
                />

                <KPICard 
                  title="Net Trade Balance"
                  value={formatUSD(advancedAnalytics.tradeBalance.balance)}
                  subtext={advancedAnalytics.tradeBalance.isSurplus ? "Surplus Portfolio (فائض)" : "Deficit Portfolio (عجز)"}
                  highlightColor={advancedAnalytics.tradeBalance.isSurplus ? "bg-emerald-600" : "bg-red-600"}
                  icon={<Sparkle className="w-4 h-4 text-amber-500" />}
                  trend={{ isPositive: advancedAnalytics.tradeBalance.isSurplus, val: advancedAnalytics.tradeBalance.isSurplus ? "SURPLUS" : "DEFICIT" }}
                />
              </div>
            </div>

            {/* ==================== SIX-WAY INTERACTIVE TABS SYSTEM ==================== */}
            <div className="flex bg-slate-200 p-1 rounded-xl font-mono text-xs overflow-x-auto whitespace-nowrap scrollbar-none shadow-inner">
              {[
                { id: "Overview", label: "Executive Control Tower", color: "border-blue-500" },
                { id: "CoreAnalysis", label: "Strategic Core Analysis", color: "border-indigo-500" },
                { id: "Forecasting", label: "Advanced Forecast Lab", color: "border-emerald-500" },
                { id: "Logistics", label: "Operations & Profitability", color: "border-[#0284c7]" },
                { id: "DrillDown", label: "Multi-Level Drill Down", color: "border-amber-500" },
                { id: "Copilot", label: "Strategic AI Copilot", color: "border-purple-500" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    addAuditLog("Switch Tab Mode", `Selected analytical focus menu: ${tab.label}`);
                  }}
                  className={`flex-1 py-2 px-3 text-[10px] font-extrabold rounded-lg transition-all border-b-2 ${
                    activeTab === tab.id
                      ? "bg-slate-900 text-white shadow-xs " + tab.color
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-500/5 border-transparent"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ==================== TAB VIEW BRANCHES ==================== */}
            
            {/* TAB 1: EXECUTIVE CONTROL TOWER */}
            {activeTab === "Overview" && (
              <div className="space-y-6">
                {/* Calculated Composite Health Indexes (Phase 1) */}
                <ExecutiveControlTower 
                  analytics={advancedAnalytics} 
                  kpis={kpis}
                  isDarkMode={false} 
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Alert center notifications (Phase 2) */}
                  <AlertCenter 
                    analytics={advancedAnalytics} 
                    isDarkMode={false}
                    auditLogger={addAuditLog}
                  />

                  {/* Customizable custom business rules engine (Phase 3) */}
                  <BusinessRulesEngine 
                    analytics={advancedAnalytics} 
                    kpis={kpis} 
                    isDarkMode={false}
                    auditLogger={addAuditLog}
                  />
                </div>

                {/* Automated strategic storytelling memo briefing (Phase 11) */}
                <AutomatedStorytelling 
                  analytics={advancedAnalytics} 
                  kpis={kpis} 
                  isDarkMode={false}
                />
              </div>
            )}

            {/* TAB 2: STRATEGIC CORE ANALYSIS */}
            {activeTab === "CoreAnalysis" && (
              <div className="space-y-6">
                
                {/* Filter and limits drawer block */}
                <div className="border border-[#e2e8f0] rounded-xl p-4 bg-white shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <Database className="w-5 h-5 text-indigo-500" />
                      <div>
                        <h4 className="font-extrabold text-[#0f172a] text-xs uppercase">Operational Filter Slicers</h4>
                        <p className="text-[9px] text-slate-400 font-mono">Control countries, timeline offsets, types and risk rates</p>
                      </div>
                    </div>

                    {/* Top N list ranking values */}
                    <div className="inline-flex items-center bg-slate-50 border border-slate-200 rounded-md p-1 font-mono text-[9px]">
                      <span className="font-bold text-slate-500 px-1">Top N rows limit:</span>
                      <div className="flex rounded bg-slate-250 p-0.5">
                        {[5, 10, 20].map((num) => (
                          <button
                            key={num}
                            onClick={() => {
                              setTopN(num);
                              addAuditLog("Set Ranking Limit", `Top N rows limit updated to: ${num}`);
                            }}
                            className={`px-2 py-0.5 rounded font-black cursor-pointer text-[9px] ${
                              topN === num ? "bg-[#6366f1] text-white shadow-xs" : "text-slate-600"
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-center">
                    <div className="lg:col-span-1 border-r border-slate-100 pr-1.5">
                      <TimelineSlicer onRangeChange={setTimelineRange} />
                    </div>
                    <div className="lg:col-span-3">
                      <SlicersPanel 
                        filters={filters} 
                        onChange={handleSlicerChange}
                        onReset={handleResetFilters}
                        slicerOptions={slicerOptions}
                      />
                    </div>
                  </div>
                </div>

                {/* McKinsey Summary Narrative memo */}
                <ExecutiveAnalystPanel 
                  filteredData={filteredData} 
                  allData={allTradeData} 
                  filters={filters} 
                />

                {/* Dynamic Trend column bars charts */}
                <div className="p-4 rounded-xl border border-[#e2e8f0] bg-white gap-2 shadow-sm">
                  <h4 className="text-xs font-black uppercase text-slate-800 leading-none mb-3">Segment monthly Cargo flow comparison</h4>
                  <MonthlyTrendsChart data={filteredData} />
                </div>

                {/* Clustered layout analyses */}
                <CountryProductAnalysis analytics={advancedAnalytics} topN={topN} />
                <CompanyPortAnalysis analytics={advancedAnalytics} topN={topN} />
                <RiskSlicingPanel analytics={advancedAnalytics} />
                <ExecutiveInsightsPanel analytics={advancedAnalytics} />
                <BenchmarkPanel benchmarks={advancedAnalytics.benchmarks} />

              </div>
            )}

            {/* TAB 3: ADVANCED FORECAST LAB */}
            {activeTab === "Forecasting" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 animate-fade-in">
                  
                  {/* Exponential regression predictive forecast (Phase 5) */}
                  <ForecastCenter 
                    filteredData={filteredData} 
                    isDarkMode={false}
                  />

                  {/* Geopolitical Landed Cost Scenario Simulator (Phase 6) */}
                  <WhatIfSimulator 
                    analytics={advancedAnalytics} 
                    isDarkMode={false}
                    auditLogger={addAuditLog}
                  />

                </div>
              </div>
            )}

            {/* TAB 4: OPERATIONS & PROFITABILITY */}
            {activeTab === "Logistics" && (
              <div className="space-y-6">
                
                {/* Geographic clickable micro choropleth (Phase 9) */}
                <GeographicIntelligence 
                  analytics={advancedAnalytics} 
                  filteredData={filteredData} 
                  allData={allTradeData}
                  activeFilters={filters}
                  onCountrySelect={(name) => handleSlicerChange("country", name)}
                  isDarkMode={false}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* EBITDA profitability corporate intelligence (Phase 7) */}
                  <ProfitabilityIntelligence 
                    analytics={advancedAnalytics} 
                    filteredData={filteredData}
                    isDarkMode={false}
                  />

                  {/* Live SVG container fleet tracking map (Phase 8) */}
                  <SupplyChainCommandCenter 
                    analytics={advancedAnalytics} 
                    filteredData={filteredData}
                    isDarkMode={false}
                  />
                </div>

              </div>
            )}

            {/* TAB 5: STRATEGIC BOARDROOM COPILOT */}
            {activeTab === "Copilot" && (
              <div className="max-w-4xl mx-auto w-full">
                {/* Generative Interactive LLM Dialogue Module (Phase 10) */}
                <AiTradeCopilot 
                  analytics={advancedAnalytics} 
                  isDarkMode={false} 
                />
              </div>
            )}

            {/* TAB 6: MULTI-LEVEL HIERARCHICAL DRILL DOWN NAVIGATION */}
            {activeTab === "DrillDown" && (
              <div className="p-4 bg-white border border-[#e2e8f0] rounded-xl space-y-4">
                
                {/* Driller Breadcrumbs Navigation rail (Phase 4) */}
                <div className="flex items-center gap-1.5 p-2 bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-mono tracking-tight text-slate-500 overflow-x-auto whitespace-nowrap scrollbar-none">
                  <span className="font-bold block text-slate-400">Drill Path Breadcrumb:</span>
                  
                  {/* Level 1 bread */}
                  <button 
                    onClick={() => {
                      setDrillDownLevel("All");
                      setDrillDownPath({});
                      addAuditLog("Drill Down breadcrumb reset", "Rolled Hierarchical trace back to global limits");
                    }}
                    className={`hover:text-indigo-600 transition font-black ${drillDownLevel === "All" ? "text-indigo-600" : ""}`}
                  >
                    Global All ({countriesDrillDownList.length} Nations)
                  </button>

                  {/* Level 2 bread */}
                  {drillDownPath.country && (
                    <>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      <button 
                        onClick={() => {
                          setDrillDownLevel("Country");
                          setDrillDownPath(prev => ({ country: prev.country }));
                        }}
                        className={`hover:text-indigo-500 transition font-black ${drillDownLevel === "Country" ? "text-indigo-500 text-semibold" : ""}`}
                      >
                        Country: {drillDownPath.country}
                      </button>
                    </>
                  )}

                  {/* Level 3 bread */}
                  {drillDownPath.company && (
                    <>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      <button 
                        onClick={() => {
                          setDrillDownLevel("Company");
                          setDrillDownPath(prev => ({ country: prev.country, company: prev.company }));
                        }}
                        className={`hover:text-indigo-500 transition font-black ${drillDownLevel === "Company" ? "text-indigo-500 text-semibold" : ""}`}
                      >
                        Company: {drillDownPath.company}
                      </button>
                    </>
                  )}

                  {/* Level 4 bread */}
                  {drillDownPath.product && (
                    <>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-slate-800 text-semibold">Product Category: {drillDownPath.product}</span>
                    </>
                  )}
                </div>

                <div className="border-t border-slate-100 pt-3 text-right">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#f59e0b] flex items-center justify-end gap-1 font-mono">
                    <Layers className="w-3.5 h-3.5" />
                    Interactive Drill-Down Matrix
                  </span>
                  <h4 className="text-xs font-bold font-sans mt-0.5">Explore layered transaction dimensions</h4>
                </div>

                {/* Level 1 Grid: Countries LIST */}
                {drillDownLevel === "All" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    {countriesDrillDownList.map((country, idx) => (
                      <div key={idx} className="p-3 rounded-lg border border-slate-200 hover:border-indigo-400 transition flex flex-col justify-between">
                        <div>
                          <strong className="text-xs font-bold text-slate-800 font-sans block">{country.name}</strong>
                          <span className="text-[9px] font-mono text-slate-400 block mt-0.5">{country.count} transactions recorded</span>
                        </div>
                        <div className="mt-2.5 pt-2 border-t border-slate-100 flex justify-between items-center text-[10px] font-mono">
                          <strong className="text-indigo-600">{formatUSD(country.value)}</strong>
                          <button
                            onClick={() => {
                              setDrillDownPath({ country: country.name });
                              setDrillDownLevel("Country");
                              addAuditLog("Multi-Level drill-down applied", `Drilled into Country: ${country.name}`);
                            }}
                            className="bg-indigo-600 text-white rounded p-1 px-2 hover:bg-indigo-700 text-[8px] font-bold"
                          >
                            Drill Down
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Level 2 Grid: Companies LIST matching country */}
                {drillDownLevel === "Country" && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-700 mb-1">
                      Active Enterprise Entities in {drillDownPath.country}:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {companiesDrillDownList.map((company, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg border border-emerald-100 bg-emerald-50/10 flex flex-col justify-between">
                          <div>
                            <strong className="text-xs font-bold text-slate-700 block">{company.name}</strong>
                            <span className="text-[9px] font-mono text-slate-400">{company.count} cargos transported on line</span>
                          </div>
                          <div className="mt-3 flex justify-between items-center text-[10px] font-mono">
                            <strong className="text-slate-850">{formatUSD(company.value)}</strong>
                            <button
                              onClick={() => {
                                setDrillDownPath(prev => ({ ...prev, company: company.name }));
                                setDrillDownLevel("Company");
                                addAuditLog("Multi-Level drill-down applied", `Drilled from Country: ${drillDownPath.country} into Company: ${company.name}`);
                              }}
                              className="bg-emerald-600 text-white hover:bg-emerald-700 text-[8px] font-bold py-1 px-2 rounded"
                            >
                              Explore products
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Level 3 Grid: Products list matching country & company */}
                {drillDownLevel === "Company" && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-700">
                      Product Commodity segments carried on behalf of {drillDownPath.company} ({drillDownPath.country}):
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {productsDrillDownList.map((prod, idx) => (
                        <div key={idx} className="p-3 border border-sky-200 bg-sky-50/5 rounded-lg flex items-center justify-between">
                          <div>
                            <strong className="text-xs font-bold text-slate-800 block">{prod.name}</strong>
                            <span className="text-[9px] font-mono text-slate-400">Yield matches {prod.count} consignments</span>
                          </div>
                          <div className="text-right font-mono text-[10px] flex items-center gap-2">
                            <div>
                              <strong className="block text-indigo-600">{formatUSD(prod.value)}</strong>
                              <span className="text-[8px] text-slate-500 block">Levy: {formatUSD(prod.avgDuty)}</span>
                            </div>
                            <button
                              onClick={() => {
                                setDrillDownPath(prev => ({ ...prev, product: prod.name }));
                                setDrillDownLevel("Product");
                                addAuditLog("Multi-Level drill-down applied", `Trace drilled to product consignment level: ${prod.name}`);
                              }}
                              className="bg-sky-600 hover:bg-sky-700 text-white text-[8px] font-bold p-1 px-2 rounded"
                            >
                              Shipment list
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Level 4 LIST: shipments showing individual lines */}
                {drillDownLevel === "Product" && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-700">
                      Granular shipments corresponding to Cargo path ({drillDownPath.country} ➔ {drillDownPath.company} ➔ {drillDownPath.product}):
                    </div>
                    <div className="overflow-x-auto border border-slate-100 rounded-lg text-[10px]">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50 text-slate-500 font-mono text-[9px] uppercase border-b border-slate-205">
                            <th className="p-2">Trade Date</th>
                            <th className="p-2">Sea/Air Port</th>
                            <th className="p-2">Transit Voyage</th>
                            <th className="p-2 text-right">Value USD</th>
                            <th className="p-2 text-right">Customs Levy</th>
                            <th className="p-2 text-center">Threat</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredData.map((item, idx) => (
                            <tr key={idx} className="border-b hover:bg-slate-50 text-slate-650 font-medium">
                              <td className="p-2 font-mono">{item.Trade_Date}</td>
                              <td className="p-2 font-bold">{item.Port}</td>
                              <td className="p-2 whitespace-nowrap">
                                <span className="bg-slate-100 p-0.5 rounded px-1">{item.Transport_Type}</span>
                              </td>
                              <td className="p-2 text-right font-mono font-bold text-slate-800">{formatUSD(item.Total_Value_USD * SCALE_MULTIPLIER)}</td>
                              <td className="p-2 text-right font-mono text-amber-600">{formatUSD(item.Customs_Duty * SCALE_MULTIPLIER)}</td>
                              <td className="p-2 text-center">
                                <span className={`px-1.5 py-0.5 rounded text-[8px] font-black ${item.Risk_Level === "High" ? "bg-rose-50 text-rose-500" : "bg-emerald-50 text-emerald-500"}`}>
                                  {item.Risk_Level}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>
            )}

          </div>
        </div>

        {/* Corporate Governance Audit Trail Ledger panel (Phase 14) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 print:hidden">
          
          {/* Main Transactional table */}
          <div className="col-span-1 lg:col-span-8 bg-white border border-slate-250 rounded-xl p-4 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-1.5 mb-1 text-slate-700">
                    <Table className="w-4 h-4 text-[#6366f1]" />
                    <h3 className="font-extrabold text-sm uppercase">Fact_Trade Core Transaction Ledger</h3>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Real-time transactional audit table filtered dynamically from active slicers
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Query country, product, entity..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8 pr-3 py-1.5 text-xs font-semibold bg-slate-50 rounded-md border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition w-56 placeholder-slate-400 text-slate-700 font-sans"
                    />
                  </div>

                  <button
                    onClick={() => setShowRawTable(!showRawTable)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-1.5 px-3 rounded-md transition flex items-center gap-1.5 border border-slate-200 cursor-pointer"
                  >
                    {showRawTable ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                    {showRawTable ? "Fold Ledger" : `Examine Raw Ledger rows (${filteredData.length})`}
                  </button>
                </div>
              </div>

              {showRawTable ? (
                <div className="overflow-x-auto border border-slate-100 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-250 text-slate-700 font-extrabold tracking-wide uppercase">
                        <th className="p-3">Trade Date</th>
                        <th className="p-3">Country</th>
                        <th className="p-3">Commodity Segment</th>
                        <th className="p-3">Logistics Entity</th>
                        <th className="p-3">Sea/Air Port</th>
                        <th className="p-3">Type</th>
                        <th className="p-3 text-right">Raw Total USD</th>
                        <th className="p-3 text-right">Landed Cost USD</th>
                        <th className="p-3 text-center">Status</th>
                        <th className="p-3 text-center">Threat</th>
                        <th className="p-3 text-center">Voyage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tableData.length > 0 ? (
                        tableData.map((record, index) => {
                          const scaledValue = record.Total_Value_USD * SCALE_MULTIPLIER;
                          const scaledLanded = record.Final_Landed_Cost * SCALE_MULTIPLIER;
                          return (
                            <tr key={index} className="hover:bg-slate-50/80 transition-colors text-slate-700 font-medium">
                              <td className="p-3 font-mono text-slate-500">{record.Trade_Date}</td>
                              <td className="p-3 font-extrabold text-[#0f172a]">{record.Country}</td>
                              <td className="p-3">
                                <span className="block font-bold">{record.Product}</span>
                                <span className="text-[10px] text-slate-400 block font-mono font-medium">{record.Product_Category}</span>
                              </td>
                              <td className="p-3 font-mono text-slate-500">{record.Company}</td>
                              <td className="p-3 text-slate-650 font-bold">{record.Port}</td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                  record.Trade_Type === "Export" 
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-150" 
                                    : "bg-sky-50 text-sky-700 border border-sky-150"
                                }`}>
                                  {record.Trade_Type}
                                </span>
                              </td>
                              <td className="p-3 text-right font-mono font-black text-slate-800">{formatUSD(scaledValue)}</td>
                              <td className="p-3 text-right font-mono font-black text-blue-900">{formatUSD(scaledLanded)}</td>
                              <td className="p-3 text-center">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  record.Shipment_Status === "Completed" 
                                    ? "bg-green-50 text-green-700" 
                                    : record.Shipment_Status === "In Transit"
                                    ? "bg-blue-50 text-blue-700"
                                    : "bg-amber-50 text-amber-700"
                                }`}>
                                  {record.Shipment_Status}
                                </span>
                              </td>
                              <td className="p-3 text-center">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                                  record.Risk_Level === "High" 
                                    ? "bg-red-50 text-red-600 border border-red-150 animate-pulse" 
                                    : record.Risk_Level === "Medium"
                                    ? "bg-amber-50 text-amber-600 border border-amber-100"
                                    : "bg-green-50 text-green-600 border border-green-150"
                                }`}>
                                  {record.Risk_Level}
                                </span>
                              </td>
                              <td className="p-3 text-center">
                                <span className="text-[10px] text-slate-650 bg-slate-100 border border-slate-205 p-1 px-1.5 rounded font-mono font-bold uppercase">
                                  {record.Transport_Type}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={11} className="p-12 text-center text-slate-400 font-bold italic">
                            No transactions found matching query parameters
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div 
                  className="bg-slate-50 p-6 rounded-xl text-center border-2 border-dashed border-slate-200 cursor-pointer hover:bg-slate-100/50 hover:border-slate-300 transition-all font-medium"
                  onClick={() => setShowRawTable(true)}
                >
                  <Table className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-extrabold text-slate-600">Open full transaction rows matrix ledger for deeper research</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">Filtering matches {filteredData.length} active trade entries in memory</p>
                </div>
              )}
            </div>
          </div>

          {/* Compliance Governance & Audit Trail table panel (Phase 14) */}
          <div className="col-span-1 lg:col-span-4 bg-white border border-slate-250 rounded-xl p-4 shadow-sm flex flex-col">
            <div className="flex items-center gap-1.5 mb-2 pb-2 border-b border-slate-100 text-slate-800">
              <Shield className="w-4 h-4 text-emerald-600" />
              <h3 className="font-extrabold text-xs uppercase">Corporate Compliance & Audit Ledger</h3>
            </div>
            
            <p className="text-[9px] text-slate-400 mb-3 font-semibold leading-normal font-sans">
              Real-time transaction trace records compiled for SOX, GDPR juri-analytical review guidelines.
            </p>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[224px]">
              {auditLogs.map((log, idx) => (
                <div key={idx} className="p-2 rounded bg-slate-50 border border-slate-150 font-mono text-[9px] text-slate-600 leading-normal">
                  <div className="flex justify-between items-center border-b border-slate-200/60 pb-1 mb-1">
                    <span className="text-[#3b82f6] font-bold">{log.timestamp}</span>
                    <span className="text-[8px] bg-indigo-50 text-indigo-700 px-1 rounded truncate max-w-[130px]" title={log.userEmail}>
                      {log.userEmail}
                    </span>
                  </div>
                  
                  <strong className="block text-slate-800 dark:text-slate-900 border-b border-dashed border-slate-200 pb-0.5 mb-0.5">
                    Action: {log.action}
                  </strong>
                  <span className="text-slate-500 font-sans">{log.details}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
