import React, { useState } from "react";
import {
  Search,
  BrainCircuit,
  Zap,
  Mic,
  Image as ImageIcon,
  Scale,
  FileCode,
  Sparkles,
  Bot,
  Shield,
  Layers,
  X,
  ExternalLink,
  Globe,
  CreditCard,
  Flame,
  Cloud,
  Sun,
  Moon,
  Keyboard,
} from "lucide-react";
import { NavTab } from "../types";

interface HeaderProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  useHighThinking: boolean;
  onToggleHighThinking: () => void;
  useLowLatency: boolean;
  onToggleLowLatency: () => void;
  onOpenVoiceModal: () => void;
  onOpenImageModal: () => void;
  onOpenJudgeDrawer: () => void;
  onOpenChat: () => void;
  onOpenExportJsonModal: () => void;
  onOpenResourceModal?: () => void;
  onOpenShortcutsModal?: () => void;
  searchInputRef?: React.RefObject<HTMLInputElement>;
  theme?: "dark" | "light";
  onToggleTheme?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  useHighThinking,
  onToggleHighThinking,
  useLowLatency,
  onToggleLowLatency,
  onOpenVoiceModal,
  onOpenImageModal,
  onOpenJudgeDrawer,
  onOpenChat,
  onOpenExportJsonModal,
  onOpenResourceModal,
  onOpenShortcutsModal,
  searchInputRef,
  onTabChange,
  theme = "dark",
  onToggleTheme,
}) => {
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  // Search shortcuts
  const searchableNodes = [
    { label: "IP_Patent (Dataverse Entity)", tab: "dataverse_schema" as NavTab, type: "Entity" },
    { label: "IP_Trademark (Dataverse Entity)", tab: "dataverse_schema" as NavTab, type: "Entity" },
    { label: "IP_Copyright (Dataverse Entity)", tab: "dataverse_schema" as NavTab, type: "Entity" },
    { label: "IP_Renewal_Alert_Email (Flow)", tab: "flow_automation" as NavTab, type: "Flow" },
    { label: "IP_Renewal_Alert_Teams (Flow)", tab: "flow_automation" as NavTab, type: "Flow" },
    { label: "IP_Document_AI_Classification (Flow)", tab: "flow_automation" as NavTab, type: "Flow" },
    { label: "IP_Doc_Classifier_v4 (AI Model)", tab: "ai_automation" as NavTab, type: "AI Model" },
    { label: "IP_Inventory (Power BI Dataset)", tab: "bi_dashboard" as NavTab, type: "BI Dataset" },
    { label: "Row-Level Security & Entra ID", tab: "iam_security" as NavTab, type: "Security" },
    { label: "Copilot Studio Advisory Topics", tab: "copilot_studio" as NavTab, type: "Copilot" },
    { label: "Compliance & DLP Scorecard", tab: "compliance_governance" as NavTab, type: "Compliance" },
    { label: "A2A Judge Self-Healing Engine", tab: "system_maintenance" as NavTab, type: "Maintenance" },
    { label: "Subscription & Billing (PayPal Gateway)", tab: "subscription_billing" as NavTab, type: "Billing" },
    { label: "PayPal Monthly Pro Subscription ($19.99/mo)", tab: "subscription_billing" as NavTab, type: "Plan" },
    { label: "PayPal Yearly Enterprise Subscription ($199.99/yr)", tab: "subscription_billing" as NavTab, type: "Plan" },
    { label: "Sign Up / Sign In / Change Password", tab: "subscription_billing" as NavTab, type: "Auth" },
  ];

  const filteredNodes = searchQuery.trim()
    ? searchableNodes.filter((n) =>
        n.label.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <header className="h-[70px] min-h-[70px] bg-[#1a1314] border-b border-[#722F37]/50 px-8 flex items-center justify-between gap-4 sticky top-0 z-30 shadow-md">
      {/* Search Bar & Thinking Status Indicator */}
      <div className="flex items-center gap-6 flex-1 min-w-[300px] max-w-2xl">
        <div className="relative flex-1 max-w-[380px]">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-white/40 absolute left-4 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setShowSearchDropdown(true);
              }}
              onFocus={() => setShowSearchDropdown(true)}
              placeholder="Search campaigns, nodes, or analytics..."
              className="w-full bg-black/40 text-white text-sm pl-11 pr-20 py-2 rounded-full border border-[#722F37]/30 focus:outline-none focus:border-[#8B0000] placeholder-white/40 transition-all font-sans"
            />
            <div className="absolute right-3 flex items-center gap-1.5">
              {searchQuery ? (
                <button
                  onClick={() => {
                    onSearchChange("");
                    setShowSearchDropdown(false);
                  }}
                  className="text-white/40 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-flex items-center text-[10px] font-mono bg-white/10 text-rose-200/80 px-1.5 py-0.5 rounded border border-white/10 pointer-events-none">
                  Ctrl+K
                </kbd>
              )}
            </div>
          </div>

          {/* Search Results Dropdown */}
          {showSearchDropdown && filteredNodes.length > 0 && (
            <div className="absolute top-full mt-2 left-0 right-0 bg-[#1c0f1e] border border-[#722F37]/60 rounded-xl shadow-2xl py-2 z-50 max-h-64 overflow-y-auto custom-scrollbar">
              <div className="px-3.5 py-1 text-[10px] font-bold uppercase text-[#ffd2de] tracking-wider">
                System Nodes ({filteredNodes.length})
              </div>
              {filteredNodes.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    onTabChange(item.tab);
                    setShowSearchDropdown(false);
                    onSearchChange("");
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-white/10 text-xs text-gray-200 flex items-center justify-between transition-colors"
                >
                  <span className="font-medium text-white">{item.label}</span>
                  <span className="text-[10px] bg-[#8B0000]/60 text-white px-2 py-0.5 rounded font-mono border border-red-500/30">
                    {item.type}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Thinking Mode Indicator */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <div className={`h-2 w-2 rounded-full ${useHighThinking ? "bg-blue-400 animate-pulse shadow-[0_0_8px_#60a5fa]" : "bg-white/30"}`} />
          <span className={`text-[11px] uppercase tracking-widest font-bold ${useHighThinking ? "text-blue-400" : "text-white/40"}`}>
            {useHighThinking ? "Thinking Mode Active" : "Fast Response Mode"}
          </span>
        </div>

        {/* Firebase Cloud Firestore Sync Indicator */}
        <div
          title="Firebase Firestore Cloud Database Connected (Project: studio-8169038053-73336)"
          className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[10px] font-semibold text-amber-300 shadow-sm"
        >
          <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>Firestore Connected</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping ml-0.5" />
        </div>
      </div>

      {/* Action Controls & AI Modals */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* High Thinking Toggle */}
        <button
          onClick={onToggleHighThinking}
          title="Give your app's AI time to think deeply for complex IP legal/architectural queries."
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border ${
            useHighThinking
              ? "bg-[#8B0000] text-white border-white/30 shadow-md"
              : "bg-white/5 text-white/70 border-white/10 hover:bg-white/10 hover:text-white"
          }`}
        >
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>Think</span>
        </button>

        {/* Low Latency Toggle (Flash-Lite) */}
        <button
          onClick={onToggleLowLatency}
          title="Enable lightning-fast, low-latency responses using Gemini Flash-Lite."
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border ${
            useLowLatency
              ? "bg-[#722F37] text-white border-white/30 shadow-md"
              : "bg-white/5 text-white/70 border-white/10 hover:bg-white/10 hover:text-white"
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-300" />
          <span>Fast</span>
        </button>

        {/* Live Audio Transcription */}
        <button
          onClick={onOpenVoiceModal}
          title="Live voice dictation for IP patent notes"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 text-white/90 border border-white/10 hover:bg-white/15 transition-all uppercase tracking-wider"
        >
          <Mic className="w-3.5 h-3.5 text-rose-300" />
          <span className="hidden xl:inline">Voice</span>
        </button>

        {/* Image Generation */}
        <button
          onClick={onOpenImageModal}
          title="Generate high-resolution architecture diagrams and patent visuals (1K/2K/4K)"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 text-white/90 border border-white/10 hover:bg-white/15 transition-all uppercase tracking-wider"
        >
          <ImageIcon className="w-3.5 h-3.5 text-purple-300" />
          <span className="hidden xl:inline">4K Diagram</span>
        </button>

        {/* A2A Judge Review Button */}
        <button
          onClick={onOpenJudgeDrawer}
          title="Open A2A Judge Agent review panel"
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-[#8B0000] hover:bg-gray-100 transition-colors uppercase tracking-wider shadow-sm"
        >
          <Scale className="w-3.5 h-3.5 text-[#8B0000]" />
          <span>A2A Judge</span>
        </button>

        {/* Chatbot Button */}
        <button
          onClick={onOpenChat}
          title="Open context-aware Copilot chatbot"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-white/30 text-white hover:bg-white/10 transition-colors uppercase tracking-wider"
        >
          <Bot className="w-3.5 h-3.5 text-rose-300" />
          <span>Copilot</span>
        </button>

        {/* IP Resources & Patent Links Modal */}
        {onOpenResourceModal && (
          <button
            onClick={onOpenResourceModal}
            title="Open IP Resource Center, App Mission & External Patent Links"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#722F37] text-white hover:bg-[#8f3a47] border border-[#a84250] transition-colors uppercase tracking-wider shadow-sm cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-amber-200" />
            <span className="hidden sm:inline">Resources</span>
          </button>
        )}

        {/* Subscription & Billing Direct Navigation Button */}
        <button
          onClick={() => onTabChange("subscription_billing")}
          title="Open Subscription & Billing Center (PayPal Gateway & 7-Day Free Trial)"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-amber-500 to-yellow-400 text-black hover:from-amber-400 hover:to-yellow-300 transition-all uppercase tracking-wider shadow-md cursor-pointer border border-amber-300"
        >
          <CreditCard className="w-3.5 h-3.5 text-black" />
          <span>Billing</span>
          <span className="text-[9px] bg-black/80 text-amber-300 font-extrabold px-1.5 py-0.2 rounded-full hidden md:inline">
            7-Day Trial
          </span>
        </button>

        {/* Keyboard Shortcuts Reference Guide Modal */}
        {onOpenShortcutsModal && (
          <button
            onClick={onOpenShortcutsModal}
            title="Open Keyboard Shortcuts Guide (or press ? anywhere)"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/5 text-white/80 border border-white/10 hover:bg-white/15 transition-all cursor-pointer"
          >
            <Keyboard className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden xl:inline">Hotkeys</span>
          </button>
        )}

        {/* Project JSON Export */}
        <button
          onClick={onOpenExportJsonModal}
          title="View & copy importable Google AI Studio project JSON blueprint"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/5 text-white/80 border border-white/10 hover:bg-white/15 transition-all cursor-pointer"
        >
          <FileCode className="w-3.5 h-3.5 text-sky-300" />
        </button>

        {/* User-Controlled High-Contrast Light / Dark Mode Toggle */}
        {onToggleTheme && (
          <button
            onClick={onToggleTheme}
            title={
              theme === "dark"
                ? "Switch to High-Contrast Light Mode (Daylight / High Readability)"
                : "Switch to Default Deep Dark Theme (Night Mode)"
            }
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border shadow-sm cursor-pointer ${
              theme === "dark"
                ? "bg-[#2d122f] hover:bg-[#8B0000] text-amber-300 border-[#5a1c43] hover:text-white"
                : "bg-white hover:bg-amber-100 text-[#0f172a] border-[#cbd5e1]"
            }`}
          >
            {theme === "dark" ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-300 animate-spin-slow" />
                <span className="hidden md:inline">Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#8B0000]" />
                <span className="hidden md:inline font-bold">Dark Mode</span>
              </>
            )}
          </button>
        )}
      </div>
    </header>
  );
};
