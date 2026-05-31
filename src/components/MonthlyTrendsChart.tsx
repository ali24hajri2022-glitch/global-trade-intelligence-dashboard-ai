import { useMemo } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { TradeRecord } from "../types";
import { formatUSD, SCALE_MULTIPLIER } from "../utils";

interface MonthlyTrendsChartProps {
  data: TradeRecord[];
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

export default function MonthlyTrendsChart({ data }: MonthlyTrendsChartProps) {
  const chartData = useMemo(() => {
    // Group values by month and year
    // We want to extract: Month, 2024 Import, 2024 Export, 2025 Import, 2025 Export, and Total Trend
    const monthlyGroups = MONTHS.map((monthName, idx) => {
      return {
        name: monthName,
        monthIdx: idx,
        "2024 Import": 0,
        "2024 Export": 0,
        "2025 Import": 0,
        "2025 Export": 0,
        "Total Trade": 0
      };
    });

    data.forEach((rec) => {
      const date = new Date(rec.Trade_Date);
      const year = date.getFullYear();
      const monthIdx = date.getMonth();
      const value = rec.Total_Value_USD * SCALE_MULTIPLIER;

      if (monthIdx >= 0 && monthIdx < 12) {
        const group = monthlyGroups[monthIdx];
        if (year === 2024) {
          if (rec.Trade_Type === "Import") {
            group["2024 Import"] += value;
          } else {
            group["2024 Export"] += value;
          }
        } else if (year === 2025) {
          if (rec.Trade_Type === "Import") {
            group["2025 Import"] += value;
          } else {
            group["2025 Export"] += value;
          }
        }
        group["Total Trade"] += value;
      }
    });

    return monthlyGroups;
  }, [data]);

  return (
    <div className="w-full h-full min-h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={chartData}
          margin={{ top: 15, right: 10, left: 20, bottom: 5 }}
        >
          <CartesianGrid stroke="#f1f5f9" vertical={false} />
          <XAxis 
            dataKey="name" 
            stroke="#94a3b8" 
            fontSize={11} 
            tickLine={false} 
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={11} 
            tickFormatter={(val) => formatUSD(val).replace("$", "")}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip 
            formatter={(value: any, name: any) => [formatUSD(value), name]}
            contentStyle={{
              backgroundColor: "#0f172a",
              borderRadius: "8px",
              border: "none",
              color: "#fff",
              fontSize: "12px"
            }}
            labelStyle={{ fontWeight: "bold", color: "#94a3b8", marginBottom: "4px" }}
          />
          <Legend 
            verticalAlign="top" 
            height={40}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: "11px", color: "#334155" }}
          />
          
          {/* Stacked columns for 2024 */}
          <Bar 
            dataKey="2024 Import" 
            stackId="2024" 
            fill="#93c5fd" 
            name="2024 Import" 
            radius={[0, 0, 0, 0]}
          />
          <Bar 
            dataKey="2024 Export" 
            stackId="2024" 
            fill="#86efac" 
            name="2024 Export" 
            radius={[4, 4, 0, 0]}
          />

          {/* Stacked columns for 2025 */}
          <Bar 
            dataKey="2025 Import" 
            stackId="2025" 
            fill="#2563eb" 
            name="2025 Import" 
            radius={[0, 0, 0, 0]}
          />
          <Bar 
            dataKey="2025 Export" 
            stackId="2025" 
            fill="#16a34a" 
            name="2025 Export" 
            radius={[4, 4, 0, 0]}
          />

          {/* Trend Line */}
          <Line
            type="monotone"
            dataKey="Total Trade"
            stroke="#0f172a"
            strokeWidth={2.5}
            name="Total Volume Trend"
            dot={{
              r: 6,
              fill: "#0f172a",
              stroke: "#ffffff",
              strokeWidth: 2
            }}
            activeDot={{ r: 8 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
