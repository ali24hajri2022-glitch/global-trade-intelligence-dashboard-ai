import { useState } from "react";
import { 
  Sparkles, 
  Lightbulb, 
  Play, 
  Send, 
  Loader2, 
  FileText, 
  ChevronRight, 
  AlertCircle
} from "lucide-react";
import { AdvancedAnalyticsResult } from "../types";
import { formatUSD } from "../utils";

interface ExecutiveInsightsPanelProps {
  analytics: AdvancedAnalyticsResult;
}

export default function ExecutiveInsightsPanel({ analytics }: ExecutiveInsightsPanelProps) {
  const [customPrompt, setCustomPrompt] = useState<string>("");
  const [aiReport, setAiReport] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const handleGenerateReport = async () => {
    setLoading(true);
    setErrorMsg("");
    setAiReport("");
    
    // Package analytical state to feed into the generative proxy
    const metricsSummary = {
      totalTrade: formatUSD(analytics.yoy.total.year2025 + analytics.yoy.total.year2024),
      totalExports: formatUSD(analytics.yoy.exports.year2025 + analytics.yoy.exports.year2024),
      totalImports: formatUSD(analytics.yoy.imports.year2025 + analytics.yoy.imports.year2024),
      tradeBalance: formatUSD(analytics.tradeBalance.balance),
      balanceState: analytics.tradeBalance.isSurplus ? "Surplus (فائض تجاري)" : "Deficit (عجز تجاري)",
      riskRate: `${analytics.riskIntelligence.highRiskPercent.toFixed(1)}%`,
      highRiskTransactionsCount: analytics.riskIntelligence.highRiskCount,
      topCongestedPort: analytics.portAnalytics.sort((a,b) => b.totalValue - a.totalValue)[0]?.portName || "No Data",
      activeCountriesCount: analytics.dataQuality.activeCountries,
      topGainerCountry: analytics.gainers.countries[0]?.name || "No Data",
      topProductCat: analytics.gainers.products[0]?.name || "No Data"
    };

    try {
      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          metricsSummary,
          prompt: customPrompt
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const data = await response.json();
      if (data.error) {
        setErrorMsg(data.error);
      } else {
        setAiReport(data.report);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to communicate with full-stack analytics server: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  // Safe manual markdown renderer helper to replace simple headings / lists to prevent tsc failures
  const renderMarkdown = (text: string) => {
    if (!text) return null;
    return text.split("\n").map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("###")) {
        return <h5 key={idx} className="text-xs font-black text-slate-800 mt-4 mb-2 tracking-wide border-l-2 border-blue-500 pl-2 uppercase">{trimmed.replace("###", "")}</h5>;
      }
      if (trimmed.startsWith("####")) {
        return <h6 key={idx} className="text-[10px] font-black text-blue-800 mt-3 mb-1 uppercase font-mono">{trimmed.replace("####", "")}</h6>;
      }
      if (trimmed.startsWith("##")) {
        return <h4 key={idx} className="text-sm font-extrabold text-[#0f172a] mt-5 mb-2.5 tracking-tight border-b pb-1 border-slate-200">{trimmed.replace("##", "")}</h4>;
      }
      if (trimmed.startsWith("#")) {
        return <h3 key={idx} className="text-base font-black text-slate-900 mt-6 mb-4 tracking-tight">{trimmed.replace("#", "")}</h3>;
      }
      if (trimmed.startsWith("*") || trimmed.startsWith("-")) {
        return <li key={idx} className="text-xs text-slate-600 list-disc ml-5 my-1 font-medium">{trimmed.substring(1).trim()}</li>;
      }
      if (trimmed === "") {
        return <div key={idx} className="h-2" />;
      }
      return <p key={idx} className="text-xs text-slate-600 leading-relaxed my-1.5 font-medium">{trimmed}</p>;
    });
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Automated Structured Real-time Insights (Item 12 / Section 7) */}
      <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 shadow-sm hover:shadow-md transition">
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          <div>
            <h3 className="text-sm font-extrabold text-[#0f172a] uppercase tracking-wide">Automated Operational Insights (ملاحظات تلقائية واستخلاص الرؤى)</h3>
            <p className="text-[10px] text-slate-400 font-mono">Real-time analytical trends extracted dynamically according to slider subsets</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analytics.insights.map((insight, idx) => (
            <div 
              key={idx} 
              className="bg-slate-50 border-r-4 border-r-blue-600 rounded-l p-3 text-xs text-right text-slate-800 font-medium leading-relaxed shadow-sm transition hover:scale-[1.01]"
              style={{ direction: "rtl", fontFamily: "Segoe UI, sans-serif" }}
            >
              <div className="flex items-center gap-1.5 justify-start mb-1 text-slate-400">
                <ChevronRight className="w-4 h-4 text-blue-500 rotate-180" />
                <span className="text-[9px] font-bold font-mono uppercase">ملاحظة ذكية #{idx + 1}</span>
              </div>
              <div>{insight}</div>
            </div>
          ))}
          {analytics.insights.length === 0 && (
            <div className="col-span-2 text-xs text-slate-400 text-center py-6 italic">
              No real-time insights calculated under selected criteria.
            </div>
          )}
        </div>
      </div>

      {/* 2. Interactive Generative AI Report Module */}
      <div className="bg-[#0f172a] text-white rounded-xl p-5 shadow-lg relative overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-0 bottom-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-lg text-white shadow-md">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-wide">Enterprise Strategic AI Report Workspace</h3>
              <p className="text-[10px] text-slate-450 font-mono">Powered by Google Gemini 3.5 Flash server pipelines</p>
            </div>
          </div>
          <span className="text-[9px] uppercase tracking-widest bg-blue-950 text-blue-400 border border-blue-900/50 px-2.5 py-1 rounded font-mono font-bold">
            PRO NATIVE ANALYST
          </span>
        </div>

        {/* Dynamic Query Prompt Input */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 mb-5 space-y-3">
          <div className="text-xs font-bold text-slate-300">
            Enterprise Scenario Query (إخضاع التحليل لسيناريو تجاري مخصص):
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g., Analyze the supply chain impact if tariffs on China semiconductors double in 2026..."
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-md py-2 px-3 text-xs font-medium text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              onClick={handleGenerateReport}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-slate-800 text-white text-xs font-black px-4 rounded-md transition flex items-center gap-1.5 cursor-pointer"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              {loading ? "Processing..." : "Generate AI Memo"}
            </button>
          </div>
          <p className="text-[9px] text-slate-500 font-mono">
            Default scenario runs standard macroeconomic portfolio diagnostic models if empty.
          </p>
        </div>

        {/* Generative Memorandum Document Area */}
        {(aiReport || loading || errorMsg) && (
          <div className="bg-white text-slate-900 rounded-lg p-6 shadow-2xl relative overflow-hidden border border-slate-200">
            
            {/* Elegant Advisor Letterhead */}
            <div className="border-b-2 border-slate-800 pb-4 mb-4 flex justify-between items-start">
              <div>
                <div className="text-[13px] font-black tracking-widest text-[#0f172a] uppercase font-serif">McKinsey Regional Advisory Group</div>
                <div className="text-[9px] text-slate-400 uppercase tracking-widest font-mono mt-0.5">Macroeconomic Portfolio Performance Memorandum</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-extrabold text-[#0f172a] font-serif">BOARD DIRECTIVE REPORT</div>
                <div className="text-[9px] text-slate-400 font-mono mt-0.5">STATUS: PROVISIONAL</div>
              </div>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="bg-red-50 border border-red-200 rounded p-4 flex items-start gap-2 text-red-800 my-4">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-bold block">Advisory Connection Failure:</span>
                  {errorMsg}
                </div>
              </div>
            )}

            {/* Loading placeholder */}
            {loading && (
              <div className="py-12 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                <span className="text-xs font-bold text-slate-500">Retrieving strategic directives from McKinsey macroeconomic engines...</span>
              </div>
            )}

            {/* Render report content */}
            {aiReport && (
              <div className="font-sans max-w-none prose prose-sm">
                {renderMarkdown(aiReport)}
              </div>
            )}
            
            {/* Elegant Letter Footer */}
            {aiReport && (
              <div className="border-t border-slate-200 pt-4 mt-6 flex justify-between items-center text-[9px] text-slate-400 font-mono font-medium">
                <span>© McKinsey Regional Analyst Platform</span>
                <span>Generated via Google Gemini 3.5 Active Cloud</span>
              </div>
            )}

          </div>
        )}

      </div>

    </div>
  );
}
