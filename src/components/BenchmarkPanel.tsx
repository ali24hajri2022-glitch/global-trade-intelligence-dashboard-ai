import { ArrowUpRight, ArrowDownRight, Compass, Scale } from "lucide-react";
import { BenchmarkStat } from "../types";
import { formatUSD } from "../utils";

interface BenchmarkPanelProps {
  benchmarks: {
    avgTradeValue: BenchmarkStat;
    avgShipmentValue: BenchmarkStat;
    avgUnitPrice: BenchmarkStat;
    avgFreightCost: BenchmarkStat;
  };
}

export default function BenchmarkPanel({ benchmarks }: BenchmarkPanelProps) {
  const renderItem = (item: BenchmarkStat, isCurrency = true) => {
    const absDiff = Math.abs(item.diffPercent);
    const textFormat = isCurrency ? formatUSD(item.current) : `${item.current.toFixed(1)}$`;
    const baselineFormat = isCurrency ? formatUSD(item.baseline) : `${item.baseline.toFixed(1)}$`;

    return (
      <div className="bg-white border border-[#e2e8f0] rounded-lg p-3 shadow-sm hover:shadow transition-all relative overflow-hidden flex flex-col justify-between h-[104px]">
        {/* Metric Label */}
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          <Compass className="w-3.5 h-3.5 text-blue-500" />
          <span>{item.label}</span>
        </div>

        {/* Real-time metric value */}
        <div className="my-1.5 flex items-baseline justify-between">
          <span className="text-[18px] font-extrabold text-[#0f172a]">{textFormat}</span>
          <span className="text-[10px] font-mono text-slate-400">vs {baselineFormat}</span>
        </div>

        {/* Benchmark comparator badge */}
        <div className="flex items-center justify-between border-t border-slate-50 pt-1.5">
          <span className="text-[9px] text-slate-500 font-medium">Corporate Target Benchmark</span>
          
          <div className={`flex items-center gap-0.5 text-[9px] font-black px-1.5 py-0.5 rounded-full ${
            item.isAbove 
              ? "bg-green-50 text-green-700 border border-green-150" 
              : "bg-red-50 text-red-650 border border-red-150"
          }`}>
            {item.isAbove ? <ArrowUpRight className="w-2.5 h-2.5 text-green-700" /> : <ArrowDownRight className="w-2.5 h-2.5 text-red-700" />}
            {absDiff.toFixed(1)}% {item.isAbove ? "Above" : "Below"}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-lg p-3 shadow-sm">
      <div className="flex items-center gap-2 mb-3 pb-1 border-b border-slate-200">
        <Scale className="w-4 h-4 text-[#2563eb]" />
        <div>
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Corporate Benchmark Performance Indicators</h4>
          <p className="text-[9px] text-slate-400 font-mono">Real-time delta metrics with respect to historical performance criteria</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {renderItem(benchmarks.avgTradeValue)}
        {renderItem(benchmarks.avgShipmentValue)}
        {renderItem(benchmarks.avgUnitPrice, false)}
        {renderItem(benchmarks.avgFreightCost)}
      </div>
    </div>
  );
}
