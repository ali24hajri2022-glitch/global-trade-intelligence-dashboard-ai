import { useMemo } from "react";
import { Filter, RotateCcw } from "lucide-react";
import { DashboardFilters } from "../types";

interface SlicersPanelProps {
  filters: DashboardFilters;
  onChange: (key: keyof DashboardFilters, value: string) => void;
  onReset: () => void;
  slicerOptions: {
    years: string[];
    tradeTypes: string[];
    countries: string[];
    categories: string[];
    risks: string[];
  };
}

export default function SlicersPanel({
  filters,
  onChange,
  onReset,
  slicerOptions
}: SlicersPanelProps) {
  
  // Custom renderer for a single slicer block
  const renderSlicerBlock = (
    title: string,
    key: keyof DashboardFilters,
    options: string[],
    currentValue: string
  ) => {
    return (
      <div 
        className="bg-white border border-slate-200 rounded-lg flex flex-col justify-between p-1.5 shadow-sm transition hover:shadow"
        style={{
          width: "172px", // 4.6 cm equivalent (approx 172px in normal screen metric)
          height: "82px",  // 2.1 cm equivalent (approx 82px in normal screen metric)
        }}
      >
        <div className="flex justify-between items-center px-1 pb-1 border-b border-slate-100">
          <span className="text-[10px] font-bold text-[#0f172a] uppercase tracking-wider">{title}</span>
          <span className="text-[8px] font-semibold text-slate-400">Slicer</span>
        </div>
        
        {/* Dropdown or Horizontal Scroll selector to fit within 2.1cm cleanly */}
        <select
          value={currentValue}
          onChange={(e) => onChange(key, e.target.value)}
          className={`w-full text-xs font-medium py-1 px-1.5 rounded border focus:outline-none focus:ring-1 focus:ring-blue-500 transition cursor-pointer ${
            currentValue !== "All"
              ? "bg-[#2563eb] border-[#2563eb] text-white font-bold"
              : "bg-white border-[#cbd5e1] text-slate-800"
          }`}
        >
          {options.map((opt) => (
            <option 
              key={opt} 
              value={opt}
              className={currentValue === opt ? "bg-blue-600 text-white" : "bg-white text-slate-900"}
            >
              {opt === "All" ? `All ${title}s` : opt}
            </option>
          ))}
        </select>
        
        {/* Selected indicator label */}
        <div className="text-[8px] font-mono text-slate-500 text-right truncate pr-1">
          {currentValue !== "All" ? `Active: ${currentValue}` : "No filter"}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 flex flex-wrap items-center gap-2 justify-between">
      <div className="flex items-center gap-1.5 text-slate-700">
        <Filter className="w-4 h-4 text-slate-500" />
        <span className="font-bold text-xs uppercase text-slate-800">Advanced Slicers Panel</span>
      </div>

      {/* Slicers Collection */}
      <div className="flex flex-wrap items-center gap-2.5">
        {renderSlicerBlock("Year", "year", slicerOptions.years, filters.year)}
        {renderSlicerBlock("Trade Type", "tradeType", slicerOptions.tradeTypes, filters.tradeType)}
        {renderSlicerBlock("Country", "country", slicerOptions.countries, filters.country)}
        {renderSlicerBlock("Category", "productCategory", slicerOptions.categories, filters.productCategory)}
        {renderSlicerBlock("Risk", "riskLevel", slicerOptions.risks, filters.riskLevel)}
      </div>

      {/* Reset Filter Button */}
      <button
        onClick={onReset}
        className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-600 hover:text-red-600 bg-white hover:bg-red-50 px-2.5 py-1.5 rounded-md border border-slate-200 hover:border-red-200 transition cursor-pointer"
      >
        <RotateCcw className="w-3 h-3" />
        Clear Filters
      </button>
    </div>
  );
}
