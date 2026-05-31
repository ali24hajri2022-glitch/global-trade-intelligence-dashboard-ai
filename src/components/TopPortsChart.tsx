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

interface TopPortsChartProps {
  data: TradeRecord[];
}

export default function TopPortsChart({ data }: TopPortsChartProps) {
  const chartData = useMemo(() => {
    const portMap: { [key: string]: { port: string; Value: number } } = {};

    data.forEach((rec) => {
      const port = rec.Port;
      const value = rec.Total_Value_USD * SCALE_MULTIPLIER;

      if (!portMap[port]) {
        portMap[port] = { port, Value: 0 };
      }
      portMap[port].Value += value;
    });

    // Sort descending by Value and slice top 8
    return Object.values(portMap)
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
            dataKey="port" 
            stroke="#0f172a" 
            fontSize={11} 
            tickLine={false}
            width={120}
          />
          <Tooltip 
            formatter={(value: any) => [formatUSD(value), "Port Throughput"]}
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
            fill="#2563eb" 
            radius={[0, 4, 4, 0]} 
            barSize={12}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
