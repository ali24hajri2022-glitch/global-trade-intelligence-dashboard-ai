import { useState, useRef, useEffect, useMemo } from "react";
import { 
  Bot, 
  Send, 
  Sparkles, 
  CornerDownLeft, 
  MessageSquare, 
  Trash2,
  HelpCircle,
  TrendingDown,
  Clock
} from "lucide-react";
import { DashboardFilters, AdvancedAnalyticsResult, YoYData } from "../types";
import { formatUSD } from "../utils";

interface ChatMessage {
  id: string;
  role: "user" | "copilot";
  content: string;
  timestamp: string;
}

interface AiTradeCopilotProps {
  analytics: AdvancedAnalyticsResult;
  isDarkMode?: boolean;
}

export default function AiTradeCopilot({ 
  analytics, 
  isDarkMode = false 
}: AiTradeCopilotProps) {
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-msg",
      role: "copilot",
      content: `### 🏢 مرحباً بك في مساعد التجارة المتقدم (Enterprise Trade Advisor)
أنا مستشارك الخاص المزود بالذكاء الاصطناعي لتحليل الموازين التجارية ومطابقة اللوائح الجمركية العالمية.

**يمكنك طرح أي أسئلة جمركية أو طلب تحليلات فورية مثل:**
* "أهلاً ومرحباً بك، ما هي الدولة الأكثر نمواً؟"
* "لماذا تسجل الصادرات انخفاضاً نسبياً في هذه المحفظة؟"
* "ما هي الشحنات الأكثر عقبة وتشديداً في موانئ الدخول؟"
* "اعطني تنبؤات الربع القادم."`,
      timestamp: new Date().toLocaleTimeString()
    }
  ]);

  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll down chats
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Quick prompt autocomplete templates
  const autoPrompts = [
    { text: "الدولة الأسرع نمواً", en: "Which country is growing fastest?" },
    { text: "تراجع الصادرات والميزان التجاري", en: "Why did exports decline?" },
    { text: "شحنات التهديد المرتفع والامتثال", en: "Show highest-risk factors" },
    { text: "تنبؤات الربع القادم", en: "Forecast next quarter exports" }
  ];

  // Compile active metrics to hand to the server-side LLM
  const getMetricsPayload = useMemo(() => {
    const balStatus = analytics.tradeBalance.isSurplus ? "ميزان رابح (Surplus)" : "عجز مؤقت (Deficit)";
    const totalCount = analytics.dataQuality.totalTransactions;
    
    return {
      totalTrade: formatUSD(analytics.landedCost.tradeValue),
      totalImports: formatUSD(analytics.tradeBalance.imports),
      totalExports: formatUSD(analytics.tradeBalance.exports),
      tradeBalance: formatUSD(analytics.tradeBalance.balance),
      balanceState: balStatus,
      riskRate: `${analytics.riskIntelligence.highRiskPercent.toFixed(1)}%`,
      highRiskTransactionsCount: analytics.riskIntelligence.highRiskCount,
      topCongestedPort: analytics.portAnalytics.sort((a,b)=>b.capacityLevel - a.capacityLevel)[0]?.portName || "مرفأ شنغهاي الرئيسي",
      activeCountriesCount: analytics.dataQuality.activeCountries,
      topGainerCountry: analytics.gainers.countries[0]?.name || "الولايات المتحدة الأمريكية",
      topProductCat: analytics.gainers.products[0]?.name || "معدات طبية وقطع غيار"
    };
  }, [analytics]);

  // Dispatch message query
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Direct call to our secure newly created endpoint
      const response = await fetch("/api/gemini/copilot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(-10), // Pass recent context limits
          metricsSummary: getMetricsPayload
        })
      });

      if (!response.ok) {
        throw new Error("Failed to compile Copilot dialogue query.");
      }

      const data = await response.json();
      
      const copilotMsg: ChatMessage = {
        id: `copilot-${Date.now()}`,
        role: "copilot",
        content: data.response || "عذراً، لم أستطع توليد رد في الوقت الحالي. يرجى مراجعة الاتصال وإعادة المحاولة.",
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, copilotMsg]);
    } catch (err: any) {
      console.error("Copilot request error:", err);
      
      const errorMsg: ChatMessage = {
        id: `copilot-err-${Date.now()}`,
        role: "copilot",
        content: `### ❌ عذراً، حدث خطأ في الخادم أثناء معالجة الطلب
تأكد من تكوين مفتاح **GEMINI_API_KEY** في خيار السكرت جوب في الإعدادات بشكل صحيح.
*خطأ التقرير:* ${err.message || "An error occurred."}`,
        timestamp: new Date().toLocaleTimeString()
      };
      
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: "init-msg",
        role: "copilot",
        content: "### 🏢 مساعد التجارة المتقدم متصل بنجاح\nيرجى طرح استفسارك الجمركي أو الفني لتحليل المؤشرات الهيكلية للمبادلات الدولية.",
        timestamp: new Date().toLocaleTimeString()
      }
    ]);
  };

  // Custom parser to format Arabic Markdown nicely without heavy dependency assets
  const formatMarkdownToJSX = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Headings
      if (line.startsWith("###")) {
        return (
          <h4 key={idx} className="text-xs font-black text-slate-900 dark:text-slate-100 mt-2 mb-1.5 border-b border-slate-700/10 pb-0.5">
            {line.replace("###", "").trim()}
          </h4>
        );
      }
      if (line.startsWith("##")) {
        return (
          <h3 key={idx} className="text-sm font-extrabold text-[#6366f1] mt-2 mb-1.5">
            {line.replace("##", "").trim()}
          </h3>
        );
      }
      // Bullets
      if (line.trim().startsWith("*") || line.trim().startsWith("-")) {
        const cleanContent = line.replace(/^[\s*-]+/, "").trim();
        return (
          <li key={idx} className="text-[11px] leading-relaxed mb-1 pr-3 list-none relative before:content-['•'] before:absolute before:right-0 before:text-indigo-500 font-sans">
            {cleanContent}
          </li>
        );
      }
      // Empty lines
      if (!line.trim()) {
        return <div key={idx} className="h-1" />;
      }
      // Normal Line
      return (
        <p key={idx} className="text-[11px] text-slate-700 dark:text-slate-300 leading-normal mb-1 font-sans">
          {line}
        </p>
      );
    });
  };

  return (
    <div className={`p-4 rounded-xl border flex flex-col h-[400px] ${
      isDarkMode 
        ? "bg-slate-900 border-slate-800 text-slate-100" 
        : "bg-white border-slate-100 text-slate-800"
    } shadow-sm overflow-hidden`}>
      
      {/* Title Header */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-700/10 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded bg-[#6366f1]/10">
            <Bot className="w-5 h-5 text-[#6366f1]" />
          </div>
          <div>
            <h3 className="text-sm font-bold font-sans">Strategic AI Trade Copilot</h3>
            <p className="text-[10px] text-slate-500 font-mono">Generative C-Suite Dialogue Assistant</p>
          </div>
        </div>

        {/* Clear chat logs button */}
        <button
          onClick={handleClear}
          title="Clear conversational logs"
          className={`p-1.5 rounded-lg transition hover:text-rose-500 ${
            isDarkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-150 text-slate-500"
          }`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Center Messages Screen Area */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 mb-2">
        {messages.map((msg) => {
          const isCopilot = msg.role === "copilot";
          return (
            <div 
              key={msg.id}
              className={`flex flex-col max-w-[85%] ${
                isCopilot ? "self-start text-right pr-2" : "self-end ml-auto text-left pl-2"
              }`}
              style={{ alignSelf: isCopilot ? "flex-start" : "flex-end" }}
            >
              <div className="flex items-center gap-1.5 mb-1 flex-wrap" style={{ flexDirection: isCopilot ? "row-reverse" : "row" }}>
                <span className="text-[9px] font-bold font-mono tracking-wide text-[#6366f1]">
                  {isCopilot ? "TRADE_COPILOT_AI" : "EXECUTIVE_OFFICER"}
                </span>
                <span className="text-[8px] font-mono text-slate-500">[{msg.timestamp}]</span>
              </div>

              {/* Msg Box Bubble */}
              <div className={`p-2.5 rounded-xl border text-slate-800 dark:text-slate-100 leading-relaxed font-mono ${
                isCopilot 
                  ? (isDarkMode ? "bg-slate-950/40 border-slate-800" : "bg-neutral-50/70 border-slate-100")
                  : "bg-indigo-600/10 border-indigo-500/20 text-slate-900"
              }`}>
                {isCopilot ? (
                  <div className="direction-rtl text-right font-sans">
                    {formatMarkdownToJSX(msg.content)}
                  </div>
                ) : (
                  <div className="text-left font-sans text-[11px] font-medium pre-wrap leading-normal">
                    {msg.content}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* loading typing indicator */}
        {isLoading && (
          <div className="flex flex-col max-w-[80%] self-start text-right pr-2">
            <span className="text-[9px] font-mono text-indigo-500 mb-1">ANALYZING TRADE MATRIX_</span>
            <div className={`p-3 rounded-xl border flex items-center gap-2 ${
              isDarkMode ? "bg-slate-950/40 border-slate-800" : "bg-neutral-50/70 border-slate-100"
            }`}>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.4s]" />
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Running LLM generation...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Autocomplete Quick Prompt Bullet pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-1 mb-2 whitespace-nowrap scrollbar-none">
        {autoPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(p.en)}
            disabled={isLoading}
            className={`p-1 px-2.5 rounded-full text-[9px] font-mono transition border ${
              isDarkMode 
                ? "bg-slate-950/50 border-slate-800 hover:bg-slate-800 text-slate-400" 
                : "bg-slate-50 border-slate-200 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-150 text-slate-600"
            }`}
          >
            {p.text}
          </button>
        ))}
      </div>

      {/* Message input area */}
      <div className={`flex items-center gap-1.5 p-1 rounded-xl border focus-within:border-[#6366f1] transition ${
        isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"
      }`}>
        <input
          type="text"
          placeholder="Ask analytical questions (Arabic/English)..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSendMessage(inputValue);
          }}
          className="flex-1 bg-transparent px-3 py-1 text-xs focus:outline-none text-slate-800 dark:text-slate-100"
        />
        <button
          onClick={() => handleSendMessage(inputValue)}
          disabled={isLoading || !inputValue.trim()}
          className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition disabled:opacity-40"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
}
