import { useState, useMemo } from "react";
import { 
  Bell, 
  BellOff,
  AlertOctagon, 
  AlertTriangle, 
  Info, 
  Check, 
  X, 
  Search, 
  Filter,
  CheckCheck,
  Zap
} from "lucide-react";
import { AdvancedAnalyticsResult, TradeAlert } from "../types";

interface AlertCenterProps {
  analytics: AdvancedAnalyticsResult;
  isDarkMode?: boolean;
  onAlertTriggered?: (alert: TradeAlert) => void;
  auditLogger?: (action: string, details: string) => void;
}

export default function AlertCenter({ 
  analytics, 
  isDarkMode = false,
  onAlertTriggered,
  auditLogger
}: AlertCenterProps) {
  // Local state for dynamic list of alerts
  const [alerts, setAlerts] = useState<TradeAlert[]>(() => {
    const list: TradeAlert[] = [];
    const timestamp = new Date().toLocaleTimeString();

    // 1. Port Congestion dynamic alert
    const ports = analytics.portAnalytics;
    const highCongestionPorts = ports.filter(p => p.congestionLevel === "High");
    highCongestionPorts.forEach((p, idx) => {
      list.push({
        id: `alert-port-${idx}`,
        title: `حالة اختناق شديد: ${p.portName}`,
        description: `تجاوز مستوى الازدحام التشغيلي للميناء الحد المسموح به ليصل إلى مستوى حرج (${p.congestionLevel}) بمعدل إشغال ${p.capacityLevel}%. يؤثر على تفريغ الشحنات.`,
        type: "critical",
        timestamp,
        metric: "congestion",
        value: `${p.capacityLevel}% space`,
        isAcknowledged: false
      });
    });

    // 2. Risk cargo threat alert
    const riskPercent = analytics.riskIntelligence.highRiskPercent;
    if (riskPercent > 10) {
      list.push({
        id: "alert-risk",
        title: "ارتفاع منسوب الشحنات عالية الخطورة",
        description: `معدل الشحنات المصنفة "عالية المخاطر" بلغ ${riskPercent.toFixed(1)}% من إجمالي المحفظة التشغيلية الحالية. يوصى بتشديد تدابير الفحص الجمركي.`,
        type: "warning",
        timestamp,
        metric: "riskRate",
        value: `${riskPercent.toFixed(1)}% threshold`,
        isAcknowledged: false
      });
    }

    // 3. Trade Balance degradation warning
    const bal = analytics.tradeBalance;
    if (!bal.isSurplus) {
      list.push({
        id: "alert-balance",
        title: "عجز نسبي في ميزان المدفوعات التجاري",
        description: `تجاوز حجم الواردات الجمركية قيمة الصادرات المنفذة بفارق سلبي قدره ${Math.abs(bal.balance / 1e6).toFixed(1)}M دولار مما يشكل عجزاً هيكلياً مؤقتاً.`,
        type: "info",
        timestamp,
        metric: "tradeBalance",
        value: `${bal.isSurplus ? "Surplus" : "Deficit"}`,
        isAcknowledged: false
      });
    }

    // 4. Delayed cargo metrics
    const delays = analytics.shipmentPerformance.delayedCount;
    if (delays > 0) {
      list.push({
        id: "alert-delays",
        title: "تكدس شحنات جمركية تحت المراجعة (On Hold)",
        description: `تم رصد عدد ${delays} شحنات محتجزة لدى سلطات الرقابة أو معلقة للتفتيش والمطابقة. يتطلب تدخلاً فورياً لتفادي غرامات الرصيف.`,
        type: "critical",
        timestamp,
        metric: "delaysCount",
        value: `${delays} cargos on hold`,
        isAcknowledged: false
      });
    }

    // Let's add an Initial Info Alert
    list.push({
      id: "alert-start",
      title: "اتصال منصة الرقابة اللوجستية بنجاح",
      description: "تم تحميل كافة سجلات المنافذ الجمركية والشركات المعتمدة بنجاح للتحليل والتفتيش الآلي الفوري.",
      type: "info",
      timestamp,
      metric: "systemConnection",
      value: "OK",
      isAcknowledged: false
    });

    return list;
  });

  const [activeTab, setActiveTab] = useState<"All" | "critical" | "warning" | "info">("All");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredAlerts = useMemo(() => {
    return alerts.filter(alert => {
      const matchesTab = activeTab === "All" || alert.type === activeTab;
      const matchesSearch = alert.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            alert.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [alerts, activeTab, searchTerm]);

  const stats = useMemo(() => {
    const unread = alerts.filter(a => !a.isAcknowledged).length;
    const criticals = alerts.filter(a => a.type === "critical" && !a.isAcknowledged).length;
    const warnings = alerts.filter(a => a.type === "warning" && !a.isAcknowledged).length;
    const infos = alerts.filter(a => a.type === "info" && !a.isAcknowledged).length;

    return { unread, criticals, warnings, infos };
  }, [alerts]);

  // Actions
  const toggleAcknowledge = (id: string) => {
    setAlerts(prev => prev.map(a => {
      if (a.id === id) {
        const nextState = !a.isAcknowledged;
        if (auditLogger) {
          auditLogger(
            nextState ? "Acknowledge Alert" : "Unacknowledge Alert", 
            `Alert ID: ${id} set to ${nextState ? "Acknowledged" : "Active"}`
          );
        }
        return { ...a, isAcknowledged: nextState };
      }
      return a;
    }));
  };

  const acknowledgeAll = () => {
    setAlerts(prev => prev.map(a => ({ ...a, isAcknowledged: true })));
    if (auditLogger) {
      auditLogger("Acknowledge All Alerts", "Cleared all active pending control tower alerts");
    }
  };

  // Generate test simulated alerts dynamically
  const triggerDemoAlert = () => {
    const types: ("critical" | "warning" | "info")[] = ["critical", "warning", "info"];
    const chosenType = types[Math.floor(Math.random() * types.length)];
    const time = new Date().toLocaleTimeString();
    
    let demo: TradeAlert;

    if (chosenType === "critical") {
      demo = {
        id: `alert-demo-${Date.now()}`,
        title: "مخالفة جمركية: تصريح شحن مغلوط",
        description: "تم رصد تباين بنسبة 45% بين كمية المواد المصرح عنها فعلياً في الفاتورة والوزن الفعلي للحاوية بمرفأ الوصول. شحنة الشركة التجارية محتجزة حالياً.",
        type: "critical",
        timestamp: time,
        metric: "customsFraud",
        value: "Discrepancy detected",
        isAcknowledged: false
      };
    } else if (chosenType === "warning") {
      demo = {
        id: `alert-demo-${Date.now()}`,
        title: "ارتفاع مؤشر تكاليف الشحن البحري",
        description: "تجاوز متوسط تكلفة شحن الحاويات الـ FEU على ممر بورت سعيد-لوس أنجلوس حاجز $4,500 للرحلة الواحدة بزيادة مباغتة بلغت +14%.",
        type: "warning",
        timestamp: time,
        metric: "freightCharge",
        value: "+14.2% spike",
        isAcknowledged: false
      };
    } else {
      demo = {
        id: `alert-demo-${Date.now()}`,
        title: "موافقات المطابقة البيئية واللوائح الجديدة",
        description: "دخلت اللائحة التنفيذية رقم ISO-14001 لتتبع المحتوى الكربوني للشحنات حيز النفاذ على خطوط التجارة ومصافي المنتجات.",
        type: "info",
        timestamp: time,
        metric: "decarbonization",
        value: "Regulatory active",
        isAcknowledged: false
      };
    }

    setAlerts(prev => [demo, ...prev]);
    if (onAlertTriggered) onAlertTriggered(demo);
    if (auditLogger) {
      auditLogger("Simulate Control Alert", `Triggered real-time ${chosenType.toUpperCase()} bulletin: ${demo.title}`);
    }
  };

  return (
    <div className={`p-4 rounded-xl border ${
      isDarkMode 
        ? "bg-slate-900 border-slate-800 text-slate-100" 
        : "bg-white border-slate-100 text-slate-800"
    } shadow-sm flex flex-col h-[400px]`}>
      
      {/* Upper header controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4 pb-3 border-b border-slate-700/10">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bell className="w-5 h-5 text-[#6366f1]" />
            {stats.unread > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-rose-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center animate-bounce">
                {stats.unread}
              </span>
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold font-sans">Enterprise Alert Center</h3>
            <p className="text-[10px] text-slate-500 font-mono">Real-Time Threat Notifications</p>
          </div>
        </div>

        {/* Action triggers */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <button
            onClick={triggerDemoAlert}
            className={`p-1 px-2.5 rounded-md text-[10px] font-mono flex items-center gap-1 transition ${
              isDarkMode 
                ? "bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-400" 
                : "bg-cyan-50/50 hover:bg-cyan-50 border border-cyan-100 text-cyan-700"
            }`}
          >
            <Zap className="w-3 h-3" />
            Simulate Event
          </button>
          
          <button
            onClick={acknowledgeAll}
            disabled={stats.unread === 0}
            className={`p-1 px-2.5 rounded-md text-[10px] font-mono flex items-center gap-1 transition disabled:opacity-40 ${
              isDarkMode 
                ? "bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300" 
                : "bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600"
            }`}
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Ack All
          </button>
        </div>
      </div>

      {/* Tabs and search filters */}
      <div className="flex flex-col sm:flex-row gap-2 mb-3">
        {/* tabs */}
        <div className="flex bg-slate-500/10 p-0.5 rounded-lg text-xs font-mono">
          {[
            { id: "All", label: "All", count: alerts.length },
            { id: "critical", label: "Critical", count: alerts.filter(a => a.type === "critical").length, color: "text-rose-500 font-bold" },
            { id: "warning", label: "Warnings", count: alerts.filter(a => a.type === "warning").length, color: "text-amber-500 font-bold" },
            { id: "info", label: "Info", count: alerts.filter(a => a.type === "info").length, color: "text-blue-500" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-2 py-1 rounded-md transition text-[10px] ${
                activeTab === tab.id
                  ? (isDarkMode ? "bg-slate-800 text-white shadow-xs" : "bg-white text-slate-900 shadow-xs")
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <span className={tab.color}>{tab.label}</span> ({tab.count})
            </button>
          ))}
        </div>

        {/* search */}
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search active warnings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-8 pr-3 py-1 text-xs rounded-lg border focus:outline-none transition ${
              isDarkMode 
                ? "bg-slate-950 border-slate-800 text-slate-200 focus:border-[#6366f1]" 
                : "bg-slate-50 border-slate-200 text-slate-700 focus:border-[#6366f1]"
            }`}
          />
        </div>
      </div>

      {/* Alert bulletins listing */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-2">
        {filteredAlerts.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-center text-slate-400 font-mono py-8">
            <BellOff className="w-8 h-8 opacity-40 mb-2" />
            <span className="text-xs">No notifications found match query</span>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const isCritical = alert.type === "critical";
            const isWarning = alert.type === "warning";
            
            let bulletColor = "bg-blue-500";
            let borderColor = "border-blue-500/10 hover:border-blue-500/20";
            let IconComp = <Info className="w-4 h-4 text-blue-500" />;
            
            if (isCritical) {
              bulletColor = "bg-rose-500";
              borderColor = "border-rose-500/10 hover:border-rose-500/30";
              IconComp = <AlertOctagon className="w-4 h-4 text-rose-500" />;
            } else if (isWarning) {
              bulletColor = "bg-amber-500";
              borderColor = "border-amber-500/10 hover:border-amber-500/30";
              IconComp = <AlertTriangle className="w-4 h-4 text-amber-500" />;
            }

            return (
              <div 
                key={alert.id}
                className={`p-2.5 rounded-lg border transition flex gap-2.5 items-start relative ${
                  alert.isAcknowledged ? "opacity-60 bg-slate-500/5 hover:opacity-90" : "bg-slate-400/5"
                } ${borderColor}`}
              >
                {/* Type Bullet */}
                <div className="mt-0.5">
                  {IconComp}
                </div>

                {/* Body Content */}
                <div className="flex-1 min-w-0 pr-6">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold font-sans text-slate-900 dark:text-slate-100">
                      {alert.title}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-slate-500">
                      [{alert.timestamp}]
                    </span>
                    {alert.isAcknowledged && (
                      <span className="text-[8px] bg-slate-500/15 text-slate-500 font-mono px-1 rounded">
                        Acknowledged
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-normal text-right font-sans">
                    {alert.description}
                  </p>
                  <div className="text-[9px] mt-1 text-[#6366f1] font-mono">
                    Variable: {alert.metric} = {alert.value}
                  </div>
                </div>

                {/* Close/Ack toggle */}
                <button
                  onClick={() => toggleAcknowledge(alert.id)}
                  title={alert.isAcknowledged ? "Mark Unacknowledged" : "Acknowledge alert"}
                  className={`absolute top-2.5 right-2 p-1 rounded transition hover:scale-105 ${
                    isDarkMode 
                      ? "hover:bg-slate-800 text-slate-400 hover:text-slate-200" 
                      : "hover:bg-slate-100 text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {alert.isAcknowledged ? (
                    <X className="w-3.5 h-3.5" />
                  ) : (
                    <Check className="w-3.5 h-3.5 text-emerald-500 font-bold" />
                  )}
                </button>
              </div>
            );
          })
        )}
      </div>
      
    </div>
  );
}
