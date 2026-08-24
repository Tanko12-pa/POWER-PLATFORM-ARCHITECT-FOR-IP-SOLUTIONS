import React, { useState } from "react";
import {
  Boxes,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Layout,
  Maximize2,
  FileCode,
  ExternalLink,
  BookOpen,
  ShieldAlert,
  Search,
  DollarSign,
  TrendingUp,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Send,
  Zap,
  Layers,
  BarChart2,
  Cpu,
  Scale,
  ArrowRight,
  Plus,
} from "lucide-react";
import { generateAgentArchitecture } from "../../services/api";
import {
  initialAgents,
  exampleConversationStarters,
  preloadedUserPrompts,
  initialPatents,
  initialTrademarks,
  initialLicenses,
  MASTER_SYSTEM_PROMPT,
} from "../../data/initialData";
import { officialIntegrationLinks } from "../../data/officialLinks";
import { IPPipelineTimeline } from "../IPPipelineTimeline";
import { LicensingDiffViewer } from "../LicensingDiffViewer";
import { IPDependencyMapD3 } from "../IPDependencyMapD3";
import { IPAssetRelationshipGraphD3 } from "../IPAssetRelationshipGraphD3";
import {
  PatentInterviewData,
  TrademarkClearanceData,
  LicensingAgreementData,
} from "../../types";

interface IPArchitectureViewProps {
  useHighThinking: boolean;
  useLowLatency: boolean;
  onOpenJudge: () => void;
  onOpenImageModal: () => void;
  injectedSpec?: string;
}

