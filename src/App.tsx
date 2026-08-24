/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Header } from "./components/Header";
import { LeftPanel } from "./components/LeftPanel";
import { MetricCards } from "./components/MetricCards";
import { AppMissionBanner } from "./components/AppMissionBanner";
import { IPResourceCenterModal } from "./components/IPResourceCenterModal";
import { A2AJudgeDrawer } from "./components/A2AJudgeDrawer";
import { GeminiChatbot } from "./components/GeminiChatbot";
import { VoiceTranscriberModal } from "./components/VoiceTranscriberModal";
import { ImageGenModal } from "./components/ImageGenModal";
import { ExportJsonModal } from "./components/ExportJsonModal";
import { KeyboardShortcutsModal } from "./components/KeyboardShortcutsModal";
import {
  subscribeToPatents,
  subscribeToTrademarks,
  subscribeToCopyrights,
} from "./firebase";

// Views
import { IPArchitectureView } from "./components/views/IPArchitectureView";
import { ComplianceGovernanceView } from "./components/views/ComplianceGovernanceView";
import { AIAutomationHubView } from "./components/views/AIAutomationHubView";
import { CopilotStudioView } from "./components/views/CopilotStudioView";
import { DataverseSchemaView } from "./components/views/DataverseSchemaView";
import { FlowAutomationView } from "./components/views/FlowAutomationView";
import { IPDocumentIntelligenceView } from "./components/views/IPDocumentIntelligenceView";
import { BIDashboardView } from "./components/views/BIDashboardView";
import { IAMSecurityView } from "./components/views/IAMSecurityView";
import { SystemMaintenanceView } from "./components/views/SystemMaintenanceView";
import { SubscriptionBillingView } from "./components/views/SubscriptionBillingView";

