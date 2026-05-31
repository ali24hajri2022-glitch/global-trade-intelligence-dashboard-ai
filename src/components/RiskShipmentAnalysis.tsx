import { 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  Users, 
  HelpCircle,
  Truck,
  Timer,
  XOctagon,
  EyeOff
} from "lucide-react";
import { AdvancedAnalyticsResult } from "../types";
import { formatUSD } from "../utils";

interface RiskShipmentAnalysisProps {
  analytics: AdvancedAnalyticsResult;
}

export default function RiskShipmentAnalysis({ analytics }: RiskShipmentAnalysisProps) {
  
  const risk = analytics.riskIntelligence;
  const ship = analytics.shipmentPerformance;

  return (
    <div className="space-y-6">
      
      {/* Risk Intelligence Bento Panel */}
      <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 shadow-sm hover:shadow-md transition">
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
          <ShieldAlert className="w-5 h-5 text-red-600" />
          <div>
            <h3 className="text-sm font-extrabold text-slate-850 uppercase tracking-wide font-sans">Corporate Risk Intelligence Module</h3>
            <p className="text-[10px] text-slate-400 font-mono">Customs scrutiny parameters, high-risk trade lanes, flagged entities and materials</p>
          </div>
        </div>

        {/* Top KPI row inside bento */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          
          {/* Main Risk Percentage Card */}
          <div className="bg-red-50 border border-red-150 rounded-xl p-3 flex flex-col justify-between h-[110px] col-span-1 md:col-span-2 relative overflow-hidden">
            <div className="absolute right-[-10px] bottom-[-10px] text-red-100 font-bold opacity-75">
              <ShieldAlert className="w-24 h-24 stroke-[0.5]" />
            </div>
            
            <div className="flex justify-between items-center z-10">
              <span className="text-[10px] font-black uppercase text-red-800">Scrutiny Cargo Concentration</span>
              <AlertTriangle className="w-5 h-5 text-red-650" />
            </div>

            <div className="my-1.5 z-10">
              <div className="text-[28px] font-extrabold text-red-950 font-mono leading-none">
                {risk.highRiskPercent.toFixed(1)}%
              </div>
              <p className="text-[9px] text-red-600 mt-1 font-bold">
                {risk.highRiskCount} Flagged transaction(s) requiring customs clearing priority
              </p>
            </div>
          </div>

          {/* Top flagged Country */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col justify-between h-[110px]">
            <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Top Red-Lane Country</span>
            <div className="mt-2 text-sm font-extrabold text-slate-800 truncate">
              {risk.topRiskyCountries[0]?.country || "None Grouped"}
            </div>
            <div className="text-[9px] text-slate-400 font-mono mt-0.5 border-t border-slate-100 pt-1 flex justify-between">
              <span>Friction Incidents:</span>
              <span className="font-bold text-red-650 font-mono">{risk.topRiskyCountries[0]?.count || 0}</span>
            </div>
          </div>

          {/* Top flagged Material */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col justify-between h-[110px]">
            <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Top Flagged Commodity</span>
            <div className="mt-2 text-sm font-extrabold text-slate-850 truncate">
              {risk.topRiskyProducts[0]?.product || "None Grouped"}
            </div>
            <div className="text-[9px] text-slate-400 font-mono mt-0.5 border-t border-slate-100 pt-1 flex justify-between">
              <span>Flagged Cargoes:</span>
              <span className="font-bold text-red-650 font-mono">{risk.topRiskyProducts[0]?.count || 0}</span>
            </div>
          </div>

        </div>

        {/* Flagged breakdowns Lists */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
          
          {/* Countries with High Risk Count */}
          <div className="bg-slate-50/50 border border-slate-100 rounded-lg p-3">
            <span className="text-[10px] font-black text-slate-550 uppercase mb-2 block">Severe Friction Countries</span>
            <div className="space-y-1.5">
              {risk.topRiskyCountries.map((c) => (
                <div key={c.country} className="flex justify-between items-center text-xs text-slate-700 bg-white border border-slate-100 p-1.5 rounded">
                  <span className="font-extrabold text-slate-800">{c.country}</span>
                  <span className="font-mono bg-red-50 text-red-700 px-1.5 py-0.5 rounded text-[10px] font-black">{c.count} Events</span>
                </div>
              ))}
              {risk.topRiskyCountries.length === 0 && (
                <div className="text-[11px] text-slate-400 italic text-center py-2">No active flagged countries.</div>
              )}
            </div>
          </div>

          {/* Products high risk */}
          <div className="bg-slate-50/50 border border-slate-100 rounded-lg p-3">
            <span className="text-[10px] font-black text-slate-550 uppercase mb-2 block">Flagged Commodities</span>
            <div className="space-y-1.5">
              {risk.topRiskyProducts.map((p) => (
                <div key={p.product} className="flex justify-between items-center text-xs text-slate-700 bg-white border border-slate-100 p-1.5 rounded">
                  <span className="font-extrabold text-slate-800 truncate max-w-[130px]">{p.product}</span>
                  <span className="font-mono bg-red-50 text-red-700 px-1.5 py-0.5 rounded text-[10px] font-black">{p.count} Events</span>
                </div>
              ))}
              {risk.topRiskyProducts.length === 0 && (
                <div className="text-[11px] text-slate-400 italic text-center py-2">No active flagged materials.</div>
              )}
            </div>
          </div>

          {/* Companies high risk */}
          <div className="bg-slate-50/50 border border-slate-100 rounded-lg p-3">
            <span className="text-[10px] font-black text-slate-550 uppercase mb-2 block">Flagged Logistics Entities</span>
            <div className="space-y-1.5">
              {risk.topRiskyCompanies.map((co) => (
                <div key={co.company} className="flex justify-between items-center text-xs text-slate-700 bg-white border border-slate-100 p-1.5 rounded">
                  <span className="font-extrabold text-slate-800 truncate max-w-[135px]">{co.company}</span>
                  <span className="font-mono bg-red-50 text-red-700 px-1.5 py-0.5 rounded text-[10px] font-black">{co.count} Events</span>
                </div>
              ))}
              {risk.topRiskyCompanies.length === 0 && (
                <div className="text-[11px] text-slate-400 italic text-center py-2">No active flagged entities.</div>
              )}
            </div>
          </div>

        </div>

        {/* Warning cards feed */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-4">
          <div className="flex items-center gap-1.5 mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span className="text-[10px] font-black text-amber-800 uppercase">Interactive Warning Signals (تنبيهات فورية للمخاطر لوجستية)</span>
          </div>
          <div className="space-y-1.5">
            {risk.warnings.map((w, idx) => (
              <div key={idx} className="text-xs text-amber-900 leading-relaxed font-medium pl-1">
                • {w}
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Shipment Performance Operational Panel */}
      <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 shadow-sm hover:shadow-md transition">
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
          <Truck className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="text-sm font-extrabold text-slate-850 uppercase tracking-wide font-sans">Shipment Performance Operational Panel</h3>
            <p className="text-[10px] text-slate-400 font-mono">Consolidated shipment statuses and cycle fulfillment efficiency</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          
          {/* Delivered */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col justify-between h-[96px] relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-slate-500">Delivered</span>
              <CheckCircle className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="my-1">
              <div className="text-xl font-black text-slate-800 font-mono">{ship.deliveredCount}</div>
              <p className="text-[10px] font-sans text-slate-450 mt-0.5 font-bold">Completed Cargo Cycle</p>
            </div>
            <div className="w-full bg-slate-200 h-1 rounded overflow-hidden">
              <div className="bg-emerald-600 h-full rounded" style={{ width: `${ship.deliveredPercent}%` }} />
            </div>
            <span className="text-[9px] font-mono text-emerald-700 font-bold self-end mt-0.5">{ship.deliveredPercent.toFixed(1)}%</span>
          </div>

          {/* Pending */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col justify-between h-[96px] relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-slate-500">Pending</span>
              <Truck className="w-4 h-4 text-blue-600" />
            </div>
            <div className="my-1">
              <div className="text-xl font-black text-slate-800 font-mono">{ship.pendingCount}</div>
              <p className="text-[10px] font-sans text-slate-450 mt-0.5 font-bold">In Oceanic Transit</p>
            </div>
            <div className="w-full bg-slate-200 h-1 rounded overflow-hidden">
              <div className="bg-blue-600 h-full rounded" style={{ width: `${ship.pendingPercent}%` }} />
            </div>
            <span className="text-[9px] font-mono text-blue-700 font-bold self-end mt-0.5">{ship.pendingPercent.toFixed(1)}%</span>
          </div>

          {/* Delayed */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col justify-between h-[96px] relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-slate-500">Delayed</span>
              <Timer className="w-4 h-4 text-amber-500" />
            </div>
            <div className="my-1">
              <div className="text-xl font-black text-slate-800 font-mono">{ship.delayedCount}</div>
              <p className="text-[10px] font-sans text-slate-450 mt-0.5 font-bold">On Operational Hold</p>
            </div>
            <div className="w-full bg-slate-200 h-1 rounded overflow-hidden">
              <div className="bg-amber-500 h-full rounded" style={{ width: `${ship.delayedPercent}%` }} />
            </div>
            <span className="text-[9px] font-mono text-amber-700 font-bold self-end mt-0.5">{ship.delayedPercent.toFixed(1)}%</span>
          </div>

          {/* Cancelled */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col justify-between h-[96px] relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-slate-500">Cancelled / Blocked</span>
              <XOctagon className="w-4 h-4 text-red-600" />
            </div>
            <div className="my-1">
              <div className="text-xl font-black text-slate-800 font-mono">{ship.cancelledCount}</div>
              <p className="text-[10px] font-sans text-slate-450 mt-0.5 font-bold">Under Customs Scrutiny</p>
            </div>
            <div className="w-full bg-slate-200 h-1 rounded overflow-hidden">
              <div className="bg-red-600 h-full rounded" style={{ width: `${ship.cancelledPercent}%` }} />
            </div>
            <span className="text-[9px] font-mono text-red-700 font-bold self-end mt-0.5">{ship.cancelledPercent.toFixed(1)}%</span>
          </div>

        </div>
      </div>

    </div>
  );
}
