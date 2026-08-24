import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  X,
  Sparkles,
  RefreshCw,
  Trash2,
  BrainCircuit,
  Copy,
  Check,
  User,
} from "lucide-react";
import { ChatMessage } from "../types";
import { sendChatMessage } from "../services/api";

interface GeminiChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  currentTabContext?: string;
}

export const GeminiChatbot: React.FC<GeminiChatbotProps> = ({
  isOpen,
  onClose,
  currentTabContext,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      role: "assistant",
      content:
        "Welcome to the Power Platform Architect for IP Solutions.\nI am your AI Architect. I can help you design and protect your IP portfolio. What would you like to do today?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const inputRef = useRef<HTMLTextAreaElement | HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const messageText = textToSend || input;
    if (!messageText.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: "user-" + Date.now(),
      role: "user",
      content: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const historyPayload = messages.map((m) => ({
        role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
        content: m.content,
      }));
      historyPayload.push({ role: "user", content: messageText });

      const response = await sendChatMessage({
        messages: historyPayload,
        context: currentTabContext || "Power Platform Architect for IP Solutions",
      });

      const botMessage: ChatMessage = {
        id: "bot-" + Date.now(),
        role: "assistant",
        content: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      const errorMessage: ChatMessage = {
        id: "err-" + Date.now(),
        role: "assistant",
        content: `⚠️ **Connection Error:** ${
          err.message || "Failed to contact Gemini API."
        }\n\nPlease check your GEMINI_API_KEY in the Settings > Secrets panel.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickPrompts = [
    "Show me my portfolio dashboard.",
    "Help me draft a patent application.",
    "Check if my brand name is available.",
    "Create a licensing agreement.",
    "Analyze my current IP strategy.",
    "Analyze the following invention description: A distributed multi-agent system for real-time Dataverse synchronization. Generate a patent summary, three preliminary claims, and identify the top two prior art references.",
    "Check the availability of the mark 'FLOWMATRIX' for software services (Class 9). Provide a risk score and recommend three alternative names.",
    "Generate a non-exclusive licensing agreement for a software tool with 5% royalty.",
  ];

  return (
    <div className="fixed bottom-4 right-4 z-50 w-full max-w-lg bg-[#19091a] border border-[#521c40] rounded-2xl shadow-2xl flex flex-col h-[600px] overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="p-3.5 bg-gradient-to-r from-[#8B0000] to-[#722F37] text-white flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-white/15 border border-white/20">
            <Bot className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h3 className="font-bold text-sm leading-tight">IP Solutions Copilot</h3>
            <p className="text-[11px] text-[#ffcddc]">
              Grounded in Power Platform & IP Lifecycle Rules
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() =>
              setMessages([
                {
                  id: "msg-welcome-reset",
                  role: "assistant",
                  content: "Conversation history cleared. How can I assist with your IP architecture?",
                  timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                },
              ])
            }
            title="Clear Chat History"
            className="p-1.5 rounded-lg bg-black/20 hover:bg-black/40 text-white/80 hover:text-white transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-black/20 hover:bg-black/40 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar bg-[#130714]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-[#8B0000] border border-[#a82537] flex items-center justify-center text-white shrink-0 mt-0.5">
                <Bot className="w-4 h-4 text-amber-200" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#722F37] text-white rounded-br-none border border-[#8f3a47]"
                  : "bg-[#220d24] text-gray-200 rounded-bl-none border border-[#48183a]"
              }`}
            >
              <div className="flex items-center justify-between gap-3 mb-1 text-[10px] opacity-70">
                <span>{msg.role === "user" ? "Architect" : "IP Copilot"}</span>
                <span>{msg.timestamp}</span>
              </div>
              <div className="whitespace-pre-wrap font-sans">{msg.content}</div>

              {msg.role === "assistant" && (
                <div className="mt-2 pt-1.5 border-t border-white/10 flex justify-end">
                  <button
                    onClick={() => handleCopy(msg.id, msg.content)}
                    className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-white"
                  >
                    {copiedId === msg.id ? (
                      <>
                        <Check className="w-2.5 h-2.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-2.5 h-2.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-full bg-[#521929] border border-[#78233b] flex items-center justify-center text-white shrink-0 mt-0.5">
                <User className="w-4 h-4 text-rose-200" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-2.5 items-center text-xs text-[#c78297]">
            <div className="w-7 h-7 rounded-full bg-[#8B0000] flex items-center justify-center text-white shrink-0">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="bg-[#220d24] border border-[#48183a] rounded-xl p-2.5 text-gray-300">
              <span>Thinking & formulating Power Platform IP specification...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Chips */}
      <div className="px-3 py-2 bg-[#1c0a1e] border-t border-[#3d1430] flex gap-1.5 overflow-x-auto no-scrollbar">
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(p)}
            className="text-[10px] font-medium bg-[#2c102c] hover:bg-[#421643] text-[#f7cad0] border border-[#521c40] px-2.5 py-1 rounded-full whitespace-nowrap transition-colors"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input Form with Ctrl+Enter / Cmd+Enter Shortcut */}
      <div className="p-3 bg-[#18081a] border-t border-[#441635] space-y-1.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            ref={inputRef as any}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey || !e.shiftKey)) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask about Power Platform architectures, Dataverse, RLS, flows..."
            className="flex-1 bg-[#230d25] border border-[#4a1839] rounded-lg px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000]"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2 rounded-lg bg-[#8B0000] text-white hover:bg-[#a60505] disabled:opacity-40 transition-colors shadow-md cursor-pointer flex items-center justify-center shrink-0"
            title="Send Message (Ctrl + Enter)"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="flex items-center justify-between text-[10px] text-gray-500 px-1">
          <span className="flex items-center gap-1 text-rose-300/70">
            <span>Press</span>
            <kbd className="px-1 py-0.2 rounded bg-black/40 border border-white/10 text-white font-mono text-[9px]">
              Ctrl+Enter
            </kbd>
            <span>or</span>
            <kbd className="px-1 py-0.2 rounded bg-black/40 border border-white/10 text-white font-mono text-[9px]">
              Enter
            </kbd>
            <span>to submit</span>
          </span>
          <span className="text-gray-500 font-mono">Gemini 2.5 Flash Thinking</span>
        </div>
      </div>
    </div>
  );
};
