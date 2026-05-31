import { useState, useMemo } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

interface TimelineSlicerProps {
  onRangeChange: (range: { start: string; end: string } | null) => void;
}

const MONTHS_LIST = [
  { label: "Jan", val: "01" },
  { label: "Feb", val: "02" },
  { label: "Mar", val: "03" },
  { label: "Apr", val: "04" },
  { label: "May", val: "05" },
  { label: "Jun", val: "06" },
  { label: "Jul", val: "07" },
  { label: "Aug", val: "08" },
  { label: "Sep", val: "09" },
  { label: "Oct", val: "10" },
  { label: "Nov", val: "11" },
  { label: "Dec", val: "12" }
];

export default function TimelineSlicer({ onRangeChange }: TimelineSlicerProps) {
  const [selectedYear, setSelectedYear] = useState<"2024" | "2025">("2025");
  // Indices 0 - 11 representing start and end of highlighted range
  const [startIndex, setStartIndex] = useState<number>(0);
  const [endIndex, setEndIndex] = useState<number>(11);

  const handleMonthClick = (idx: number) => {
    if (startIndex === idx && endIndex === idx) {
      // Reset to whole year
      setStartIndex(0);
      setEndIndex(11);
      onRangeChange(null);
    } else if (startIndex !== idx && endIndex === 11 && startIndex === 0) {
      setStartIndex(idx);
      setEndIndex(idx);
      updateRange(selectedYear, idx, idx);
    } else if (startIndex === endIndex) {
      if (idx < startIndex) {
        setStartIndex(idx);
        updateRange(selectedYear, idx, endIndex);
      } else {
        setEndIndex(idx);
        updateRange(selectedYear, startIndex, idx);
      }
    } else {
      setStartIndex(idx);
      setEndIndex(idx);
      updateRange(selectedYear, idx, idx);
    }
  };

  const updateRange = (year: string, start: number, end: number) => {
    const startMonth = MONTHS_LIST[start].val;
    const endMonth = MONTHS_LIST[end].val;
    onRangeChange({
      start: `${year}-${startMonth}-01`,
      end: `${year}-${endMonth}-31`
    });
  };

  const toggleYear = (yr: "2024" | "2025") => {
    setSelectedYear(yr);
    // Reset range indexes when swapping years and emit correct range
    setStartIndex(0);
    setEndIndex(11);
    onRangeChange({
      start: `${yr}-01-01`,
      end: `${yr}-12-31`
    });
  };

  const selectedPeriodLabel = useMemo(() => {
    if (startIndex === 0 && endIndex === 11) {
      return `Full Year ${selectedYear}`;
    }
    return `${MONTHS_LIST[startIndex].label} - ${MONTHS_LIST[endIndex].label} ${selectedYear}`;
  }, [selectedYear, startIndex, endIndex]);

  return (
    <div 
      className="bg-white border border-slate-200 rounded-lg flex flex-col justify-between overflow-hidden shadow-sm"
      style={{
        width: "100%", // Adapts nicely inside column grids but enforces Power BI proportions
        height: "148px", // Compact 4cm height equivalent
      }}
    >
      {/* Header section colored in RGB(248, 250, 252) */}
      <div className="bg-[#f8fafc] px-3 py-1.5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-blue-600" />
          <span className="text-[10px] font-semibold text-slate-700 uppercase tracking-wider">Trading Timeline</span>
        </div>
        <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-full">
          {selectedPeriodLabel}
        </span>
      </div>

      {/* Year Selection Toggle */}
      <div className="flex items-center justify-between px-3 mt-1.5">
        <button
          onClick={() => toggleYear("2024")}
          className={`flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded transition ${
            selectedYear === "2024"
              ? "bg-[#2563eb] text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <ChevronLeft className="w-3 h-3" />
          2024 FY
        </button>
        <span className="text-[9px] text-slate-400 font-mono">Select Months Range</span>
        <button
          onClick={() => toggleYear("2025")}
          className={`flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded transition ${
            selectedYear === "2025"
              ? "bg-[#2563eb] text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          2025 FY
          <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      {/* Grid of Months (Timeline selected block vs unselected blocks) */}
      <div className="grid grid-cols-6 gap-1 px-3 pb-2 mt-1">
        {MONTHS_LIST.map((m, idx) => {
          const isSelected = idx >= startIndex && idx <= endIndex;
          return (
            <button
              key={m.val}
              onClick={() => handleMonthClick(idx)}
              className={`text-[10px] font-medium py-1.5 rounded transition text-center border ${
                isSelected
                  ? "bg-[#2563eb] border-[#2563eb] text-white hover:bg-blue-700 shadow-sm"
                  : "bg-[#f1f5f9] border-[#e2e8f0] text-slate-700 hover:bg-slate-200"
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