export const IPArchitectureView: React.FC<IPArchitectureViewProps> = ({
  useHighThinking,
  useLowLatency,
  onOpenJudge,
  onOpenImageModal,
  injectedSpec,
}) => {
  const architectAgent = initialAgents[0];
  const [prompt, setPrompt] = useState(
    preloadedUserPrompts[0]?.prompt ||
      "Analyze the following invention description: A distributed multi-agent system for real-time Dataverse synchronization and conflict resolution. Generate a patent summary, three preliminary claims, and identify the top two prior art references."
  );
  const [loading, setLoading] = useState(false);
  const [generatedSpec, setGeneratedSpec] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [activeScreenTab, setActiveScreenTab] = useState<"filing" | "review" | "renewal">("filing");

  // Quick Start Active Modal / Tool
  const [activeQuickStart, setActiveQuickStart] = useState<number | null>(null);

  // Quick Start 2: Patent Drafting State
  const [patentInterview, setPatentInterview] = useState<PatentInterviewData>({
    title: "Multi-Agent State Synchronization Engine for Cloud Dataverse",
    field: "Distributed Computing, Enterprise Workflow Orchestration, Artificial Intelligence",
    problem: "Dataverse transactional latency and schema drift when concurrent AI agents execute simultaneous read/write operations.",
    features: "Decentralized arbitration broker, row-level hash verification, deterministic conflict resolution algorithms.",
    embodiments: "Azure Functions microservices layer mapped to Dataverse polymorphic tables (cr_ip_matter, cr_ip_deadline).",
  });

  // Quick Start 3: Trademark Clearance State
  const [tmClearance, setTmClearance] = useState<TrademarkClearanceData>({
    markName: "FLOWMATRIX",
    classes: "09 (Software), 42 (Cloud SaaS), 35 (Business Management)",
    goodsServices: "Enterprise cloud software for intellectual property docketing, automated patent drafting, and legal workflow management.",
  });

  // Quick Start 4: Licensing Agreement State
  const [licensingSubTab, setLicensingSubTab] = useState<"diff" | "form">("diff");
  const [licensingForm, setLicensingForm] = useState<LicensingAgreementData>({
    licensor: "Contoso Enterprise Solutions LLC",
    licensee: "Northwind Legal Systems Corp",
    licenseType: "Non-Exclusive",
    territory: "Worldwide (North America, EMEA, APAC)",
    durationYears: 3,
    royaltyRate: 5.0,
    minimumGuarantee: 150000,
  });

  // Load injected specification if provided from voice dictation or multimodal stream
  React.useEffect(() => {
    if (injectedSpec) {
      setGeneratedSpec(injectedSpec);
    }
  }, [injectedSpec]);

  const handleGenerate = async (customPrompt?: string, customAgentType?: string) => {
    const textToRun = customPrompt || prompt;
    if (!textToRun.trim() || loading) return;
    setLoading(true);
    setGeneratedSpec("");

    try {
      const result = await generateAgentArchitecture({
        prompt: textToRun,
        systemInstruction: architectAgent.systemPrompt,
        agentType: customAgentType || "ip_architect",
        useHighThinking,
        useLowLatency,
      });
      setGeneratedSpec(result.text);
    } catch (err: any) {
      setGeneratedSpec(
        `### Architectural Generation Notice\n${err.message || "Failed to generate solution."}\n\nPlease check your GEMINI_API_KEY in the Settings > Secrets panel.`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedSpec);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Quick Start 1: Portfolio Dashboard
  const triggerQuickStart1 = () => {
    setActiveQuickStart(1);
    const q1Prompt = `Show me my portfolio dashboard. Retrieve and summarize my complete IP portfolio for UserID USR-904128 across Users, Patents, Trademarks, and Licenses tables:
- Total active patents and current statuses (Pending, Granted, Expired)
- Active trademarks with upcoming renewal dates within the next 90 days
- Total licensing revenue year-to-date and list of active commercial partners
- Flagged litigation/risk items based on pending expirations or office actions
- Brief executive summary of overall portfolio health.`;
    setPrompt(q1Prompt);
    handleGenerate(q1Prompt, "ip_architect");
  };

  // Quick Start 2: Submit Patent Draft Interview
  const triggerQuickStart2Submit = () => {
    const q2Prompt = `Help me draft a patent application. Act as the Patent Intelligence Engine (Module 2) and generate a comprehensive patent specification draft based on WIPO/USPTO standard format:
Title: ${patentInterview.title}
Technical Field: ${patentInterview.field}
Problem Solved: ${patentInterview.problem}
Key Features: ${patentInterview.features}
Preferred Embodiments: ${patentInterview.embodiments}

Include: Summary/Executive Overview, Title, Field, Background & Prior Art, Detailed Description, at least 3 Independent Claims and 2 Dependent Claims, Risk Assessment, and Strategic Filing Recommendation.`;
    setPrompt(q2Prompt);
    setActiveQuickStart(null);
    handleGenerate(q2Prompt, "patent_engine");
  };

  // Quick Start 3: Submit Trademark Clearance Search
  const triggerQuickStart3Submit = () => {
    const q3Prompt = `Check if my brand name is available. Act as the Trademark Clearance Specialist (Module 3):
Evaluate the mark '${tmClearance.markName}' for classes '${tmClearance.classes}' and goods '${tmClearance.goodsServices}'.
Instructions:
- Search across global registries (USPTO, WIPO, EUIPO)
- Evaluate phonetic, visual, and conceptual similarities
- Provide a numeric Risk Score (0-100) and risk tier
- Recommend 3 alternative low-conflict brand names
- Provide standard 4-part structure: Summary, Detailed Analysis, Risk Assessment, Strategic Recommendation.`;
    setPrompt(q3Prompt);
    setActiveQuickStart(null);
    handleGenerate(q3Prompt, "trademark_specialist");
  };

  // Quick Start 4: Submit Licensing Agreement
  const triggerQuickStart4Submit = () => {
    const q4Prompt = `Create a licensing agreement. Act as the Licensing Contract Architect (Module 5):
Licensor: ${licensingForm.licensor}
Licensee: ${licensingForm.licensee}
License Grant: ${licensingForm.licenseType}
Territory: ${licensingForm.territory}
Duration: ${licensingForm.durationYears} Years
Royalty Rate: ${licensingForm.royaltyRate}% of net sales
Minimum Annual Guarantee (MAG): $${licensingForm.minimumGuarantee.toLocaleString()} USD

Generate a complete, legally compliant IP licensing contract including royalty projection forecast, compliance clauses, audit rights, dispute resolution, and digital signature blocks.`;
    setPrompt(q4Prompt);
    setActiveQuickStart(null);
    handleGenerate(q4Prompt, "licensing_architect");
  };

  // Quick Start 5: Strategic IP Analysis
  const triggerQuickStart5 = () => {
    setActiveQuickStart(5);
    const q5Prompt = `Analyze my current IP strategy. Perform a deep strategic portfolio assessment:
- Technology Coverage Gaps vs industry competitors
- Litigation & Office Action Risk Forecast
- Monetization Opportunities & Under-Licensed Assets
- Cost Optimization, Annuity Pruning Candidates, and Reinvestment Strategy
- Benchmarking against industry averages.
Provide the standard 4-part structure (Summary, Detailed Analysis, Risk Assessment, Strategic Recommendation).`;
    setPrompt(q5Prompt);
    handleGenerate(q5Prompt, "ip_architect");
  };

  return (
    <div className="space-y-6">
      {/* Hero Section & Master Identity Banner */}
      <div className="bg-gradient-to-r from-[#2c0d23] via-[#3f1131] to-[#1a081a] border border-[#5c1c44] rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#8B0000]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4">
            <div className="p-3.5 rounded-2xl bg-[#8B0000] text-white border border-[#b81d2f] shadow-xl shrink-0">
              <Boxes className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                <h1 className="text-xl font-extrabold text-white tracking-wide">
                  POWER PLATFORM ARCHITECT FOR IP SOLUTIONS
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#8B0000] text-white px-2.5 py-0.5 rounded-full border border-red-400/30">
                  AI-Powered IP Platform
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-950/80 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-700/50">
                  Multi-Agent Active
                </span>
              </div>
              <p className="text-sm font-medium text-[#ffd2de] leading-relaxed max-w-3xl">
                &ldquo;Welcome to the Power Platform Architect for IP Solutions. I am your AI Architect. I can help you design and protect your IP portfolio. What would you like to do today?&rdquo;
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-3 text-[11px] text-[#d69fb2]">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Novelty & Prior Art
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Global Trademark Clearance
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Commercial Licensing & Royalties
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Dataverse 100M+ Scaling
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={onOpenJudge}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#722F37] hover:bg-[#8f3a47] text-white border border-[#a84250] transition-all flex items-center gap-2 shadow-lg"
            >
              <Scale className="w-4 h-4 text-amber-300" />
              <span>A2A Judicial Audit</span>
            </button>
            <button
              onClick={onOpenImageModal}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#270d29] hover:bg-[#3d153f] text-white border border-[#521c40] transition-all flex items-center gap-2"
            >
              <Maximize2 className="w-4 h-4 text-purple-300" />
              <span>Render Diagram</span>
            </button>
          </div>
        </div>

        {/* 5 Interactive Quick Start Action Cards */}
        <div className="mt-6 pt-5 border-t border-[#4d163c] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Quick Start 1 */}
          <button
            onClick={triggerQuickStart1}
            className="p-3.5 rounded-xl bg-[#1c0a1e]/80 hover:bg-[#2b0f2e] border border-[#441835] hover:border-[#8B0000] text-left transition-all group flex flex-col justify-between shadow-md"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/40">
                  Option 01
                </span>
                <BarChart2 className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-amber-200 transition-colors">
                Portfolio Dashboard
              </h4>
              <p className="text-[11px] text-[#c78297] mt-1 leading-snug">
                Query active patents, trademarks &lt;90d renewals, and licensing revenue YTD.
              </p>
            </div>
            <span className="text-[10px] font-semibold text-amber-300 mt-2 flex items-center gap-1">
              Launch Query <ArrowRight className="w-3 h-3" />
            </span>
          </button>

          {/* Quick Start 2 */}
          <button
            onClick={() => setActiveQuickStart(2)}
            className="p-3.5 rounded-xl bg-[#1c0a1e]/80 hover:bg-[#2b0f2e] border border-[#441835] hover:border-[#8B0000] text-left transition-all group flex flex-col justify-between shadow-md"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-rose-400 bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-800/40">
                  Option 02
                </span>
                <FileCode className="w-4 h-4 text-rose-300 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-rose-200 transition-colors">
                Draft Patent Application
              </h4>
              <p className="text-[11px] text-[#c78297] mt-1 leading-snug">
                Step-by-step guided interview generating claims and WIPO/USPTO draft.
              </p>
            </div>
            <span className="text-[10px] font-semibold text-rose-300 mt-2 flex items-center gap-1">
              Start Interview <ArrowRight className="w-3 h-3" />
            </span>
          </button>

          {/* Quick Start 3 */}
          <button
            onClick={() => setActiveQuickStart(3)}
            className="p-3.5 rounded-xl bg-[#1c0a1e]/80 hover:bg-[#2b0f2e] border border-[#441835] hover:border-[#8B0000] text-left transition-all group flex flex-col justify-between shadow-md"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/40">
                  Option 03
                </span>
                <Search className="w-4 h-4 text-cyan-300 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-cyan-200 transition-colors">
                Check Brand Name
              </h4>
              <p className="text-[11px] text-[#c78297] mt-1 leading-snug">
                Global trademark clearance, Nice classes, conflict score & 3 alternatives.
              </p>
            </div>
            <span className="text-[10px] font-semibold text-cyan-300 mt-2 flex items-center gap-1">
              Clearance Search <ArrowRight className="w-3 h-3" />
            </span>
          </button>

          {/* Quick Start 4 */}
          <button
            onClick={() => setActiveQuickStart(4)}
            className="p-3.5 rounded-xl bg-[#1c0a1e]/80 hover:bg-[#2b0f2e] border border-[#441835] hover:border-[#8B0000] text-left transition-all group flex flex-col justify-between shadow-md"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/40">
                  Option 04
                </span>
                <FileText className="w-4 h-4 text-emerald-300 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-emerald-200 transition-colors">
                Create Licensing Agreement
              </h4>
              <p className="text-[11px] text-[#c78297] mt-1 leading-snug">
                Draft binding contracts, royalty forecast, territory, and digital signature.
              </p>
            </div>
            <span className="text-[10px] font-semibold text-emerald-300 mt-2 flex items-center gap-1">
              Draft Agreement <ArrowRight className="w-3 h-3" />
            </span>
          </button>

          {/* Quick Start 5 */}
          <button
            onClick={triggerQuickStart5}
            className="p-3.5 rounded-xl bg-[#1c0a1e]/80 hover:bg-[#2b0f2e] border border-[#441835] hover:border-[#8B0000] text-left transition-all group flex flex-col justify-between shadow-md"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-purple-400 bg-purple-950/60 px-1.5 py-0.5 rounded border border-purple-800/40">
                  Option 05
                </span>
                <TrendingUp className="w-4 h-4 text-purple-300 group-hover:scale-110 transition-transform" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-purple-200 transition-colors">
                Analyze IP Strategy
              </h4>
              <p className="text-[11px] text-[#c78297] mt-1 leading-snug">
                Coverage gaps, litigation risk forecast, monetization & annuity pruning.
              </p>
            </div>
            <span className="text-[10px] font-semibold text-purple-300 mt-2 flex items-center gap-1">
              Deep Analysis <ArrowRight className="w-3 h-3" />
            </span>
          </button>
        </div>
      </div>

      {/* Interactive Modal / Guided Wizard for Quick Start 2: Patent Draft Interview */}
      {activeQuickStart === 2 && (
        <div className="bg-[#190d1a] border-2 border-[#8B0000] rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-[#3b152e] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#8B0000] text-white">
                <FileCode className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Quick Start 2: Patent Drafting Step-by-Step Interview
                </h3>
                <p className="text-xs text-[#d69fb2]">
                  Powered by Module 2 (Patent Intelligence Engine) — creates WIPO / USPTO specification & claims
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveQuickStart(null)}
              className="text-xs text-gray-400 hover:text-white px-2.5 py-1 rounded bg-[#2a0e22] border border-[#441835]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-gray-200 block mb-1">Invention Title:</label>
              <input
                type="text"
                value={patentInterview.title}
                onChange={(e) => setPatentInterview({ ...patentInterview, title: e.target.value })}
                className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#8B0000]"
              />
            </div>
            <div>
              <label className="font-semibold text-gray-200 block mb-1">Technical Field:</label>
              <input
                type="text"
                value={patentInterview.field}
                onChange={(e) => setPatentInterview({ ...patentInterview, field: e.target.value })}
                className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#8B0000]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="font-semibold text-gray-200 block mb-1">Technical Problem Solved:</label>
              <textarea
                rows={2}
                value={patentInterview.problem}
                onChange={(e) => setPatentInterview({ ...patentInterview, problem: e.target.value })}
                className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#8B0000]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="font-semibold text-gray-200 block mb-1">Core Novel Features & Logic:</label>
              <textarea
                rows={2}
                value={patentInterview.features}
                onChange={(e) => setPatentInterview({ ...patentInterview, features: e.target.value })}
                className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#8B0000]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="font-semibold text-gray-200 block mb-1">Preferred Technical Embodiments:</label>
              <input
                type="text"
                value={patentInterview.embodiments}
                onChange={(e) => setPatentInterview({ ...patentInterview, embodiments: e.target.value })}
                className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-[#8B0000]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setActiveQuickStart(null)}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#2a0e22] text-gray-300 border border-[#441835]"
            >
              Back
            </button>
            <button
              onClick={triggerQuickStart2Submit}
              className="px-5 py-2 rounded-lg text-xs font-bold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] shadow-lg flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Generate Full Patent Specification Draft</span>
            </button>
          </div>
        </div>
      )}

      {/* Interactive Modal / Wizard for Quick Start 3: Trademark Brand Clearance */}
      {activeQuickStart === 3 && (
        <div className="bg-[#190d1a] border-2 border-cyan-700 rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-[#3b152e] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-cyan-900 text-cyan-200">
                <Search className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Quick Start 3: Trademark Clearance & Availability Search
                </h3>
                <p className="text-xs text-[#d69fb2]">
                  Powered by Module 3 (Trademark Clearance Specialist) — USPTO, WIPO, EUIPO simulation
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveQuickStart(null)}
              className="text-xs text-gray-400 hover:text-white px-2.5 py-1 rounded bg-[#2a0e22] border border-[#441835]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="font-semibold text-gray-200 block mb-1">Proposed Mark Name:</label>
              <input
                type="text"
                value={tmClearance.markName}
                onChange={(e) => setTmClearance({ ...tmClearance, markName: e.target.value })}
                className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>
            <div className="md:col-span-2">
              <label className="font-semibold text-gray-200 block mb-1">Target Nice Classes:</label>
              <input
                type="text"
                value={tmClearance.classes}
                onChange={(e) => setTmClearance({ ...tmClearance, classes: e.target.value })}
                className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div className="md:col-span-3">
              <label className="font-semibold text-gray-200 block mb-1">Description of Goods & Services:</label>
              <textarea
                rows={2}
                value={tmClearance.goodsServices}
                onChange={(e) => setTmClearance({ ...tmClearance, goodsServices: e.target.value })}
                className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setActiveQuickStart(null)}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#2a0e22] text-gray-300 border border-[#441835]"
            >
              Back
            </button>
            <button
              onClick={triggerQuickStart3Submit}
              className="px-5 py-2 rounded-lg text-xs font-bold bg-cyan-800 hover:bg-cyan-700 text-white border border-cyan-600 shadow-lg flex items-center gap-2"
            >
              <Search className="w-4 h-4 text-cyan-200" />
              <span>Simulate Global Clearance & Conflict Rating</span>
            </button>
          </div>
        </div>
      )}

      {/* Interactive Modal / Wizard for Quick Start 4: Licensing Contract Generator */}
      {activeQuickStart === 4 && (
        <div className="bg-[#190d1a] border-2 border-emerald-700 rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-[#3b152e] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-emerald-900 text-emerald-200">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Quick Start 4: Commercial IP Licensing & Side-by-Side Clause Diff Viewer
                </h3>
                <p className="text-xs text-[#d69fb2]">
                  Powered by Module 5 (Licensing Contract Architect) — side-by-side template comparison, AI redlines & draft generation.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveQuickStart(null)}
              className="text-xs text-gray-400 hover:text-white px-2.5 py-1 rounded bg-[#2a0e22] border border-[#441835]"
            >
              Cancel
            </button>
          </div>

          {/* Sub-tab switcher */}
          <div className="flex border-b border-[#331128] gap-2 pb-2">
            <button
              onClick={() => setLicensingSubTab("diff")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                licensingSubTab === "diff"
                  ? "bg-emerald-900 text-white border border-emerald-600 shadow"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Side-by-Side Clause Diff & Redline Analysis
            </button>
            <button
              onClick={() => setLicensingSubTab("form")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                licensingSubTab === "form"
                  ? "bg-emerald-900 text-white border border-emerald-600 shadow"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Draft Terms Generator Form
            </button>
          </div>

          {licensingSubTab === "diff" ? (
            <LicensingDiffViewer />
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-gray-200 block mb-1">Licensor (Owner):</label>
                  <input
                    type="text"
                    value={licensingForm.licensor}
                    onChange={(e) => setLicensingForm({ ...licensingForm, licensor: e.target.value })}
                    className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-gray-200 block mb-1">Licensee (Partner):</label>
                  <input
                    type="text"
                    value={licensingForm.licensee}
                    onChange={(e) => setLicensingForm({ ...licensingForm, licensee: e.target.value })}
                    className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-gray-200 block mb-1">License Grant Type:</label>
                  <select
                    value={licensingForm.licenseType}
                    onChange={(e) => setLicensingForm({ ...licensingForm, licenseType: e.target.value as any })}
                    className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Non-Exclusive">Non-Exclusive Commercial License</option>
                    <option value="Exclusive">Exclusive Commercial License</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-gray-200 block mb-1">Territory:</label>
                  <input
                    type="text"
                    value={licensingForm.territory}
                    onChange={(e) => setLicensingForm({ ...licensingForm, territory: e.target.value })}
                    className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-gray-200 block mb-1">Duration (Years):</label>
                  <input
                    type="number"
                    value={licensingForm.durationYears}
                    onChange={(e) => setLicensingForm({ ...licensingForm, durationYears: Number(e.target.value) })}
                    className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-gray-200 block mb-1">Royalty Rate (% Net Sales):</label>
                  <input
                    type="number"
                    step="0.5"
                    value={licensingForm.royaltyRate}
                    onChange={(e) => setLicensingForm({ ...licensingForm, royaltyRate: Number(e.target.value) })}
                    className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="font-semibold text-gray-200 block mb-1">Minimum Annual Guarantee (MAG in USD):</label>
                  <input
                    type="number"
                    value={licensingForm.minimumGuarantee}
                    onChange={(e) => setLicensingForm({ ...licensingForm, minimumGuarantee: Number(e.target.value) })}
                    className="w-full bg-[#100511] border border-[#431737] rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setActiveQuickStart(null)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#2a0e22] text-gray-300 border border-[#441835]"
                >
                  Back
                </button>
                <button
                  onClick={triggerQuickStart4Submit}
                  className="px-5 py-2 rounded-lg text-xs font-bold bg-emerald-800 hover:bg-emerald-700 text-white border border-emerald-600 shadow-lg flex items-center gap-2"
                >
                  <FileText className="w-4 h-4 text-emerald-200" />
                  <span>Generate Full Commercial Licensing Agreement</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Generator Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input, Pre-loaded Prompts & Screen Blueprints */}
        <div className="lg:col-span-5 space-y-4">
          {/* Main Prompt Composer */}
          <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-4 space-y-3 shadow-lg">
            <label className="text-xs font-bold text-gray-200 uppercase tracking-wider flex items-center justify-between">
              <span>Solution Design & Query Prompt:</span>
              <span className="text-[11px] text-[#c78297]">
                {useHighThinking ? "High Thinking Enabled" : useLowLatency ? "Flash-Lite Fast" : "Standard"}
              </span>
            </label>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-[#200e21] border border-[#4d1a3b] rounded-lg p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000] focus:ring-1 focus:ring-[#8B0000] leading-relaxed"
              placeholder="Specify requirements for Patent Analysis, Trademark clearance, Licensing contract, or Dataverse schemas..."
            />

            {/* Pre-loaded Query Examples (Mandated Prompts) */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-[#ffd2de] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                Pre-Loaded Query Prompts (Specific Examples):
              </span>
              <div className="grid grid-cols-1 gap-1.5 max-h-56 overflow-y-auto custom-scrollbar pr-1">
                {preloadedUserPrompts.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => setPrompt(item.prompt)}
                    className={`text-left text-[11px] p-2.5 rounded-lg border transition-all ${
                      prompt === item.prompt
                        ? "bg-[#4B0000] border-red-400 text-white font-medium shadow-sm"
                        : "bg-[#270d29] hover:bg-[#3d153f] text-[#ffd2de] border-[#4a163a]"
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-rose-300 text-[10px] uppercase mb-0.5">
                      <span>{item.category}</span>
                      <span className="text-gray-400 font-normal">Click to load</span>
                    </div>
                    <p className="line-clamp-2 text-[#e2b2c1]">{item.prompt}</p>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => handleGenerate()}
              disabled={!prompt.trim() || loading}
              className="w-full py-2.5 px-4 rounded-lg text-xs font-bold bg-gradient-to-r from-[#8B0000] via-[#722F37] to-[#8B0000] text-white border border-[#ad2b44] hover:brightness-110 disabled:opacity-40 transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                  <span>Synthesizing Enterprise IP Solution...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Execute Analysis & Generate Deliverable</span>
                </>
              )}
            </button>
          </div>

          {/* Model-Driven App Screen Blueprint Preview */}
          <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-4 shadow-lg space-y-3">
            <div className="flex items-center justify-between border-b border-[#3d152f] pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-200 flex items-center gap-1.5">
                <Layout className="w-3.5 h-3.5 text-[#8B0000]" />
                Power Apps Screen Blueprints
              </span>
              <div className="flex gap-1">
                {(["filing", "review", "renewal"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveScreenTab(tab)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      activeScreenTab === tab
                        ? "bg-[#8B0000] text-white"
                        : "bg-[#280e2a] text-[#c78297] hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Screen Mockup */}
            <div className="bg-[#100511] border border-[#3c1330] rounded-lg p-3 space-y-2 text-xs">
              {activeScreenTab === "filing" && (
                <div className="space-y-2 text-gray-300">
                  <div className="font-bold text-white flex items-center justify-between">
                    <span>Screen 1: IP Asset Intake & Docketing Form</span>
                    <span className="text-[10px] text-rose-300">Model-Driven Form</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-1.5 rounded bg-[#200d23] border border-[#431737]">
                      <span className="text-gray-400 block text-[10px]">Entity:</span>
                      <span className="font-semibold text-white">IP_Patent / IP_Trademark</span>
                    </div>
                    <div className="p-1.5 rounded bg-[#200d23] border border-[#431737]">
                      <span className="text-gray-400 block text-[10px]">PCF Control:</span>
                      <span className="font-semibold text-white">Claims Hierarchy Tree</span>
                    </div>
                  </div>
                  <div className="p-2 rounded bg-[#1c0a1e] border border-[#3b1230] text-[11px] text-[#ffd2de]">
                    ⚡ OnSave trigger dispatches automated AI Builder classification flow for prior art attachments.
                  </div>
                </div>
              )}

              {activeScreenTab === "review" && (
                <div className="space-y-2 text-gray-300">
                  <div className="font-bold text-white flex items-center justify-between">
                    <span>Screen 2: Patent Examiner Office Action Review</span>
                    <span className="text-[10px] text-amber-300">Interactive Dashboard</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-1.5 rounded bg-[#200d23] border border-[#431737]">
                      <span className="text-gray-400 block text-[10px]">Statutory Deadline:</span>
                      <span className="font-semibold text-amber-300">Calculated via Power Fx</span>
                    </div>
                    <div className="p-1.5 rounded bg-[#200d23] border border-[#431737]">
                      <span className="text-gray-400 block text-[10px]">Copilot Plugin:</span>
                      <span className="font-semibold text-white">Draft Response Helper</span>
                    </div>
                  </div>
                  <div className="p-2 rounded bg-[#1c0a1e] border border-[#3b1230] text-[11px] text-[#ffd2de]">
                    ⚡ Real-time citation search against USPTO Patent Center REST APIs.
                  </div>
                </div>
              )}

              {activeScreenTab === "renewal" && (
                <div className="space-y-2 text-gray-300">
                  <div className="font-bold text-white flex items-center justify-between">
                    <span>Screen 3: Annuity & Maintenance Fee Queue</span>
                    <span className="text-[10px] text-emerald-300">Editable Grid</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-1.5 rounded bg-[#200d23] border border-[#431737]">
                      <span className="text-gray-400 block text-[10px]">Dataset:</span>
                      <span className="font-semibold text-white">IP_Renewals (100M+)</span>
                    </div>
                    <div className="p-1.5 rounded bg-[#200d23] border border-[#431737]">
                      <span className="text-gray-400 block text-[10px]">Approval Action:</span>
                      <span className="font-semibold text-emerald-300">Teams Adaptive Card</span>
                    </div>
                  </div>
                  <div className="p-2 rounded bg-[#1c0a1e] border border-[#3b1230] text-[11px] text-[#ffd2de]">
                    ⚡ Bulk instruction execution to outside annuity management counsel.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Architectural Output Specification with 4-Part Structure */}
        <div className="lg:col-span-7">
          <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl h-full flex flex-col">
            <div className="flex items-center justify-between border-b border-[#3b152e] pb-3 mb-3">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-[#8B0000]" />
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Architectural Deliverable Specification
                </span>
                <span className="text-[10px] font-bold text-rose-300 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800">
                  4-Part Compliant
                </span>
              </div>
              {generatedSpec && (
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-[11px] text-gray-300 hover:text-white px-2.5 py-1 rounded bg-[#270d29] border border-[#4d1a3b] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400 font-semibold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy Spec</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Structure Badges */}
            <div className="grid grid-cols-4 gap-1.5 mb-3 text-[10px] text-center font-bold">
              <div className="p-1 rounded bg-[#200d23] border border-[#431737] text-rose-300">
                1. Executive Overview
              </div>
              <div className="p-1 rounded bg-[#200d23] border border-[#431737] text-amber-300">
                2. Detailed Analysis
              </div>
              <div className="p-1 rounded bg-[#200d23] border border-[#431737] text-cyan-300">
                3. Risk Assessment
              </div>
              <div className="p-1 rounded bg-[#200d23] border border-[#431737] text-emerald-300">
                4. Recommendation
              </div>
            </div>

            <div className="flex-1 bg-[#100511] rounded-lg border border-[#341128] p-4 text-xs text-gray-200 overflow-y-auto max-h-[640px] leading-relaxed custom-scrollbar font-mono">
              {generatedSpec ? (
                <div className="whitespace-pre-wrap">{generatedSpec}</div>
              ) : (
                <div className="text-center py-20 text-gray-500 space-y-3">
                  <Boxes className="w-12 h-12 mx-auto text-[#722F37] animate-pulse" />
                  <p className="text-xs text-gray-400 max-w-md mx-auto">
                    Select one of the <strong>5 Quick Start Options</strong> or pre-loaded prompts, then click <strong>&quot;Execute Analysis & Generate Deliverable&quot;</strong> to produce comprehensive 4-part deliverables.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* D3.js Force-Directed Graph: IP Asset Relationships, Dependencies & Trade Secret Portfolio Moat */}
      <IPAssetRelationshipGraphD3 />

      {/* D3.js Visual Topological Dependency Map: Copilot Agents, Flows, and Dataverse Tables */}
      <IPDependencyMapD3 />

      {/* Interactive Prosecution Phases & Project Milestones Timeline */}
      <IPPipelineTimeline />
    </div>
  );
};
