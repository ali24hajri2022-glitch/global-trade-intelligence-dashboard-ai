import { useState, useMemo } from "react";
import { 
  Building, 
  TrendingUp, 
  DollarSign, 
  Percent, 
  HelpCircle, 
  Briefcase, 
  Activity,
  Maximize2
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  Cell 
} from "recharts";
import { AdvancedAnalyticsResult, TradeRecord } from "../types";
import { formatUSD, SCALE_MULTIPLIER } from "../utils";

interface ProfitabilityIntelligenceProps {
  analytics: AdvancedAnalyticsResult;
  filteredData: TradeRecord[];
  isDarkMode?: boolean;
}

export default function ProfitabilityIntelligence({ 
  analytics, 
  filteredData, 
  isDarkMode = false 
}: ProfitabilityIntelligenceProps) {
  const [groupBy, setGroupBy] = useState<"Country" | "Product" | "Transport">("Country");

  // Compute EBITDA cost break-outs based on active dataset
  const financialTotals = useMemo(() => {
    let revenue = 0; // Total Export Turnover (or Trade value as revenue proxy)
    let directCost = 0; // Simulated direct cost (62% of merchandise value)
    let freight = 0;
    let insurance = 0;
    let customs = 0;

    filteredData.forEach(r => {
      const v = r.Total_Value_USD * SCALE_MULTIPLIER;
      const fr = r.Freight_Cost * SCALE_MULTIPLIER;
      const ins = r.Insurance_Cost * SCALE_MULTIPLIER;
      const dty = r.Customs_Duty * SCALE_MULTIPLIER;

      // Exports are direct high margin Revenue, Imports have higher landed costs
      if (r.Trade_Type === "Export") {
        revenue += v;
        directCost += v * 0.58; // 58% merchandise manufacturing cost
        freight += fr * 0.45; // export shipping cost
        insurance += ins * 0.4;
        customs += dty * 0.35;
      } else {
        revenue += v * 0.30; // Import margins are captured at 30% local retail markup
        directCost += v * 0.72; // Much higher wholesale cost for overseas items
        freight += fr;
        insurance += ins;
        customs += dty;
      }
    });

    const totalDirectExpenses = directCost + freight + insurance + customs;
    const ebitda = revenue - totalDirectExpenses;
    const marginPercent = revenue > 0 ? (ebitda / revenue) * 100 : 0;

    return {
      revenue,
      directCost,
      freight,
      insurance,
      customs,
      ebitda,
      marginPercent
    };
  }, [filteredData]);

  // Grouped details for nested Bar configurations
  const groupChartData = useMemo(() => {
    const map: { [key: string]: { revenue: number; costs: number; profit: number } } = {};

    filteredData.forEach(r => {
      const v = r.Total_Value_USD * SCALE_MULTIPLIER;
      const fr = r.Freight_Cost * SCALE_MULTIPLIER;
      const dty = r.Customs_Duty * SCALE_MULTIPLIER;

      let key = r.Country;
      if (groupBy === "Product") key = r.Product_Category;
      if (groupBy === "Transport") key = r.Transport_Type;

      if (!map[key]) {
        map[key] = { revenue: 0, costs: 0, profit: 0 };
      }

      let revItem = 0;
      let costItem = 0;

      if (r.Trade_Type === "Export") {
        revItem = v;
        costItem = (v * 0.58) + (fr * 0.45) + (dty * 0.35);
      } else {
        revItem = v * 0.3;
        costItem = (v * 0.72) + fr + dty;
      }

      map[key].revenue += revItem;
      map[key].costs += costItem;
      map[key].profit += (revItem - costItem);
    });

    return Object.entries(map).map(([name, obj]) => ({
      name,
      Revenue: Math.round(obj.revenue / 1e6),
      Overhead: Math.round(obj.costs / 1e6),
      "Net Margin": Math.round(obj.profit / 1e6),
    })).sort((a, b) => b.Revenue - a.Revenue);
  }, [filteredData, groupBy]);

  return (
    <div className={`p-4 rounded-xl border ${
      isDarkMode 
        ? "bg-slate-900 border-slate-800 text-slate-100" 
        : "bg-white border-slate-100 text-slate-800"
    } shadow-sm overflow-hidden flex flex-col h-[400px]`}>
      
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3 pb-2 border-b border-slate-700/10">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#0ea5e9] flex items-center gap-1.5 font-mono">
            <Briefcase className="w-3.5 h-3.5" />
            Phase 7 Profitability
          </span>
          <h2 className="text-sm font-bold font-sans tracking-tight">EBITDA & Profitability Intelligence</h2>
          <p className="text-[10px] text-slate-500 font-mono">Consolidated operational margins, carrier liabilities & direct levies</p>
        </div>

        {/* Configurations */}
        <div className="flex bg-slate-500/10 p-0.5 rounded-lg text-xs font-mono">
          {[
            { id: "Country", label: "By Country" },
            { id: "Product", label: "By Category" },
            { id: "Transport", label: "By Transport" }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setGroupBy(item.id as any)}
              className={`px-2 py-1 rounded-md transition text-[9px] ${
                groupBy === item.id 
                  ? (isDarkMode ? "bg-slate-800 text-white font-bold" : "bg-white text-slate-950 font-bold")
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Financial indexes bar */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 mb-3 p-2 bg-slate-500/5 rounded-lg border border-slate-700/10">
        
        {/* Rev */}
        <div>
          <div className="text-[8px] font-mono text-slate-500 uppercase leading-none">Gross Revenue</div>
          <div className="text-xs font-extrabold tracking-tight mt-1 text-slate-900 dark:text-slate-100 font-mono">{formatUSD(financialTotals.revenue)}</div>
          <p className="text-[8px] text-slate-400">Total trade value proxy</p>
        </div>

        {/* Expenses */}
        <div>
          <div className="text-[8px] font-mono text-slate-500 uppercase leading-none">Total Landed Costs</div>
          <div className="text-xs font-extrabold tracking-tight mt-1 text-rose-500 font-mono">
            -{formatUSD(financialTotals.directCost + financialTotals.freight + financialTotals.customs)}
          </div>
          <p className="text-[8px] text-slate-400">Manufacture, freight & tax</p>
        </div>

        {/* Net EBIT */}
        <div>
          <div className="text-[8px] font-mono text-slate-500 uppercase leading-none">Operating EBITDA</div>
          <div className="text-xs font-extrabold tracking-tight mt-1 text-emerald-500 font-mono">
            {formatUSD(financialTotals.ebitda)}
          </div>
          <p className="text-[8px] text-slate-400">Net operating margin cash</p>
        </div>

        {/* EBITDA Margin % */}
        <div>
          <div className="text-[8px] font-mono text-slate-500 uppercase leading-none">EBITDA Margin %</div>
          <div className="text-xs font-extrabold tracking-tight mt-1 font-mono text-sky-500 flex items-center gap-0.5">
            <Percent className="w-3.5 h-3.5 text-sky-500" />
            {financialTotals.marginPercent.toFixed(1)}%
          </div>
          <p className="text-[8px] text-slate-400">Net return efficiency ratio</p>
        </div>

        {/* Duty tax ratios */}
        <div>
          <div className="text-[8px] font-mono text-slate-500 uppercase leading-none">Liability Levies</div>
          <div className="text-xs font-extrabold tracking-tight mt-1 font-mono text-amber-500">
            {formatUSD(financialTotals.customs)}
          </div>
          <p className="text-[8px] text-slate-400">Customs tariffs paid</p>
        </div>

      </div>

      {/* Main clustered bar chart */}
      <div className="flex-1 w-full min-h-0 text-[9px] mr-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={groupChartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#1e293b" : "#edf2f7"} />
            <XAxis 
              dataKey="name" 
              stroke={isDarkMode ? "#64748b" : "#94a3b8"} 
              tick={{ fontSize: 8 }} 
            />
            <YAxis 
              stroke={isDarkMode ? "#64748b" : "#94a3b8"} 
              tickFormatter={(val) => `$${val}M`}
              tick={{ fontSize: 8, fontFamily: "monospace" }}
            />
            <Tooltip 
              contentStyle={isDarkMode ? { backgroundColor: "#020617", border: "1px solid #1e293b", fontSize: "10px" } : { fontSize: "10px" }}
              formatter={(value) => [`$${value}M`]}
            />
            <Legend wrapperStyle={{ fontSize: 8, fontFamily: "monospace" }} />

            {/* Bars */}
            <Bar dataKey="Revenue" fill="#0284c7" radius={[2, 2, 0, 0]} name="Wholesale Revenue (M USD)" />
            <Bar dataKey="Overhead" fill="#f43f5e" radius={[2, 2, 0, 0]} name="Landed Overhead Cost (M USD)" />
            <Bar dataKey="Net Margin" fill="#10b981" radius={[2, 2, 0, 0]} name="EBITDA Profit Margin (M USD)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}
