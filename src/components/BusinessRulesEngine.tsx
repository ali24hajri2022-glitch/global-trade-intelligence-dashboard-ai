import React, { useState, useMemo } from "react";
import { 
  FileCode, 
  Plus, 
  Trash2, 
  Play, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  History,
  ToggleLeft,
  ToggleRight
} from "lucide-react";
import { CustomRule, RuleLog, AdvancedAnalyticsResult, KPIStats } from "../types";

interface BusinessRulesEngineProps {
  analytics: AdvancedAnalyticsResult;
  kpis: KPIStats;
  isDarkMode?: boolean;
  auditLogger?: (action: string, details: string) => void;
}

export default function BusinessRulesEngine({
  analytics,
  kpis,
  isDarkMode = false,
  auditLogger
}: BusinessRulesEngineProps) {
  // Pre-configured commercial policy rules (Phase 3)
  const [rules, setRules] = useState<CustomRule[]>([
    {
      id: "rule-1",
      name: "حراسة سقف الرسوم ونشاط الشحنات المزدحمة",
      metric: "congestion",
      operator: ">",
      threshold: 80,
      type: "critical",
      isActive: true,
      createdAt: "2026-05-18"
    },
    {
      id: "rule-2",
      name: "إنذار عتبة حمولة المخاطر الجمركية وسلسلة التوريد",
      metric: "riskRate",
      operator: ">",
      threshold: 11,
      type: "warning",
      isActive: true,
      createdAt: "2026-05-22"
    },
    {
      id: "rule-3",
      name: "حراسة الميزان التجاري الهيكلي السلبي",
      metric: "tradeBalance",
      operator: "<",
      threshold: 1000000000, // $1B
      type: "info",
      isActive: false,
      createdAt: "2026-05-25"
    }
  ]);

  // Form State for creating a new custom rule
  const [newRule, setNewRule] = useState<{
    name: string;
    metric: "congestion" | "riskRate" | "tradeBalance" | "freightCostPercentage" | "delaysCount";
    operator: ">" | "<" | "==";
    threshold: number;
    type: "critical" | "warning" | "info";
  }>({
    name: "",
    metric: "congestion",
    operator: ">",
    threshold: 75,
    type: "warning"
  });

  // Keep a mock history of business rule execution runs
  const [logs, setLogs] = useState<RuleLog[]>([
    {
      timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
      ruleName: "حراسة سقف الرسوم ونشاط الشحنات المزدحمة",
      evaluatedValue: 82,
      threshold: 80,
      status: "Triggered"
    },
    {
      timestamp: new Date(Date.now() - 7200000).toLocaleTimeString(),
      ruleName: "إنذار عتبة حمولة المخاطر الجمركية وسلسلة التوريد",
      evaluatedValue: 14.5,
      threshold: 11,
      status: "Triggered"
    },
    {
      timestamp: new Date(Date.now() - 10800000).toLocaleTimeString(),
      ruleName: "حراسة الميزان التجاري الهيكلي السلبي",
      evaluatedValue: 1450000000,
      threshold: 1000000000,
      status: "Passed"
    }
  ]);

  // Compile Metric accessor values instantly
  const getMetricValue = (metric: string): number => {
    switch (metric) {
      case "congestion":
        // Average port capacity
        const ports = analytics.portAnalytics;
        return Math.round(ports.reduce((sum, p) => sum + p.capacityLevel, 0) / (ports.length || 1));
      case "riskRate":
        return parseFloat(analytics.riskIntelligence.highRiskPercent.toFixed(1));
      case "tradeBalance":
        return analytics.tradeBalance.balance;
      case "freightCostPercentage":
        return parseFloat(analytics.freightCost.freightPercentOfTrade.toFixed(1));
      case "delaysCount":
        return analytics.shipmentPerformance.delayedCount;
      default:
        return 0;
    }
  };

  // Evaluate single rule trigger criteria
  const evaluateRule = (rule: CustomRule, val: number): "Triggered" | "Passed" => {
    if (rule.operator === ">" && val > rule.threshold) return "Triggered";
    if (rule.operator === "<" && val < rule.threshold) return "Triggered";
    if (rule.operator === "==" && val === rule.threshold) return "Triggered";
    return "Passed";
  };

  // Trigger evaluation execution manually (Compile the engine)
  const [isCompiling, setIsCompiling] = useState(false);
  const runEngine = () => {
    setIsCompiling(true);
    setTimeout(() => {
      setIsCompiling(false);
      const time = new Date().toLocaleTimeString();
      const nextLogs: RuleLog[] = [];

      rules.forEach(rule => {
        if (!rule.isActive) return;
        const val = getMetricValue(rule.metric);
        const status = evaluateRule(rule, val);
        nextLogs.push({
          timestamp: time,
          ruleName: rule.name,
          evaluatedValue: val,
          threshold: rule.threshold,
          status
        });
      });

      setLogs(prev => [...nextLogs, ...prev].slice(0, 50));
      if (auditLogger) {
        auditLogger("Run Business Engine", `Executed compile scan over ${rules.length} custom directives manually.`);
      }
    }, 600);
  };

  // Toggle Rule Status (On / Off)
  const toggleRuleActive = (id: string) => {
    setRules(prev => prev.map(r => {
      if (r.id === id) {
        const nextState = !r.isActive;
        if (auditLogger) {
          auditLogger("Toggle Custom Policy", `Rule policies: ${r.name} status updated to ${nextState}`);
        }
        return { ...r, isActive: nextState };
      }
      return r;
    }));
  };

  // Add rule
  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRule.name.trim()) return;

    const r: CustomRule = {
      id: `rule-${Date.now()}`,
      name: newRule.name,
      metric: newRule.metric,
      operator: newRule.operator,
      threshold: newRule.threshold,
      type: newRule.type,
      isActive: true,
      createdAt: new Date().toISOString().split("T")[0]
    };

    setRules(prev => [...prev, r]);
    setNewRule(prev => ({ ...prev, name: "", threshold: 75 }));
    if (auditLogger) {
      auditLogger("Create Policy Directive", `New custom business rule initialized: "${r.name}" constraining (${r.metric})`);
    }
  };

  // Delete rule
  const handleDeleteRule = (id: string) => {
    setRules(prev => prev.filter(r => r.id !== id));
    if (auditLogger) {
      auditLogger("Remove Policy Directive", `Custom constraint rule ID: ${id} deleted.`);
    }
  };

  return (
    <div className={`p-4 rounded-xl border ${
      isDarkMode 
        ? "bg-slate-900 border-slate-800 text-slate-100" 
        : "bg-white border-slate-100 text-slate-800"
    } shadow-sm overflow-hidden flex flex-col h-[400px]`}>
      
      {/* Upper header */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-700/10 mb-3">
        <div className="flex items-center gap-2">
          <FileCode className="w-5 h-5 text-indigo-500" />
          <div>
            <h3 className="text-sm font-bold font-sans">Custom Business Rules Engine</h3>
            <p className="text-[10px] text-slate-500 font-mono">Custom Policy Compilation Tool</p>
          </div>
        </div>

        {/* Compile trigger button */}
        <button
          onClick={runEngine}
          disabled={isCompiling}
          className={`p-1.5 px-3 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition ${
            isCompiling ? "opacity-65" : "hover:scale-105"
          } ${
            isDarkMode 
              ? "bg-[#6366f1] text-white hover:bg-indigo-600" 
              : "bg-indigo-50 border border-indigo-150 text-indigo-700 hover:bg-indigo-100"
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isCompiling ? "animate-spin" : ""}`} />
          {isCompiling ? "Compiling..." : "Evaluate Rules"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        
        {/* Left Side: Create / Form */}
        <div className="col-span-1 lg:col-span-4 flex flex-col justify-between">
          <form onSubmit={handleAddRule} className="space-y-2 text-xs font-sans">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Add Governance Rule</span>
            
            {/* Rule Name */}
            <div>
              <label className="block text-[10px] font-mono text-slate-500 mb-1">Rule Policy Label Name (Arabic/English)</label>
              <input
                type="text"
                placeholder="e.g., عتبة ازدحام مرفأ دبي الجمركي"
                value={newRule.name}
                onChange={(e) => setNewRule(prev => ({ ...prev, name: e.target.value }))}
                className={`w-full p-2 text-xs rounded-md border focus:outline-none focus:border-[#6366f1] text-right font-sans ${
                  isDarkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              />
            </div>

            {/* Metric Dropdown */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 mb-1">Constraint Property</label>
                <select
                  value={newRule.metric}
                  onChange={(e) => {
                    const met = e.target.value as any;
                    let defThresh = 75;
                    if (met === "delaysCount") defThresh = 5;
                    if (met === "riskRate") defThresh = 12;
                    setNewRule(prev => ({ ...prev, metric: met, threshold: defThresh }));
                  }}
                  className={`w-full p-1.5 text-xs rounded-md border focus:outline-none focus:border-[#6366f1] ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                  }`}
                >
                  <option value="congestion">Congestion Max</option>
                  <option value="riskRate">Risk Ratio Max</option>
                  <option value="tradeBalance">Trade Deficit</option>
                  <option value="freightCostPercentage">Freight Overhead</option>
                  <option value="delaysCount">Delays Max</option>
                </select>
              </div>

              {/* Operator */}
              <div>
                <label className="block text-[10px] font-mono text-slate-500 mb-1">Criteria Operator</label>
                <select
                  value={newRule.operator}
                  onChange={(e) => setNewRule(prev => ({ ...prev, operator: e.target.value as any }))}
                  className={`w-full p-1.5 text-xs rounded-md border focus:outline-none focus:border-[#6366f1] ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                  }`}
                >
                  <option value=">">&gt; (Greater)</option>
                  <option value="<">&lt; (Less)</option>
                  <option value="==">== (Equals)</option>
                </select>
              </div>
            </div>

            {/* Threshold and Severity */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 mb-1">Value Threshold</label>
                <input
                  type="number"
                  value={newRule.threshold}
                  onChange={(e) => setNewRule(prev => ({ ...prev, threshold: parseFloat(e.target.value) || 0 }))}
                  className={`w-full p-1.5 text-xs rounded-md border focus:outline-none focus:border-[#6366f1] ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                  }`}
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 mb-1">Log Bulletin</label>
                <select
                  value={newRule.type}
                  onChange={(e) => setNewRule(prev => ({ ...prev, type: e.target.value as any }))}
                  className={`w-full p-1.5 text-xs rounded-md border focus:outline-none focus:border-[#6366f1] ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                  }`}
                >
                  <option value="critical">Critical Alarm</option>
                  <option value="warning">Warning Node</option>
                  <option value="info">Info Advisory</option>
                </select>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full mt-2 p-1 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md flex items-center justify-center gap-1 font-bold tracking-tight text-xs py-2 transition"
            >
              <Plus className="w-4 h-4" />
              Compile Rule Policy
            </button>
          </form>
        </div>

        {/* Center/Right: List & Execution Logs */}
        <div className="col-span-1 lg:col-span-8 flex flex-col md:grid md:grid-cols-2 gap-3 min-h-0">
          
          {/* Rules List View */}
          <div className="flex flex-col min-h-0 p-2.5 rounded-lg border bg-slate-500/5 border-slate-700/10">
            <span className="text-[10px] mb-2 font-bold text-slate-500 uppercase tracking-widest font-mono">Active Policy directives</span>
            
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {rules.length === 0 ? (
                <div className="h-full flex justify-center items-center text-slate-400 font-mono text-xs">
                  No active policies defined.
                </div>
              ) : (
                rules.map((rule) => {
                  const isCritical = rule.type === "critical";
                  const isWarning = rule.type === "warning";
                  let tagBg = "text-blue-500 bg-blue-500/10";
                  if (isCritical) tagBg = "text-rose-500 bg-rose-500/10";
                  else if (isWarning) tagBg = "text-amber-500 bg-amber-500/10";

                  return (
                    <div 
                      key={rule.id}
                      className={`p-2 rounded-md border text-xs flex justify-between items-start ${
                        rule.isActive ? "border-slate-400/20 shadow-xs" : "border-slate-200/5 brightness-75 bg-slate-500/5"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                          <span className={`text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded ${tagBg}`}>
                            {rule.type.toUpperCase()}
                          </span>
                          <span className="text-[9px] text-slate-500 font-mono">Metric: {rule.metric}</span>
                        </div>
                        <h4 className="font-semibold text-slate-900 dark:text-slate-100 font-sans leading-tight text-right truncate" title={rule.name}>
                          {rule.name}
                        </h4>
                        <div className="text-[9px] font-mono text-[#6366f1] mt-1">
                          Logic: {rule.metric} {rule.operator} {rule.threshold}
                        </div>
                      </div>

                      {/* Power toggles / delete */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleRuleActive(rule.id)}
                          className="p-1 rounded text-slate-400 hover:text-slate-200"
                        >
                          {rule.isActive ? (
                            <ToggleRight className="w-5 h-5 text-indigo-500" />
                          ) : (
                            <ToggleLeft className="w-5 h-5 text-slate-400" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteRule(rule.id)}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Rules evaluation run history */}
          <div className="flex flex-col min-h-0 p-2.5 rounded-lg border bg-slate-500/5 border-slate-700/10">
            <span className="text-[10px] mb-2 font-bold text-slate-500 uppercase tracking-widest font-mono flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" />
              Policy Execution Log History
            </span>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-mono text-[9px]">
              {logs.map((log, idx) => {
                const isTriggered = log.status === "Triggered";
                return (
                  <div 
                    key={idx}
                    className={`p-1.5 rounded-md border flex justify-between items-start ${
                      isTriggered 
                        ? "bg-rose-500/5 border-rose-500/15 text-rose-300"
                        : "bg-emerald-500/5 border-emerald-500/15 text-slate-300 dark:text-slate-400"
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-1.5">
                      <div className="flex items-center gap-1">
                        <span className="text-[8px] text-slate-500 font-semibold">{log.timestamp}</span>
                        <strong className="truncate max-w-[124px] dark:text-slate-300 block text-right font-sans">{log.ruleName}</strong>
                      </div>
                      <p className="mt-0.5 font-sans leading-none text-[8px] text-slate-500">
                        Result: Value was {log.evaluatedValue} vs threshold {log.threshold}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      {isTriggered ? (
                        <>
                          <XCircle className="w-3 h-3 text-rose-500" />
                          <span className="text-rose-500 font-extrabold text-[8px]">TRIGGERED</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-3 h-3 text-emerald-500" />
                          <span className="text-emerald-500 font-extrabold text-[8px]">PASSED</span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
