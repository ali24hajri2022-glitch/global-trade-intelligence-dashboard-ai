import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { TradeRecord } from "../types";
import { formatUSD, SCALE_MULTIPLIER } from "../utils";

interface TopCompaniesChartProps {
  data: TradeRecord[];
}

export default function TopCompaniesChart({ data }: TopCompaniesChartProps) {
  const chartData = useMemo(() => {
    const companyMap: { [key: string]: { company: string; Value: number } } = {};

    data.forEach((rec) => {
      const company = rec.Company;
      const value = rec.Total_Value_USD * SCALE_MULTIPLIER;

      if (!companyMap[company]) {
        companyMap[company] = { company, Value: 0 };
      }
      companyMap[company].Value += value;
    });

    // Sort descending by Value and slice top 8/10
    return Object.values(companyMap)
      .sort((a, b) => b.Value - a.Value)
      .slice(0, 8);
  }, [data]);

  return (
    <div className="w-full h-full min-h-[250px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 10, right: 10, left: 20, bottom: 5 }}
        >
          <CartesianGrid stroke="#f1f5f9" horizontal={false} />
          <XAxis 
            type="number"
            stroke="#94a3b8" 
            fontSize={11}
            tickFormatter={(val) => formatUSD(val).replace("$", "")}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            type="category"
            dataKey="company" 
            stroke="#0f172a" 
            fontSize={11} 
            tickLine={false}
            width={120}
          />
          <Tooltip 
            formatter={(value: any) => [formatUSD(value), "Trade Value"]}
            contentStyle={{
              backgroundColor: "#0f172a",
              borderRadius: "8px",
              border: "none",
              color: "#fff",
              fontSize: "12px"
            }}
          />

          <Bar 
            dataKey="Value" 
            fill="#0f172a" 
            radius={[0, 4, 4, 0]} 
            barSize={12}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
