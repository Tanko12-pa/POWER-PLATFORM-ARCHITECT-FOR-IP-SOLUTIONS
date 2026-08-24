import React, { useState } from "react";
import {
  Target,
  Building2,
  Globe,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Layers,
  Copy,
  Check,
} from "lucide-react";
import {
  APP_DESCRIPTION,
  APP_MISSION,
  SAMPLE_APP_URL,
  recommendedPatentResources,
  recommendedPlatformLinks,
} from "../data/officialLinks";

interface AppMissionBannerProps {
  onOpenResourceModal?: () => void;
}

export const AppMissionBanner: React.FC<AppMissionBannerProps> = ({
  onOpenResourceModal,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopySampleUrl = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(SAMPLE_APP_URL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const quickLinks = [
    { title: "Google Patents", url: "https://patents.google.com/" },
    { title: "USPTO", url: "https://www.uspto.gov/" },
    { title: "WIPO", url: "https://www.wipo.int/" },
    { title: "EPO", url: "https://www.epo.org/" },
    { title: "EUIPO", url: "https://euipo.europa.eu" },
    { title: "CIPO", url: "https://ised-isde.canada.ca/site/canadian-intellectual-property-office/en" },
    { title: "Power Platform", url: "https://powerplatform.microsoft.com" },
    { title: "Google AI Studio", url: "https://aistudio.google.com" },
  ];

  return (
    <div className="bg-gradient-to-r from-[#2a0e22] via-[#38102b] to-[#1a0718] border border-[#5a1c43] rounded-2xl shadow-2xl p-5 relative overflow-hidden">
      {/* Decorative gradient overlay */}
      <div className="absolute top-0 right-0 w-96 h-full bg-gradient-to-l from-rose-900/10 to-transparent pointer-events-none" />

      {/* Header section */}
      <div className="flex flex-wrap items-center justify-between gap-3 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#8B0000] text-white border border-[#b81d2f] shadow-lg flex items-center justify-center">
            <Target className="w-5 h-5 text-amber-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-300 bg-[#722F37] px-2 py-0.5 rounded border border-rose-500/30">
                Core Mission & Purpose
              </span>
              <span className="text-[10px] font-bold text-white/50">•</span>
              <span className="text-xs font-semibold text-white/90">Power Platform Architect for IP Solutions</span>
            </div>
            <h2 className="text-sm md:text-base font-bold text-white tracking-wide mt-0.5">
              AI-Driven Intellectual Property Management & Enterprise Low-Code Automation
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenResourceModal && (
            <button
              onClick={onOpenResourceModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#8B0000] hover:bg-[#a60505] text-white transition-all shadow-md cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>All Patent Links & Resources</span>
            </button>
          )}

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg bg-[#1c081d] text-gray-300 hover:text-white border border-[#48183a] transition-colors"
            title={isExpanded ? "Collapse mission banner" : "Expand mission banner"}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expandable details */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-[#461638] space-y-3.5 relative z-10 animate-fade-in">
          {/* Mission Quote */}
          <div className="bg-[#120513]/90 rounded-xl p-3.5 border border-[#48183a]">
            <div className="flex items-center gap-2 text-rose-300 text-[11px] font-bold uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              <span>App Mission</span>
            </div>
            <p className="text-xs md:text-sm font-medium text-amber-100 italic leading-relaxed">
              "{APP_MISSION}"
            </p>
          </div>

          {/* Description */}
          <div className="bg-[#120513]/90 rounded-xl p-3.5 border border-[#48183a]">
            <div className="flex items-center gap-2 text-rose-300 text-[11px] font-bold uppercase tracking-wider mb-1">
              <Building2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Platform Description</span>
            </div>
            <p className="text-xs text-gray-200 leading-relaxed">
              {APP_DESCRIPTION}
            </p>
          </div>

          {/* Quick Recommended External Patent & Platform Links */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffd2de] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-rose-400" />
                Recommended External Links & Patent Resources
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[#c78297]">Sample App:</span>
                <span className="text-[10px] font-mono text-rose-300 bg-[#160617] px-2 py-0.5 rounded border border-[#461638]">
                  {SAMPLE_APP_URL}
                </span>
                <button
                  onClick={handleCopySampleUrl}
                  className="p-1 rounded bg-[#240e25] hover:bg-[#3d163d] text-rose-300 hover:text-white transition-colors"
                  title="Copy sample app URL"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {quickLinks.map((item, idx) => (
                <a
                  key={idx}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1.5 rounded-lg bg-[#1a081b] hover:bg-[#8B0000] border border-[#431737] hover:border-rose-400 text-gray-200 hover:text-white transition-all text-[11px] font-semibold flex items-center justify-between gap-1 group shadow-sm"
                >
                  <span className="truncate">{item.title}</span>
                  <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
