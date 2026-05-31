import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { TradeRecord } from "../types";
import { formatUSD, SCALE_MULTIPLIER } from "../utils";

interface TopProductsChartProps {
  data: TradeRecord[];
}

export default function TopProductsChart({ data }: TopProductsChartProps) {
  const chartData = useMemo(() => {
    const productMap: { [key: string]: { product: string; Import: number; Export: number; Total: number } } = {};

    data.forEach((rec) => {
      const product = rec.Product;
      const value = rec.Total_Value_USD * SCALE_MULTIPLIER;

      if (!productMap[product]) {
        productMap[product] = { product, Import: 0, Export: 0, Total: 0 };
      }

      if (rec.Trade_Type === "Import") {
        productMap[product].Import += value;
      } else {
        productMap[product].Export += value;
      }
      productMap[product].Total += value;
    });

    // Sort descending and slice top 10
    return Object.values(productMap)
      .sort((a, b) => b.Total - a.Total)
      .slice(0, 10);
  }, [data]);

  return (
    <div className="w-full h-full min-h-[300px]">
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
            dataKey="product" 
            stroke="#0f172a" 
            fontSize={11} 
            tickLine={false}
            width={110}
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
          />
          <Legend 
            verticalAlign="top" 
            height={36}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: "11px" }}
          />

          <Bar 
            dataKey="Import" 
            fill="#93c5fd" 
            name="Imports" 
            radius={[0, 4, 4, 0]} 
            barSize={10}
          />
          <Bar 
            dataKey="Export" 
            fill="#86efac" 
            name="Exports" 
            radius={[0, 4, 4, 0]} 
            barSize={10}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
