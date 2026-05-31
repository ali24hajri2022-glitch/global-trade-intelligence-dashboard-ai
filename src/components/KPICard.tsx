import { ReactNode } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string;
  subtext: string;
  icon: ReactNode;
  trend?: {
    isPositive: boolean;
    val: string;
  };
  highlightColor?: string; // Color overlay accent
}

export default function KPICard({
  title,
  value,
  subtext,
  icon,
  trend,
  highlightColor = "bg-blue-500"
}: KPICardProps) {
  return (
    <div 
      className="bg-white border border-[#e2e8f0] rounded-lg p-3 flex flex-col justify-between transition hover:scale-[1.01] overflow-hidden relative"
      style={{
        width: "234px",  // 6.2 cm equivalent (approx 234px screen ratio)
        height: "128px", // 3.4 cm equivalent (approx 128px screen ratio)
        boxShadow: "0px 2px 4px 0px rgba(0,0,0,0.06)", // Soft shadow mapping distance 2, blur 4, transparent 75%/94%
      }}
    >
      {/* Visual Top Accent bar */}
      <div className={`absolute top-0 left-0 right-0 h-1.5 ${highlightColor}`} />

      {/* Title & Icon (10 pt Card Title) */}
      <div className="flex justify-between items-start mt-1">
        <span className="text-[12px] font-bold text-slate-500 uppercase tracking-wider">{title}</span>
        <div className="p-1 px-1.5 rounded bg-slate-50 border border-slate-100 text-slate-700">
          {icon}
        </div>
      </div>

      {/* KPI Numerical Value - 24 pt Bold */}
      <div className="flex flex-col">
        <span className="text-[28px] font-bold text-[#0f172a] leading-tight select-all">
          {value}
        </span>
      </div>

      {/* Card Footer (Subtext & optional trends indicators) */}
      <div className="flex items-center justify-between border-t border-slate-50 pt-1.5 mt-1">
        <span className="text-[10px] text-slate-500 truncate max-w-[130px]">{subtext}</span>
        {trend && (
          <div className={`flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
            trend.isPositive 
              ? "bg-green-50 text-green-700 border border-green-150" 
              : "bg-red-50 text-red-700 border border-red-150"
          }`}>
            {trend.isPositive ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
            {trend.val}
          </div>
        )}
      </div>
    </div>
  );
}
