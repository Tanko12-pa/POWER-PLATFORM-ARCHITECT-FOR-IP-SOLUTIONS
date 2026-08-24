import React, { useState } from "react";
import {
  Globe,
  ExternalLink,
  BookOpen,
  Sparkles,
  Shield,
  Search,
  Copy,
  Check,
  Building2,
  X,
  Target,
  FileText,
  Cpu,
  Layers,
} from "lucide-react";
import {
  APP_DESCRIPTION,
  APP_MISSION,
  SAMPLE_APP_URL,
  recommendedPatentResources,
  recommendedPlatformLinks,
  officialIntegrationLinks,
} from "../data/officialLinks";

interface IPResourceCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IPResourceCenterModal: React.FC<IPResourceCenterModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  if (!isOpen) return null;

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const allLinks = officialIntegrationLinks;

  const filteredLinks = allLinks.filter((link) => {
    const matchesSearch =
      link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      (selectedCategory === "Patent Resources" && link.category === "Patent Resources") ||
      (selectedCategory === "Platforms & Tools" && link.category === "Platforms & Tools") ||
      (selectedCategory === "Architecture Docs" &&
        ["Overview", "Architecture", "Dataverse", "Power Apps", "Power Automate", "Power BI", "Copilot Studio", "Pricing", "Connectors"].includes(
          link.category
        ));

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
      <div className="w-full max-w-4xl max-h-[90vh] bg-gradient-to-b from-[#1c0c1d] via-[#140615] to-[#0d030e] border border-[#521c40] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-[#3b152e] bg-[#240e25]/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#8B0000] text-white border border-[#b81d2f] shadow-lg">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-wide">
                  IP Resource Center & Recommended External Links
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#722F37] text-white px-2 py-0.5 rounded border border-[#a84250]">
                  Official Links
                </span>
              </div>
              <p className="text-xs text-[#d69fb2]">
                Curated directory of global patent offices, statutory databases, Power Platform resources & Google AI Studio.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-[#2e132e] text-gray-400 hover:text-white hover:bg-[#4d1a3b] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* Mission & Description Banner */}
          <div className="bg-gradient-to-r from-[#290d21] via-[#3a102b] to-[#1a0718] border border-[#521c40] rounded-xl p-5 shadow-xl space-y-4">
            <div>
              <div className="flex items-center gap-2 text-rose-300 text-xs font-bold uppercase tracking-wider mb-1">
                <Target className="w-4 h-4 text-rose-400" />
                <span>App Mission</span>
              </div>
              <p className="text-sm font-semibold text-white leading-relaxed italic bg-[#100511]/80 p-3 rounded-lg border border-[#3b152e]">
                "{APP_MISSION}"
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-rose-300 text-xs font-bold uppercase tracking-wider mb-1">
                <Building2 className="w-4 h-4 text-rose-400" />
                <span>App Description</span>
              </div>
              <p className="text-xs text-gray-200 leading-relaxed bg-[#100511]/80 p-3 rounded-lg border border-[#3b152e]">
                {APP_DESCRIPTION}
              </p>
            </div>

            {/* Sample App URL highlight */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#3b152e]">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                  Sample App URL:
                </span>
                <span className="text-xs font-mono text-white bg-[#100511] px-2.5 py-1 rounded border border-[#3b152e]">
                  {SAMPLE_APP_URL}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(SAMPLE_APP_URL)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2a102a] text-white hover:bg-[#3d163d] border border-[#521c40] transition-colors"
                >
                  {copiedUrl === SAMPLE_APP_URL ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-rose-300" />
                      <span>Copy URL</span>
                    </>
                  )}
                </button>
                <a
                  href={SAMPLE_APP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#8B0000] text-white hover:bg-[#a60505] transition-colors shadow"
                >
                  <span>Launch App</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Filter and Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#190d1a] border border-[#441835] rounded-xl p-3.5 shadow-md">
            <div className="flex items-center gap-2 flex-wrap">
              {["All", "Patent Resources", "Platforms & Tools", "Architecture Docs"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#8B0000] text-white shadow-md border border-[#b81d2f]"
                      : "bg-[#140615] text-gray-300 hover:text-white border border-[#38112d]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative min-w-[240px]">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Search resources & links..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#100511] border border-[#431737] rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          {/* Links Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#ffd2de]">
                Verified External Resources ({filteredLinks.length})
              </span>
              <span className="text-[11px] text-[#c78297]">
                Click any card to open official portal in a new tab
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredLinks.map((link, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#190d1a] border border-[#441835] hover:border-[#8B0000] hover:bg-[#220d23] transition-all flex flex-col justify-between group space-y-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white group-hover:text-amber-200">
                          {link.title}
                        </span>
                      </div>
                      {link.badge && (
                        <span className="text-[9px] font-bold uppercase tracking-wider bg-[#8B0000] text-white px-2 py-0.5 rounded border border-[#b81d2f] shrink-0">
                          {link.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#d69fb2] leading-relaxed line-clamp-2">
                      {link.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#341128] text-xs">
                    <span className="font-mono text-[11px] text-rose-300 truncate max-w-[200px]">
                      {link.url}
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopy(link.url);
                        }}
                        className="p-1.5 rounded-lg bg-[#270d29] hover:bg-[#3d163d] text-gray-300 hover:text-white border border-[#4d1a3b] transition-colors"
                        title="Copy link"
                      >
                        {copiedUrl === link.url ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-rose-300" />
                        )}
                      </button>

                      <a
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#8B0000] hover:bg-[#a60505] text-white font-semibold text-[11px] transition-colors shadow-sm"
                      >
                        <span>Visit</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#3b152e] bg-[#140615] flex flex-wrap items-center justify-between text-xs text-gray-400">
          <span>Power Platform Architect for IP Solutions • Powered by Gemini & Microsoft Power Platform</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#2e132e] text-white hover:bg-[#4d1a3b] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
