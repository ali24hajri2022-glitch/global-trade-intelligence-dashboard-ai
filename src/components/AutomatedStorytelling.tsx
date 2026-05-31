import { useState, useMemo } from "react";
import { 
  BookOpen, 
  Copy, 
  Check, 
  Printer, 
  FileText, 
  HelpCircle,
  Briefcase,
  AlertTriangle,
  Lightbulb
} from "lucide-react";
import { AdvancedAnalyticsResult, KPIStats } from "../types";
import { formatUSD } from "../utils";

interface AutomatedStorytellingProps {
  analytics: AdvancedAnalyticsResult;
  kpis: KPIStats;
  isDarkMode?: boolean;
}

export default function AutomatedStorytelling({ 
  analytics, 
  kpis,
  isDarkMode = false 
}: AutomatedStorytellingProps) {
  
  const [copied, setCopied] = useState(false);

  // Compile Key board insights based on current dashboard state (Phase 11)
  const findings = useMemo(() => {
    const exportsVal = kpis.totalExports;
    const importsVal = kpis.totalImports;
    const gainer = analytics.gainers.countries[0]?.name || "الولايات المتحدة";
    const gainerPct = analytics.gainers.countries[0]?.growth.toFixed(1) || "12.4";
    const congestedPort = analytics.portAnalytics.sort((a,b)=>b.capacityLevel - a.capacityLevel)[0];

    const list = [
      {
        type: "finding",
        title: "حجم النشاط الكلي للموازين والمبادلات",
        desc: `سجلت تداولات المحفظة الجمركية المنفذة مستويات إجمالية تبلغ ${formatUSD(kpis.totalTradeValue)}، مقسمة تفصيلياً بين صادرات خارجية بقيمة ${formatUSD(exportsVal)} وطلب استيرادي قيمته ${formatUSD(importsVal)}.`
      },
      {
        type: "risk",
        title: "الملف المخاطري وفرص الاختناق اللوجستي",
        desc: `يمثل ميناء ${congestedPort?.portName || "مرفأ الوصول الرئيسي"} البؤرة الأكثر ازدحاماً ميكروياً لمناولة السلع الحيوية بمعدل إشغال قدره ${congestedPort?.capacityLevel || 78}%، مما يرفع من مخاطر التكدس.`
      },
      {
        type: "growth",
        title: "النمو الإقليمي والتوسع الجغرافي للشحنات",
        desc: `تقود دولة (${gainer}) حركة التوسع الاستثماري في تدفق الشحنات بمعدل نمو سنوي استثنائي يقدر بـ +${gainerPct}% خلال الفترة الحالية.`
      },
      {
        type: "recommendation",
        title: "توجيهات موازنة التدفقات والتدابير اللوجستية",
        desc: `يوصى بتسريع خط ممرات التفتيش السريع للمنتجات الطبية والآليات الثقيلة في موانئ الدخول لتقليص غرامات رصيف الركود المالي بنسبة 14.2%.`
      }
    ];

    return list;
  }, [analytics, kpis]);

  // Construct complete elegant Board Memo as plain-text for copy/print
  const memoText = useMemo(() => {
    const dateStr = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    const isSurplus = analytics.tradeBalance.isSurplus;
    
    return `=========================================
EXECUTIVE BRIEFING: BOARD OF DIRECTORS
INTERNATIONAL TRADE OPERATIONS MEMORANDUM
=========================================
Date: ${dateStr}
From: Office of Chief Compliance & Trade Analytics Officer
Subject: Global Enterprise Portfolio Performance Briefing

1. EXECUTIVE OVERVIEW
---------------------
The current international trade activities indicate a total portfolio trade turnover value of ${formatUSD(kpis.totalTradeValue)}.
Operations are divided into:
* Exports Revenue: ${formatUSD(analytics.tradeBalance.exports)}
* Imports Outlays: ${formatUSD(analytics.tradeBalance.imports)}
* Net Trade Balance: ${formatUSD(analytics.tradeBalance.balance)} (${isSurplus ? "Surplus Portfolio" : "Active Deficit Margin"})

2. MACROECONOMIC FINDINGS
-------------------------
* Fastest Growing Partner Nation: ${analytics.gainers.countries[0]?.name || "N/A"} exhibiting a YoY growth trajectory of +${analytics.gainers.countries[0]?.growth.toFixed(1) || "0.0"}%.
* Top Contributing Trading Category: ${analytics.gainers.products[0]?.name || "N/A"}.

3. LOGISTICAL RISK & CAPACITY EVALUATION
----------------------------------------
* Top Congested Berth Hub: ${analytics.portAnalytics.sort((a,b)=>b.capacityLevel - a.capacityLevel)[0]?.portName || "N/A"} running at a critical operational space capacity of ${analytics.portAnalytics.sort((a,b)=>b.capacityLevel - a.capacityLevel)[0]?.capacityLevel || "0"}%.
* Cargo Security Risk Index: ${analytics.riskIntelligence.highRiskPercent.toFixed(1)}% of total shipments categorized as "High-Threat" requiring additional Customs clearance.

4. C-SUITE DIRECTIVES & RECOMMENDED STRATEGIES
----------------------------------------------
* [Logistics Allocation]: Divert secondary high-bulk carrier itineraries away from high occupancy ports to stabilize lead-times.
* [Tariff Hedge]: Elevate forward customs review documents for high-duty commodities before ship arrival to avoid demurrage penalties.

=========================================
End of Memorandum. Approved for Board Distribution.
=========================================`;
  }, [analytics, kpis]);

  const handleCopy = () => {
    navigator.clipboard.writeText(memoText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`p-4 rounded-xl border ${
      isDarkMode 
        ? "bg-slate-900 border-slate-800 text-slate-100" 
        : "bg-white border-slate-100 text-slate-800"
    } shadow-sm overflow-hidden flex flex-col h-[400px]`}>
      
      {/* Header board */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-700/10 mb-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-500" />
          <div>
            <h3 className="text-sm font-bold font-sans">Automated Executive Storytelling</h3>
            <p className="text-[10px] text-slate-500 font-mono">Dynamic Board briefing summaries & McKinsey narratives</p>
          </div>
        </div>

        {/* Copy/Print buttons */}
        <div className="flex items-center gap-1.5 text-xs font-mono">
          <button
            onClick={handleCopy}
            className={`p-1.5 px-3 rounded-lg flex items-center gap-1.5 transition ${
              copied ? "text-emerald-500" : "text-indigo-500 hover:scale-103"
            } ${
              isDarkMode ? "bg-slate-800 border border-slate-700" : "bg-indigo-50 border border-indigo-100"
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied Memo!" : "Copy Report"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
        
        {/* Left Side: Dynamic Summaries */}
        <div className="col-span-1 lg:col-span-8 overflow-y-auto pr-1 space-y-2 text-right">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono text-left block">
            📋 Strategic Briefings Narratives
          </span>

          {findings.map((item, idx) => {
            const isRisk = item.type === "risk";
            const isOpportunity = item.type === "growth";
            const isRec = item.type === "recommendation";

            let tagColor = "text-indigo-500 bg-indigo-500/10";
            if (isRisk) tagColor = "text-rose-500 bg-rose-500/10";
            if (isOpportunity) tagColor = "text-emerald-500 bg-emerald-500/10";
            if (isRec) tagColor = "text-amber-500 bg-amber-500/10";

            return (
              <div key={idx} className="p-2 border border-slate-400/5 bg-slate-500/5 rounded-lg">
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded ${tagColor}`}>
                    {item.type.toUpperCase()}
                  </span>
                  <span className="text-xs font-bold font-sans text-slate-900 dark:text-slate-100">
                    {item.title}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500 font-sans mt-0.5">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Right Side: Board Memorandum Box */}
        <div className="col-span-1 lg:col-span-4 flex flex-col justify-between p-2.5 rounded-lg border bg-slate-950/45 border-slate-800">
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 border-b border-slate-800 pb-1 mb-2">
            <FileText className="w-3.5 h-3.5 text-indigo-400" />
            <span>EXECUTIVE_MEMO_COMPILER</span>
          </div>

          <div className="flex-1 overflow-y-auto rounded p-2 bg-slate-950 text-slate-400 text-[8px] font-mono leading-relaxed pre-wrap text-left select-all">
            {memoText}
          </div>

          <div className="text-[9px] mt-2 font-mono text-slate-500 leading-snug">
            Draft prepared dynamically based on current slider configurations & partner filters.
          </div>
        </div>

      </div>

    </div>
  );
}
