import { 
  Building, 
  Anchor, 
  TrendingUp, 
  TrendingDown, 
  ShieldAlert, 
  Layers 
} from "lucide-react";
import { AdvancedAnalyticsResult } from "../types";
import { formatUSD } from "../utils";

interface CompanyPortAnalysisProps {
  analytics: AdvancedAnalyticsResult;
  topN: number;
}

export default function CompanyPortAnalysis({ analytics, topN }: CompanyPortAnalysisProps) {
  
  // Custom renderer for congestion badges
  const renderCongestionBadge = (level: "Low" | "Medium" | "High") => {
    switch (level) {
      case "High":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-150 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 block flex-shrink-0 animate-ping" />
            High Congestion
          </span>
        );
      case "Medium":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-150">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 block flex-shrink-0" />
            Medium Delay
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-150">
            <span className="w-1.5 h-1.5 rounded-full bg-green-600 block flex-shrink-0" />
            Low Latency
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. YoY Growth Trends: Companies Gainers & Decliners */}
      <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 shadow-sm hover:shadow-md transition">
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
          <Building className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="text-sm font-extrabold text-slate-850 uppercase tracking-wide">Enterprise YoY Growth Indicators</h3>
            <p className="text-[10px] text-slate-400 font-mono">Consolidated enterprise supply chain conglomerates showing trading growth vs reduction</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Top Growing Entities */}
          <div>
            <div className="flex items-center gap-1 mb-2.5">
              <span className="p-0.5 bg-emerald-50 rounded text-emerald-600">
                <TrendingUp className="w-3.5 h-3.5" />
              </span>
              <span className="text-[11px] font-black text-slate-700 uppercase">Top 5 Gaining Companies</span>
            </div>
            <div className="space-y-2">
              {analytics.gainers.companies.slice(0, Math.min(topN, 5)).map((item, idx) => (
                <div key={item.name} className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 flex items-center justify-between text-xs hover:border-blue-150 transition">
                  <div className="flex items-center gap-2 truncate max-w-[190px]">
                    <span className="text-slate-400 font-mono text-[10px] font-bold">#{idx + 1}</span>
                    <div className="truncate">
                      <div className="font-extrabold text-slate-800 truncate">{item.name}</div>
                      <div className="text-[9px] text-slate-400 font-mono">Trade: {formatUSD(item.val25)}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-emerald-700 font-black font-mono">+{item.growth.toFixed(1)}%</span>
                    <div className="text-[8px] text-slate-400 font-mono">YoY Growth</div>
                  </div>
                </div>
              ))}
              {analytics.gainers.companies.length === 0 && (
                <div className="text-xs text-slate-400 text-center py-6 italic border rounded border-dashed bg-slate-50">
                  No company growth registrations detected.
                </div>
              )}
            </div>
          </div>

          {/* Top Declining Entities */}
          <div>
            <div className="flex items-center gap-1 mb-2.5">
              <span className="p-0.5 bg-red-50 rounded text-red-600">
                <TrendingDown className="w-3.5 h-3.5" />
              </span>
              <span className="text-[11px] font-black text-slate-700 uppercase">Top 5 Contracting Companies</span>
            </div>
            <div className="space-y-2">
              {analytics.gainers.declinersCompanies.slice(0, Math.min(topN, 5)).map((item, idx) => (
                <div key={item.name} className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 flex items-center justify-between text-xs hover:border-red-150 transition">
                  <div className="flex items-center gap-2 truncate max-w-[190px]">
                    <span className="text-slate-400 font-mono text-[10px] font-bold">#{idx + 1}</span>
                    <div className="truncate">
                      <div className="font-extrabold text-slate-800 truncate">{item.name}</div>
                      <div className="text-[9px] text-slate-400 font-mono">Trade: {formatUSD(item.val25)}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-red-700 font-black font-mono">{item.growth.toFixed(1)}%</span>
                    <div className="text-[8px] text-slate-400 font-mono">Decline</div>
                  </div>
                </div>
              ))}
              {analytics.gainers.declinersCompanies.length === 0 && (
                <div className="text-xs text-slate-400 text-center py-8 italic border rounded border-dashed bg-slate-50">
                  No declining trade companies registered.
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* 2. Global Maritime Ports & Hub Analytics */}
      <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 shadow-sm hover:shadow-md transition">
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
          <Anchor className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="text-sm font-extrabold text-slate-850 uppercase tracking-wide">Advanced Port Performance & Operations Table</h3>
            <p className="text-[10px] text-slate-400 font-mono">Cargo handle metrics, design limits, congestion latency, and average single shipment ticket value</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase tracking-wider text-[10px] font-extrabold">
                <th className="py-2.5 px-3">Port Hub Name</th>
                <th className="py-2.5 px-3 text-right">Total Trade Volume</th>
                <th className="py-2.5 px-3 text-center">Design Capacity Level</th>
                <th className="py-2.5 px-3 text-center">Current Congestion Level</th>
                <th className="py-2.5 px-3 text-right">Avg Shipment Value</th>
                <th className="py-2.5 px-3 text-center">Total Shipments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {analytics.portAnalytics.slice(0, topN).map((port) => (
                <tr key={port.portName} className="hover:bg-slate-50/70 transition">
                  {/* Name */}
                  <td className="py-3 px-3 font-extrabold text-slate-800 flex items-center gap-1.5">
                    <Anchor className="w-3.5 h-3.5 text-slate-400" />
                    <span>{port.portName}</span>
                  </td>

                  {/* Volume */}
                  <td className="py-3 px-3 text-right text-slate-800 font-black font-mono">
                    {formatUSD(port.totalValue)}
                  </td>

                  {/* Capacity Slider */}
                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-20 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            port.capacityLevel > 80 
                              ? "bg-red-500" 
                              : port.capacityLevel > 60 
                                ? "bg-amber-500" 
                                : "bg-green-500"
                          }`}
                          style={{ width: `${port.capacityLevel}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono font-bold text-slate-500">{port.capacityLevel}%</span>
                    </div>
                  </td>

                  {/* Congestion Level with specific coloring */}
                  <td className="py-3 px-3 text-center">
                    {renderCongestionBadge(port.congestionLevel)}
                  </td>

                  {/* Avg Value */}
                  <td className="py-3 px-3 text-right text-blue-800 font-mono font-black">
                    {formatUSD(port.avgShipmentValue)}
                  </td>

                  {/* Shipment count */}
                  <td className="py-3 px-3 text-center text-slate-500 font-mono font-bold">
                    {port.shipmentCount}
                  </td>
                </tr>
              ))}
              {analytics.portAnalytics.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center italic text-slate-400">
                    No active maritime hubs identified in current filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
