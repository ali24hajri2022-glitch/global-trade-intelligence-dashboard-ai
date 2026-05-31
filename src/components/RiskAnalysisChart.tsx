import { useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { TradeRecord } from "../types";
import { SCALE_MULTIPLIER, formatUSD } from "../utils";

interface RiskAnalysisChartProps {
  data: TradeRecord[];
}

export default function RiskAnalysisChart({ data }: RiskAnalysisChartProps) {
  const chartData = useMemo(() => {
    let lowSum = 0;
    let medSum = 0;
    let highSum = 0;

    data.forEach((rec) => {
      const value = rec.Total_Value_USD * SCALE_MULTIPLIER;
      if (rec.Risk_Level === "High") {
        highSum += value;
      } else if (rec.Risk_Level === "Medium") {
        medSum += value;
      } else {
        lowSum += value;
      }
    });

    const total = lowSum + medSum + highSum;

    return [
      { name: "Low Risk", value: lowSum, percent: total > 0 ? (lowSum / total) * 100 : 0 },
      { name: "Medium Risk", value: medSum, percent: total > 0 ? (medSum / total) * 100 : 0 },
      { name: "High Risk", value: highSum, percent: total > 0 ? (highSum / total) * 100 : 0 }
    ];
  }, [data]);

  const COLORS = {
    "Low Risk": "#16a34a",     // Export Green
    "Medium Risk": "#f59e0b",  // Warning Orange
    "High Risk": "#dc2626"     // Risk Red
  };

  return (
    <div className="w-full h-full min-h-[250px] flex items-center justify-center">
      <div className="w-full h-full relative" style={{ minHeight: "260px" }}>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="45%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[entry.name as keyof typeof COLORS]} 
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: any, name: any, entry: any) => [
                `${formatUSD(value)} (${entry.payload.percent.toFixed(1)}%)`,
                name
              ]}
              contentStyle={{
                backgroundColor: "#0f172a",
                borderRadius: "8px",
                border: "none",
                color: "#fff",
                fontSize: "12px"
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: "11px" }}
            />
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center label for the doughnut */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{ height: "90%" }}>
          <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Risk Analysis</span>
          <span className="text-sm font-bold text-slate-900">Distribution</span>
        </div>
      </div>
    </div>
  );
}
