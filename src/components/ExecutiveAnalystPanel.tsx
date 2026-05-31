import { useMemo } from "react";
import { Sparkles, TrendingUp, ShieldAlert, Award, FileSpreadsheet } from "lucide-react";
import { TradeRecord, DashboardFilters } from "../types";
import { formatUSD, SCALE_MULTIPLIER } from "../utils";

interface ExecutiveAnalystPanelProps {
  filteredData: TradeRecord[];
  allData: TradeRecord[];
  filters: DashboardFilters;
}

export default function ExecutiveAnalystPanel({
  filteredData,
  allData,
  filters
}: ExecutiveAnalystPanelProps) {

  const analysis = useMemo(() => {
    let totalImport = 0;
    let totalExport = 0;
    let totalVolume = 0;
    let highRiskCount = 0;
    const countryStats: { [key: string]: number } = {};
    const productStats: { [key: string]: number } = {};

    filteredData.forEach((r) => {
      const val = r.Total_Value_USD * SCALE_MULTIPLIER;
      totalVolume += val;
      if (r.Trade_Type === "Import") totalImport += val;
      else totalExport += val;

      if (r.Risk_Level === "High") highRiskCount++;

      countryStats[r.Country] = (countryStats[r.Country] || 0) + val;
      productStats[r.Product] = (productStats[r.Product] || 0) + val;
    });

    // Find top country & product
    const topCountry = Object.entries(countryStats)
      .sort((a, b) => b[1] - a[1])[0]?.[0] || "No Data";
    
    const topProduct = Object.entries(productStats)
      .sort((a, b) => b[1] - a[1])[0]?.[0] || "No Data";

    const balanceRatio = totalVolume > 0 ? (totalExport / totalVolume) * 100 : 0;
    
    // Arabic Analysis Notes
    let arabicSummary = `بناءً على التصفية الحالية (${
      filters.year === "All" ? "كامل الفترة 2024-2025" : `العام ${filters.year}`
    })، سجلت أحجام التبادل التجاري الإجمالي قيمة تبلغ حوالي ${formatUSD(totalVolume)}. `;
    
    if (totalVolume > 0) {
      arabicSummary += `تستحوذ الصادرات على ${balanceRatio.toFixed(1)}% من إجمالي النشاط بقيمة قدرها ${formatUSD(totalExport)}، مقابل استيراد بقيمة ${formatUSD(totalImport)}. `;
      arabicSummary += `الدولة الأكثر نشاطاً تجارياً هي ${topCountry}، والمنتج الأكثر تداولاً هو ${topProduct}. `;
      if (highRiskCount > 0) {
        arabicSummary += `هناك عدد ${highRiskCount} شحنات مصنفة "مخاطر عالية" تستلزم مراجعة مستندية ورقابة جمركية متقدمة لتقييد الخسائر اللوجستية وتأمين سلاسل الإمداد.`;
      } else {
        arabicSummary += `تسجل التصفية الحالية مستوى مخاطر منخفض أو متوازن للعمليات ككل.`;
      }
    } else {
      arabicSummary = `لا توجد بيانات كافية لإجراء التحليل التنفيذي. يرجى مراجعة محددات التصفية (سلايسرات التجارة).`;
    }

    // English Business Evaluation
    let englishSummary = `Based on current matrix definitions, total trade transactions represent ${formatUSD(totalVolume)} in net movement value. `;
    if (totalVolume > 0) {
      englishSummary += `Export vectors account for ${balanceRatio.toFixed(1)}% of trading activities standing at ${formatUSD(totalExport)}, against import pipelines of ${formatUSD(totalImport)}. `;
      englishSummary += `Primary partner hub remains ${topCountry}, driven significantly by trade in ${topProduct}. `;
    } else {
      englishSummary = "Insufficient transactional volume is selected to compute trading matrices. Re-adjust dashboard slicer values.";
    }

    return {
      totalVolume,
      topCountry,
      topProduct,
      highRiskCount,
      balanceRatio,
      arabicSummary,
      englishSummary
    };
  }, [filteredData, filters]);

  return (
    <div className="bg-slate-900 text-white border border-slate-800 rounded-lg p-4 shadow-lg overflow-hidden relative">
      {/* Background glowing rings */}
      <div className="absolute right-0 top-0 w-32 h-32 bg-blue-600/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute left-0 bottom-0 w-32 h-32 bg-green-600/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-500/10 border border-blue-500/30 rounded text-blue-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold tracking-tight">تقرير التحليل الذكي والتعليق التنفيذي</h4>
            <p className="text-[10px] text-slate-400 font-mono text-left">Executive Narrative Analysis & Action Plan</p>
          </div>
        </div>
        <span className="text-[9px] font-mono tracking-wider text-green-400 px-2 py-0.5 rounded bg-green-900/25 border border-green-800/30">
          PRO-ANALYST LIVE
        </span>
      </div>

      {/* Narrative Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Arabic Insight Block - Executive Right */}
        <div className="dir-rtl text-right border-r border-slate-800 pr-0 md:pr-4">
          <div className="flex items-center gap-2 mb-2 justify-end">
            <span className="text-xs font-bold text-slate-300">الرؤى والتحليلات التجارية</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-xs text-slate-200 leading-relaxed font-sans font-medium" style={{ fontFamily: "Segoe UI, sans-serif" }}>
            {analysis.arabicSummary}
          </p>
        </div>

        {/* English Insight Block - Executive Left */}
        <div className="text-left">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold text-slate-300">Strategic Performance Narratives</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-sans font-normal">
            {analysis.englishSummary}
          </p>
        </div>
      </div>

      {/* Strategic Actions Bullet Bar */}
      {analysis.totalVolume > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="bg-slate-950/50 p-2 rounded border border-slate-800/60 flex items-center gap-2">
            <Award className="w-4 h-4 text-blue-400 shrink-0" />
            <div className="text-[10px]">
              <span className="block font-bold text-slate-300">Hub Leader</span>
              <span className="text-slate-400 font-mono truncate">{analysis.topCountry} channel strength</span>
            </div>
          </div>
          <div className="bg-slate-950/50 p-2 rounded border border-slate-800/60 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="text-[10px]">
              <span className="block font-bold text-slate-300">Key Material Code</span>
              <span className="text-slate-400 font-mono truncate">{analysis.topProduct} activity peak</span>
            </div>
          </div>
          <div className="bg-slate-950/50 p-2 rounded border border-slate-800/60 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="text-[10px]">
              <span className="block font-bold text-slate-300">Risk Assessment Flag</span>
              <span className="text-slate-400 font-mono truncate">{analysis.highRiskCount} shipments checked</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
