import React from "react";
import {
  Boxes,
  ShieldCheck,
  Cpu,
  Bot,
  Database,
  Workflow,
  FileText,
  BarChart3,
  Lock,
  Wrench,
  Sparkles,
  ExternalLink,
  Globe,
  Target,
  CreditCard,
} from "lucide-react";
import { NavTab } from "../types";

interface LeftPanelProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  systemHealth: string;
  onOpenResourceModal?: () => void;
}

interface NavItem {
  id: NavTab;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  badge?: string;
  isSpecial?: boolean;
}

export const LeftPanel: React.FC<LeftPanelProps> = ({
  currentTab,
  onSelectTab,
  systemHealth,
  onOpenResourceModal,
}) => {
  const navItems: NavItem[] = [
    {
      id: "ip_architecture",
      title: "IP Architecture Designer",
      subtitle: "Multiagent solution generator & Power Apps",
      icon: <Boxes className="w-4 h-4" />,
      badge: "Agent",
    },
    {
      id: "compliance_governance",
      title: "Compliance & Governance",
      subtitle: "DLP, audit logging & IP compliance scorecard",
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    {
      id: "ai_automation",
      title: "AI & Automation Hub",
      subtitle: "AI Builder models & AI Hub orchestration",
      icon: <Cpu className="w-4 h-4" />,
    },
    {
      id: "copilot_studio",
      title: "Copilot Studio Integration",
      subtitle: "Conversational topics & generative IP advisory",
      icon: <Bot className="w-4 h-4" />,
      badge: "Copilot",
    },
    {
      id: "dataverse_schema",
      title: "Dataverse Schema Builder",
      subtitle: "Patents, Trademarks, Copyrights & 100M+ partition",
      icon: <Database className="w-4 h-4" />,
    },
    {
      id: "flow_automation",
      title: "Flow Automation Generator",
      subtitle: "Statutory renewal alerts & Teams adaptive cards",
      icon: <Workflow className="w-4 h-4" />,
    },
    {
      id: "ip_document_intel",
      title: "IP Document Intelligence",
      subtitle: "OCR, office action classification & extraction",
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: "bi_dashboard",
      title: "BI Dashboard Architect",
      subtitle: "Enterprise Power BI models, DAX RLS & distribution",
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: "iam_security",
      title: "IAM & Security Center",
      subtitle: "Entra ID groups, Dataverse security & RLS matrices",
      icon: <Lock className="w-4 h-4" />,
    },
    {
      id: "system_maintenance",
      title: "System Debugger",
      subtitle: "A2A Judge auto-debug, self-healing & MS Learn",
      icon: <Wrench className="w-4 h-4" />,
      badge: "A2A ACTIVE",
      isSpecial: true,
    },
    {
      id: "subscription_billing",
      title: "Subscription & Billing",
      subtitle: "7-Day trial, Sign In, Sign Up & PayPal Gateway",
      icon: <CreditCard className="w-4 h-4 text-amber-300" />,
      badge: "$19.99/mo",
    },
  ];

  return (
    <aside className="w-[280px] min-w-[280px] h-full bg-gradient-to-b from-[#8B0000] via-[#722F37] to-[#1a0b10] flex flex-col border-r border-[#722F37]/30 select-none z-20 overflow-hidden">
      {/* Brand Header */}
      <div className="p-6">
        <div className="text-[#FFFFFF] text-xl font-bold tracking-tight leading-tight mb-2">
          Power Platform Architect
        </div>
        <div className="text-[#FFFFFF]/60 text-[10px] uppercase tracking-widest font-semibold border-b border-white/10 pb-4 flex items-center justify-between">
          <span>IP Solutions v4.2</span>
          <span className="text-white/80">Enterprise AI</span>
        </div>
      </div>

      {/* Nav Buttons (Single Vertical Navigation Panel) */}
      <nav className="flex-1 px-4 py-1 space-y-1.5 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;

          if (item.isSpecial) {
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm transition-all mt-3 flex items-center justify-between border ${
                  isActive
                    ? "bg-[#8B0000] border-white/40 text-white font-semibold shadow-lg"
                    : "bg-[#4B0000]/40 border-red-500/30 text-red-200 hover:bg-[#4B0000]/70"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-1 rounded bg-black/20 text-red-300 shrink-0">
                    {item.icon}
                  </div>
                  <span className="truncate text-xs font-semibold">{item.title}</span>
                </div>
                <span className="text-[9px] bg-red-500 text-white font-bold px-1.5 py-0.5 rounded tracking-wider shrink-0">
                  {item.badge}
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all flex items-center gap-2.5 border ${
                isActive
                  ? "bg-white/10 border-white/20 text-white font-bold shadow-sm backdrop-blur-sm"
                  : "border-transparent text-white/80 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 transition-all ${
                  isActive ? "bg-white shadow-[0_0_8px_white]" : "bg-white/20"
                }`}
              />
              <div className="flex-1 min-w-0 truncate">
                <div className="truncate text-xs">{item.title}</div>
              </div>
              {item.badge && (
                <span className="text-[8px] bg-white/20 text-white font-semibold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* A2A Judge Status & Footer */}
      <div className="p-4 mt-auto border-t border-white/10 bg-black/30 space-y-2.5">
        {/* App Mission & External Links Modal Trigger */}
        {onOpenResourceModal && (
          <button
            onClick={onOpenResourceModal}
            className="w-full text-left px-3 py-2 rounded-lg bg-white/10 hover:bg-[#8B0000] text-white border border-white/15 hover:border-white/40 transition-all flex items-center justify-between text-xs font-semibold group cursor-pointer shadow-sm"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-amber-300 group-hover:text-white" />
              <span>IP Links & Mission</span>
            </div>
            <span className="text-[9px] bg-rose-950/80 text-rose-200 group-hover:bg-white group-hover:text-[#8B0000] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
              10+ Links
            </span>
          </button>
        )}

        <div className="flex items-center gap-3 pt-1">
          <div className="w-8 h-8 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/20 flex items-center justify-center shrink-0">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white">A2A Judge Agent</div>
            <div className="text-[10px] text-white/50 truncate">{systemHealth || "Monitoring Healthy"}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 pt-1 border-t border-white/10">
          <a
            href="https://patents.google.com/"
            target="_blank"
            rel="noreferrer"
            className="flex-1 text-center py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[9px] uppercase font-bold flex items-center justify-center gap-1 transition-colors"
          >
            <span>Google Patents</span>
            <ExternalLink className="w-2 h-2 opacity-60" />
          </a>
          <a
            href="https://www.uspto.gov/"
            target="_blank"
            rel="noreferrer"
            className="flex-1 text-center py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[9px] uppercase font-bold flex items-center justify-center gap-1 transition-colors"
          >
            <span>USPTO</span>
            <ExternalLink className="w-2 h-2 opacity-60" />
          </a>
          <a
            href="https://www.wipo.int/"
            target="_blank"
            rel="noreferrer"
            className="flex-1 text-center py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[9px] uppercase font-bold flex items-center justify-center gap-1 transition-colors"
          >
            <span>WIPO</span>
            <ExternalLink className="w-2 h-2 opacity-60" />
          </a>
        </div>
      </div>
    </aside>
  );
};