// Initial Data & Types
import { NavTab, IP_Patent, IP_Trademark, IP_Copyright } from "./types";
import {
  initialPatents,
  initialTrademarks,
  initialCopyrights,
  initialFlows,
  initialDatasets,
} from "./data/initialData";

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>("ip_architecture");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // AI Modes
  const [useHighThinking, setUseHighThinking] = useState<boolean>(true);
  const [useLowLatency, setUseLowLatency] = useState<boolean>(false);

  // Modals & Drawers
  const [isJudgeDrawerOpen, setIsJudgeDrawerOpen] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState<boolean>(false);
  const [isExportJsonOpen, setIsExportJsonOpen] = useState<boolean>(false);
  const [isResourceModalOpen, setIsResourceModalOpen] = useState<boolean>(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState<boolean>(false);

  // Search Input Ref for global Ctrl+K focus
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Core Dataverse State
  const [patents, setPatents] = useState<IP_Patent[]>(initialPatents);
  const [trademarks, setTrademarks] = useState<IP_Trademark[]>(initialTrademarks);
  const [copyrights, setCopyrights] = useState<IP_Copyright[]>(initialCopyrights);
  const [injectedSpec, setInjectedSpec] = useState<string>("");
  const [isFirebaseSynced, setIsFirebaseSynced] = useState<boolean>(false);

  // User-Controlled Theme State (Default Dark vs. High-Contrast Light Mode)
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("app_theme_mode");
      if (saved === "light" || saved === "dark") return saved;
    }
    return "dark";
  });

  useEffect(() => {
    if (typeof document !== "undefined") {
      if (theme === "light") {
        document.documentElement.classList.add("light");
      } else {
        document.documentElement.classList.remove("light");
      }
      localStorage.setItem("app_theme_mode", theme);
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // Real-time Firestore Synchronization
  useEffect(() => {
    const unsubPatents = subscribeToPatents((updatedPatents) => {
      setPatents(updatedPatents);
      setIsFirebaseSynced(true);
    });

    const unsubTrademarks = subscribeToTrademarks((updatedTrademarks) => {
      setTrademarks(updatedTrademarks);
      setIsFirebaseSynced(true);
    });

    const unsubCopyrights = subscribeToCopyrights((updatedCopyrights) => {
      setCopyrights(updatedCopyrights);
      setIsFirebaseSynced(true);
    });

    return () => {
      unsubPatents();
      unsubTrademarks();
      unsubCopyrights();
    };
  }, []);

  // Global Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      // Ctrl+K or Cmd+K -> Focus Search Bar
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      // Ctrl+B or Cmd+B -> Toggle Gemini Chatbot
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setIsChatOpen((prev) => !prev);
        return;
      }

      // Ctrl+J or Cmd+J -> Toggle A2A Judge Arbitration Drawer
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setIsJudgeDrawerOpen((prev) => !prev);
        return;
      }

      // Ctrl+M or Cmd+M -> Toggle Voice Transcriber Modal
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "m") {
        e.preventDefault();
        setIsVoiceModalOpen((prev) => !prev);
        return;
      }

      // '?' -> Open Shortcuts Reference Modal (only when not typing in an input field)
      if (e.key === "?" && !isInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setIsShortcutsModalOpen(true);
        return;
      }

      // Escape -> Close any active top-level modal or blur search
      if (e.key === "Escape") {
        if (isShortcutsModalOpen) {
          setIsShortcutsModalOpen(false);
          return;
        }
        if (isVoiceModalOpen) {
          setIsVoiceModalOpen(false);
          return;
        }
        if (isImageModalOpen) {
          setIsImageModalOpen(false);
          return;
        }
        if (isExportJsonOpen) {
          setIsExportJsonOpen(false);
          return;
        }
        if (isResourceModalOpen) {
          setIsResourceModalOpen(false);
          return;
        }
        if (isJudgeDrawerOpen) {
          setIsJudgeDrawerOpen(false);
          return;
        }
        if (isChatOpen) {
          setIsChatOpen(false);
          return;
        }
        if (isInput) {
          (target as HTMLElement).blur();
        }
        return;
      }

      // Alt+1 to Alt+9 -> Fast Tab Navigation
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const tabMap: Record<string, NavTab> = {
          "1": "ip_architecture",
          "2": "dataverse_schema",
          "3": "compliance_governance",
          "4": "copilot_studio",
          "5": "flow_automation",
          "6": "ai_automation",
          "7": "ip_document_intel",
          "8": "bi_dashboard",
          "9": "subscription_billing",
        };
        if (tabMap[e.key]) {
          e.preventDefault();
          setCurrentTab(tabMap[e.key]);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isShortcutsModalOpen,
    isVoiceModalOpen,
    isImageModalOpen,
    isExportJsonOpen,
    isResourceModalOpen,
    isJudgeDrawerOpen,
    isChatOpen,
  ]);

  const handleApplyAudioSpec = (spec: string) => {
    setInjectedSpec(spec);
    setCurrentTab("ip_architecture");
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0f0a0a] text-white font-sans selection:bg-[#8B0000] selection:text-white">
      {/* Left Navigation Panel (Dark Red, Purple Wine, White Theme) */}
      <LeftPanel
        currentTab={currentTab}
        onSelectTab={(tab) => setCurrentTab(tab)}
        systemHealth="A2A Judge Active & Healthy"
        onOpenResourceModal={() => setIsResourceModalOpen(true)}
      />

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-full">
        {/* Global Header */}
        <Header
          currentTab={currentTab}
          onTabChange={(tab) => setCurrentTab(tab)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          useHighThinking={useHighThinking}
          onToggleHighThinking={() => {
            setUseHighThinking(!useHighThinking);
            if (!useHighThinking) setUseLowLatency(false);
          }}
          useLowLatency={useLowLatency}
          onToggleLowLatency={() => {
            setUseLowLatency(!useLowLatency);
            if (!useLowLatency) setUseHighThinking(false);
          }}
          onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
          onOpenImageModal={() => setIsImageModalOpen(true)}
          onOpenJudgeDrawer={() => setIsJudgeDrawerOpen(true)}
          onOpenChat={() => setIsChatOpen(true)}
          onOpenExportJsonModal={() => setIsExportJsonOpen(true)}
          onOpenResourceModal={() => setIsResourceModalOpen(true)}
          onOpenShortcutsModal={() => setIsShortcutsModalOpen(true)}
          searchInputRef={searchInputRef}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        {/* Scrollable Main Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar bg-[#0f0a0a]">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Mission & Purpose Banner with Quick Recommended Patent & Platform Links */}
            <AppMissionBanner
              onOpenResourceModal={() => setIsResourceModalOpen(true)}
            />

            {/* 7-Day Free Trial & PayPal Subscription Quick Notification Strip */}
            {currentTab !== "subscription_billing" && (
              <div className="bg-gradient-to-r from-[#2c1015] via-[#42141c] to-[#1a0b0e] border border-[#8B0000]/60 rounded-xl p-3.5 px-5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping shrink-0" />
                  <div className="text-xs text-gray-200">
                    <strong className="text-white font-bold">7-Day Free Trial Active:</strong> Full enterprise access enabled. Continue with{" "}
                    <span className="text-amber-300 font-semibold">Monthly ($19.99/mo)</span> or{" "}
                    <span className="text-amber-300 font-semibold">Yearly ($199.99/yr)</span> with PayPal Gateway.
                  </div>
                </div>
                <button
                  onClick={() => setCurrentTab("subscription_billing")}
                  className="px-3.5 py-1.5 rounded-lg bg-[#8B0000] hover:bg-[#a8131d] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shrink-0 cursor-pointer border border-white/20 flex items-center gap-1.5"
                >
                  <span>Manage Billing & Plans</span>
                  <span>→</span>
                </button>
              </div>
            )}

            {/* Top Metric Cards & Export PDF / CSV Bar */}
            <MetricCards
              patents={patents}
              trademarks={trademarks}
              copyrights={copyrights}
              flows={initialFlows}
              datasets={initialDatasets}
              complianceScore={98}
              systemHealth="A2A Judge Active & Healthy"
            />

            {/* Active View Module Rendering */}
            {currentTab === "ip_architecture" && (
              <IPArchitectureView
                useHighThinking={useHighThinking}
                useLowLatency={useLowLatency}
                onOpenJudge={() => setIsJudgeDrawerOpen(true)}
                onOpenImageModal={() => setIsImageModalOpen(true)}
                injectedSpec={injectedSpec}
              />
            )}

            {currentTab === "compliance_governance" && (
              <ComplianceGovernanceView />
            )}

            {currentTab === "ai_automation" && (
              <AIAutomationHubView />
            )}

            {currentTab === "copilot_studio" && (
              <CopilotStudioView />
            )}

            {currentTab === "dataverse_schema" && (
              <DataverseSchemaView
                patents={patents}
                setPatents={setPatents}
                trademarks={trademarks}
                setTrademarks={setTrademarks}
                copyrights={copyrights}
                setCopyrights={setCopyrights}
                theme={theme}
                onToggleTheme={handleToggleTheme}
              />
            )}

            {currentTab === "flow_automation" && (
              <FlowAutomationView />
            )}

            {currentTab === "ip_document_intel" && (
              <IPDocumentIntelligenceView />
            )}

            {currentTab === "bi_dashboard" && (
              <BIDashboardView />
            )}

            {currentTab === "iam_security" && (
              <IAMSecurityView />
            )}

            {currentTab === "system_maintenance" && (
              <SystemMaintenanceView
                onOpenJudge={() => setIsJudgeDrawerOpen(true)}
                onOpenExportJson={() => setIsExportJsonOpen(true)}
              />
            )}

            {currentTab === "subscription_billing" && (
              <SubscriptionBillingView
                onOpenResourceModal={() => setIsResourceModalOpen(true)}
              />
            )}
          </div>
        </main>

        {/* Professional Polish Status Footer */}
        <footer className="h-8 min-h-[32px] bg-[#1a1314] border-t border-[#722F37]/30 flex items-center px-8 justify-between text-[9px] text-white/40 uppercase tracking-widest font-bold shrink-0 select-none">
          <div className="flex items-center gap-3">
            <span>Environment: Production High-Performance Clusters • Power Platform IP Solution v4.2</span>
            <span className="text-[#8B0000]/60">|</span>
            <span className="text-amber-400/80 font-medium">
              Firebase Firestore: {isFirebaseSynced ? "Live Cloud Synced (studio-8169038053-73336)" : "Connecting..."}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span>Latency: 14ms</span>
            <span>Uptime: 99.998%</span>
            <span className="text-green-400 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
              <span>Global Firestore Region Active</span>
            </span>
          </div>
        </footer>
      </div>

      {/* A2A Judge Arbitration Drawer */}
      <A2AJudgeDrawer
        isOpen={isJudgeDrawerOpen}
        onClose={() => setIsJudgeDrawerOpen(false)}
      />

      {/* Floating Gemini Chatbot */}
      <GeminiChatbot
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        currentTabContext={currentTab}
      />

      {/* Voice Transcriber Modal */}
      <VoiceTranscriberModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onApplySpec={handleApplyAudioSpec}
        onSendToChat={() => setIsChatOpen(true)}
      />

      {/* Image Gen Modal */}
      <ImageGenModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
      />

      {/* AI Studio JSON Export Modal */}
      <ExportJsonModal
        isOpen={isExportJsonOpen}
        onClose={() => setIsExportJsonOpen(false)}
      />

      {/* IP Resource Center & Patent Links Modal */}
      <IPResourceCenterModal
        isOpen={isResourceModalOpen}
        onClose={() => setIsResourceModalOpen(false)}
      />

      {/* Global Keyboard Shortcuts Reference Modal */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
      />
    </div>
  );
}

