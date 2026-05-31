import { useState, useEffect, useMemo } from "react";
import { 
  Ship, 
  MapPin, 
  Clock, 
  Activity, 
  Truck, 
  Anchor, 
  AlertTriangle,
  Play,
  Pause,
  RefreshCw
} from "lucide-react";
import { AdvancedAnalyticsResult, TradeRecord } from "../types";

interface SupplyChainCommandCenterProps {
  analytics: AdvancedAnalyticsResult;
  filteredData: TradeRecord[];
  isDarkMode?: boolean;
}

// Shipping lines paths definition
interface ShippingLane {
  id: string;
  from: string;
  to: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  vesselName: string;
  status: "In Transit" | "Arrived" | "Delayed";
  progress: number; // 0-100
  eta: string;
}

export default function SupplyChainCommandCenter({ 
  analytics, 
  filteredData, 
  isDarkMode = false 
}: SupplyChainCommandCenterProps) {
  
  // Real-Time animated shipping lines (Phase 8)
  const [lanes, setLanes] = useState<ShippingLane[]>([
    { id: "lane-1", from: "Shanghai", to: "Los Angeles", startX: 45, startY: 35, endX: 280, endY: 55, vesselName: "APL GALAXY", status: "In Transit", progress: 32, eta: "4 Days" },
    { id: "lane-2", from: "Jeddah", to: "Rotterdam", startX: 130, startY: 85, endX: 100, endY: 30, vesselName: "MSC ANTIGRAVITY", status: "In Transit", progress: 68, eta: "2 Days" },
    { id: "lane-3", from: "Tokyo", to: "Sydney", startX: 70, startY: 42, endX: 85, endY: 130, vesselName: "MAERSK EMPRESS", status: "Delayed", progress: 85, eta: "8 Hours (Customs Hold)" },
    { id: "lane-4", from: "Hamburg", to: "Santos", startX: 95, startY: 30, endX: 110, endY: 120, vesselName: "COSCO ADVENTURE", status: "In Transit", progress: 14, eta: "11 Days" }
  ]);

  // Operational streaming logs
  const [tickerLogs, setTickerLogs] = useState<string[]>([
    "INFO [08:32:10] Container G_348 cleared таможня reviews at Melbourne",
    "WARN [08:45:19] Port of Shanghai capacity reached 88% - high berth backlogs",
    "INFO [09:12:44] Carrier COSCO ADVENTURE embarked Hamburg terminal",
    "WARN [09:30:11] Vessel Tokyo Express rerouted to bypass typhoons near Marianas"
  ]);

  const [isPlaying, setIsPlaying] = useState(true);

  // Drive animation ticks
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      // 1. Advance ship progressions
      setLanes(prev => prev.map(lane => {
        let nextProg = lane.progress + (Math.random() * 1.5 + 0.2);
        let status = lane.status;
        let progress = parseFloat(nextProg.toFixed(1));
        
        if (progress >= 100) {
          progress = 0;
          status = "In Transit";
        } else if (progress > 80 && lane.id === "lane-3") {
          status = "Delayed"; // Tokyo to Sydney remains held
        }

        return { ...lane, progress, status };
      }));

      // 2. Randomly append operational ticker logs
      if (Math.random() > 0.65) {
        const events = [
          `INFO [${new Date().toLocaleTimeString()}] Vessel MSC ANTIGRAVITY reported normal coordinates on Jeddah-Suez link`,
          `WARN [${new Date().toLocaleTimeString()}] Customs review backlog increased by +12 mins at Port Rotterdam`,
          `INFO [${new Date().toLocaleTimeString()}] Bulk-carrier MAERSK EMPRESS anchoring operations started`,
          `WARN [${new Date().toLocaleTimeString()}] Port of Seattle reported local pilot shortage delays on dock berth 4`,
          `INFO [${new Date().toLocaleTimeString()}] Manifest verified: ${filteredData[Math.floor(Math.random() * filteredData.length)]?.Company || "Global Logistics"} shipments certified`
        ];
        const newLog = events[Math.floor(Math.random() * events.length)];
        setTickerLogs(prev => [newLog, ...prev].slice(0, 50));
      }

    }, 1500);

    return () => clearInterval(interval);
  }, [isPlaying, filteredData]);

  // Lead times calculations
  const avgLeadTimes = {
    Sea: 24, // Days
    Air: 3,
    Road: 6,
    Rail: 11
  };

  // Delivery confidence score based on completed shipment ratios
  const deliveryConfidence = useMemo(() => {
    const perf = analytics.shipmentPerformance;
    const score = perf.deliveredPercent + (perf.pendingPercent * 0.4);
    return Math.min(100, Math.round(score));
  }, [analytics]);

  return (
    <div className={`p-4 rounded-xl border ${
      isDarkMode 
        ? "bg-slate-900 border-slate-800 text-slate-100" 
        : "bg-white border-slate-100 text-slate-800"
    } shadow-sm overflow-hidden flex flex-col h-[400px]`}>
      
      {/* Header Panel */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-700/10 mb-3">
        <div className="flex items-center gap-2">
          <Anchor className="w-5 h-5 text-sky-500 animate-pulse" />
          <div>
            <h3 className="text-sm font-bold font-sans">Supply Chain Command Center</h3>
            <p className="text-[10px] text-slate-500 font-mono">Live Freight Navigation & Fleet Operations Room</p>
          </div>
        </div>

        {/* Play/Pause controls */}
        <div className="flex items-center gap-1.5 text-xs font-mono">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`p-1 px-2.5 rounded-md flex items-center gap-1 transition ${
              isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-slate-300" : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? "Live Tracking" : "Tracking Paused"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        
        {/* Left Side: Dynamic Fleet Tracking Map Canvas */}
        <div className="col-span-1 lg:col-span-8 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono mb-1.5 block">
            ⚓ Fleet Movement & Active Trade Lanes
          </span>
          
          <div className={`relative flex-1 rounded-lg border flex flex-col justify-between p-2 overflow-hidden ${
            isDarkMode ? "bg-slate-950 border-slate-800" : "bg-blue-50/10 border-slate-200"
          }`}>
            
            {/* SVG Visual map grid line layer */}
            <svg className="absolute inset-0 w-full h-full opacity-35" preserveAspectRatio="none">
              <defs>
                <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke={isDarkMode ? "#1e293b" : "#cbd5e1"} strokeWidth="0.5"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              {/* Draw Shipping lane vectors */}
              {lanes.map((lane) => (
                <g key={lane.id}>
                  {/* Path lane dot lines */}
                  <line 
                    x1={`${lane.startX}`} y1={`${lane.startY}`} 
                    x2={`${lane.endX}`} y2={`${lane.endY}`} 
                    stroke={lane.status === "Delayed" ? "#f59e0b" : "#6366f1"} 
                    strokeWidth="1.2" 
                    strokeDasharray="4 4"
                  />
                  {/* Blinking animated ship location node */}
                  {(() => {
                    const progressRatio = lane.progress / 100;
                    const shipX = lane.startX + (lane.endX - lane.startX) * progressRatio;
                    const shipY = lane.startY + (lane.endY - lane.startY) * progressRatio;

                    return (
                      <g>
                        <circle cx={shipX} cy={shipY} r="4.5" fill={lane.status === "Delayed" ? "#f59e0b" : "#38bdf8"} className="animate-ping" />
                        <circle cx={shipX} cy={shipY} r="3" fill={lane.status === "Delayed" ? "#d97706" : "#0284c7"} />
                        <text x={shipX + 6} y={shipY + 3} fontSize="7" fontFamily="monospace" fill={isDarkMode ? "#94a3b8" : "#475569"}>
                          {lane.vesselName} ({lane.progress.toFixed(0)}%)
                        </text>
                      </g>
                    );
                  })()}
                </g>
              ))}
            </svg>

            {/* Fictional Port terminal indicator dots */}
            <div className="absolute top-[35px] left-[45px] flex items-center gap-1 pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[8px] font-mono font-bold text-slate-500">Shanghai Hub</span>
            </div>
            <div className="absolute top-[85px] left-[130px] flex items-center gap-1 pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[8px] font-mono font-bold text-slate-500">Jeddah Port</span>
            </div>
            <div className="absolute top-[30px] left-[100px] flex items-center gap-1 pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-[8px] font-mono font-bold text-slate-500">Rotterdam Hub</span>
            </div>
            <div className="absolute top-[55px] left-[280px] flex items-center gap-1 pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
              <span className="text-[8px] font-mono font-bold text-slate-500">Los Angeles</span>
            </div>

            {/* Quick stats floating cards overlay */}
            <div className="mt-auto z-10 grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-500/5 backdrop-blur-xs p-1.5 rounded-lg border border-slate-700/10">
              {lanes.map((lane) => (
                <div key={lane.id} className="p-1 rounded bg-slate-900/40 text-[8px] font-mono">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-400 truncate max-w-[50px]">{lane.vesselName}</span>
                    <span className={lane.status === "Delayed" ? "text-amber-500" : "text-emerald-500"}>{lane.status}</span>
                  </div>
                  <div className="text-slate-500 mt-0.5">{lane.from} ➔ {lane.to}</div>
                  <div className="text-sky-400 mt-0.5">ETA: {lane.eta}</div>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Right Side: Lead times and Live telemetry scrolling feed */}
        <div className="col-span-1 lg:col-span-4 flex flex-col gap-3 min-h-0 pl-1">
          
          {/* Key SLA Indicators */}
          <div className="p-2.5 rounded-lg border bg-slate-500/5 border-slate-700/10">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Carrier SLA & Lead Times</span>
            
            <div className="grid grid-cols-2 gap-2 mt-2 font-mono text-[9px]">
              {/* Avg Delivery assurance */}
              <div>
                <span className="text-slate-500 text-[8px]">SLA DELIVERY RATE</span>
                <div className="text-xs font-black text-emerald-500 mt-1">{deliveryConfidence}% On Time</div>
              </div>
              
              {/* Sea Lead Times */}
              <div>
                <span className="text-slate-500 text-[8px]">AVG OCEAN TRANSIT</span>
                <div className="text-xs font-black text-slate-800 dark:text-slate-100 mt-1">{avgLeadTimes.Sea} Days</div>
              </div>

              {/* Air Lead Times */}
              <div>
                <span className="text-slate-500 text-[8px]">AVG AIR FREIGHT</span>
                <div className="text-xs font-black text-slate-800 dark:text-slate-100 mt-1">{avgLeadTimes.Air} Days</div>
              </div>

              {/* Congestion risk */}
              <div>
                <span className="text-slate-500 text-[8px]">ACTIVE CONGESTION</span>
                <div className="text-xs font-black text-amber-500 mt-1">High at 2 ports</div>
              </div>
            </div>
          </div>

          {/* Operational logs */}
          <div className="flex-1 flex flex-col min-h-0 p-2.5 rounded-lg border bg-slate-500/5 border-slate-700/10">
            <span className="text-[10px] mb-1.5 font-bold text-slate-500 uppercase tracking-widest font-mono flex items-center gap-1">
              <Activity className="w-3.5 h-3.5" />
              Live Operations Ticker logs
            </span>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-mono text-[8px]">
              {tickerLogs.map((log, idx) => {
                const isWarn = log.includes("WARN");
                return (
                  <div 
                    key={idx} 
                    className={`p-1.5 rounded border leading-relaxed ${
                      isWarn 
                        ? "bg-amber-500/5 border-amber-500/10 text-amber-500" 
                        : "bg-slate-500/5 border-slate-400/5 text-slate-700 dark:text-slate-400"
                    }`}
                  >
                    {log}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
