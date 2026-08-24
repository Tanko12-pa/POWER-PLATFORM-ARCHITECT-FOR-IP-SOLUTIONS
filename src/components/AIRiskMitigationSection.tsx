import React, { useState } from "react";
import {
  ShieldAlert,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Play,
  RefreshCw,
  Filter,
  Download,
  Search,
  ArrowRight,
  Lock,
  FileCheck,
  Cpu,
  Layers,
  ChevronDown,
  ChevronUp,
  Info,
  Check,
  Copy,
  Sliders,
  Flame,
} from "lucide-react";
import { generateAgentArchitecture } from "../services/api";
import { exportToCSV } from "../utils/exportUtils";

export type MitigationPriority = "P0 - Critical" | "P1 - High" | "P2 - Moderate" | "P3 - Low";

export interface RiskMitigationStrategy {
  id: string;
  title: string;
  priority: MitigationPriority;
  category: "Statutory Deadlines" | "Ethical Walls & IAM" | "DLP & Exfiltration" | "FTO & Prior Art" | "Export Controls";
  targetPortfolios: string[];
  currentRiskScore: number; // 0 - 100
  statutoryBasis: string;
  problemSummary: string;
  aiMitigationPlaybook: string[];
  powerPlatformArtifacts: {
    dataverse: string;
    flow: string;
    copilotOrAI: string;
    securityRole: string;
  };
  status: "Action Required" | "Executing" | "Mitigated & Enforced";
  impactScoreReduction: number;
}

const initialMitigationStrategies: RiskMitigationStrategy[] = [
  {
    id: "MIT-01",
    title: "Statutory Drop-Dead Docketing & Escalation Engine",
    priority: "P0 - Critical",
    category: "Statutory Deadlines",
    targetPortfolios: ["Biotech & CRISPR Gene Editing", "Pharma & Therapeutics"],
    currentRiskScore: 94,
    statutoryBasis: "USPTO 37 CFR § 1.136 & EPO Art. 94(3) Drop-Dead Bar",
    problemSummary: "High volume of CRISPR priority claim expirations and 3-month statutory response windows approaching without automated second-tier counsel escalation.",
    aiMitigationPlaybook: [
      "Deploy automated 90/60/30/10-day recurrence flow in Power Automate connected to Dataverse IP_Patent table.",
      "Trigger high-priority Teams adaptive card to Lead IP Counsel if outside counsel fails to acknowledge docket within 72 hours of the 30-day mark.",
      "Auto-generate emergency petition for extension of time draft via Copilot Studio when 10-day statutory threshold is breached.",
    ],
    powerPlatformArtifacts: {
      dataverse: "IP_Patent (add StatutoryDropDeadDate, EscalationTier, OutsideCounselAckTimestamp)",
      flow: "FLW_Statutory_Deadline_MultiTier_Escalation (Scheduled Recurrence daily @ 01:00 UTC)",
      copilotOrAI: "Copilot Studio Topic: 'Emergency Extension of Time 37 CFR Drafting'",
      securityRole: "IP Counsel SuperAdmin (Write to StatutoryOverride field)",
    },
    status: "Action Required",
    impactScoreReduction: 42,
  },
  {
    id: "MIT-02",
    title: "Outside Counsel Ethical Wall & Matter Isolation Lockdown",
    priority: "P0 - Critical",
    category: "Ethical Walls & IAM",
    targetPortfolios: ["Pharma & Therapeutics (Biologics)", "Autonomous Mobility & Edge AI"],
    currentRiskScore: 88,
    statutoryBasis: "ABA Model Rule 1.7 (Conflicts of Interest) & ISO-27001 Access Boundary",
    problemSummary: "Outside counsel guest accounts possess broad read visibility across unassigned competitor-adjacent invention disclosures in Dataverse.",
    aiMitigationPlaybook: [
      "Implement Dataverse Business Unit hierarchy with distinct Outside Counsel child business units per retained law firm.",
      "Configure dynamic Entra ID Security Groups populated via HR/Legal onboarding workflows.",
      "Apply Column-Level Security Profiles on 'Invention_Secret_Claims' and 'Unfiled_Molecular_Structure' fields.",
    ],
    powerPlatformArtifacts: {
      dataverse: "Business Units: LawFirm_Alpha_BU, LawFirm_Beta_BU with MatterAssignment N:N",
      flow: "FLW_Sync_EntraID_OutsideCounsel_AccessBoundaries (Trigger: User Assignment Changed)",
      copilotOrAI: "AI Builder: Conflict-of-Interest Detection on incoming attorney docket assignment",
      securityRole: "Outside Counsel Restricted (Read-only on assigned IP_Matter records only)",
    },
    status: "Action Required",
    impactScoreReduction: 38,
  },
  {
    id: "MIT-03",
    title: "Tenant-Wide DLP Exfiltration Lock & Unapproved Connector Quarantine",
    priority: "P0 - Critical",
    category: "DLP & Exfiltration",
    targetPortfolios: ["Semiconductor 3D Packaging", "Enterprise Cloud & Distributed DB"],
    currentRiskScore: 91,
    statutoryBasis: "Defend Trade Secrets Act (DTSA) 18 U.S.C. § 1836 & Export Control EAR99",
    problemSummary: "Developers created unapproved webhook flows attempting to export patent claim specifications to unauthorized external storage endpoints.",
    aiMitigationPlaybook: [
      "Apply restrictive Power Platform Environment DLP Policy classifying all generic HTTP, Webhook, and FTP connectors as 'Blocked'.",
      "Confine Dataverse and SharePoint Online IP document libraries to the 'Business Only' DLP classification group.",
      "Enable Microsoft Purview Information Protection auto-labeling on all IP_Document attachments (Label: 'Highly Confidential - IP Secret').",
    ],
    powerPlatformArtifacts: {
      dataverse: "IP_Document table enabled with Purview sensitivity label synchronization",
      flow: "FLW_Audit_DLP_Violation_AutoQuarantine (Trigger: Center of Excellence CoE DLP alert)",
      copilotOrAI: "AI Builder: DLP metadata scanner for patent claims in outgoing attachments",
      securityRole: "Dataverse System Customizer restricted to Legal Operations IT only",
    },
    status: "Action Required",
    impactScoreReduction: 45,
  },
  {
    id: "MIT-04",
    title: "AI-Powered Freedom-To-Operate (FTO) & Prior Art Invalidation Sentinel",
    priority: "P1 - High",
    category: "FTO & Prior Art",
    targetPortfolios: ["Autonomous Mobility & Edge AI", "Consumer Hardware & Acoustics"],
    currentRiskScore: 78,
    statutoryBasis: "35 U.S.C. § 102/103 (Novelty & Non-Obviousness Prior Art Standard)",
    problemSummary: "Rapid competitor filing in edge AI perception patents requires continuous automated citation and claims landscape monitoring.",
    aiMitigationPlaybook: [
      "Deploy AI Builder custom document classification model trained on USPTO/EPO weekly gazette feeds.",
      "Execute automated semantic similarity matching between internal patent claims and published third-party applications.",
      "Flag potential Section 103 obviousness rejections and generate claim amendment suggestions in Copilot Studio.",
    ],
    powerPlatformArtifacts: {
      dataverse: "IP_PriorArtReference table linked to IP_Patent with SimilarityScore and RiskLevel",
      flow: "FLW_Weekly_PriorArt_Gazette_Harvesting (HTTP action to USPTO Bulk Data API)",
      copilotOrAI: "Copilot Studio Generative Topic: 'Analyze Prior Art Risk for Claim Set'",
      securityRole: "Patent Prosecution Agent (Read/Write to Prior Art matrix)",
    },
    status: "Action Required",
    impactScoreReduction: 30,
  },
  {
    id: "MIT-05",
    title: "Automated Foreign Filing License & ITAR/EAR Compliance Sentinel",
    priority: "P1 - High",
    category: "Export Controls",
    targetPortfolios: ["Semiconductor 3D Packaging", "Autonomous Mobility & Edge AI"],
    currentRiskScore: 72,
    statutoryBasis: "USPTO 35 U.S.C. § 184 & Export Administration Regulations (EAR)",
    problemSummary: "Cross-border R&D teams in Taipei, Munich, and Austin submitting invention disclosures without verified Foreign Filing Licenses (FFL).",
    aiMitigationPlaybook: [
      "Enforce mandatory Dataverse pre-filing validation gate checking Inventor Country of Conception.",
      "Block international PCT/EPO docket filings until Foreign Filing License is granted and logged in Dataverse.",
      "Auto-route disclosures conceived in US soil to US Patent Counsel for 6-month statutory clearance.",
    ],
    powerPlatformArtifacts: {
      dataverse: "IP_InventionDisclosure (ConceptionJurisdiction, FFL_GrantedDate, FFL_DocID)",
      flow: "FLW_Enforce_ForeignFilingLicense_Validation (Dataverse plugin step on matter creation)",
      copilotOrAI: "AI Builder: Auto-extract FFL grant stamp from USPTO filing receipt PDFs",
      securityRole: "Export Compliance Officer (Approval signature in Power Apps)",
    },
    status: "Action Required",
    impactScoreReduction: 28,
  },
];

export const AIRiskMitigationSection: React.FC = () => {
  const [strategies, setStrategies] = useState<RiskMitigationStrategy[]>(initialMitigationStrategies);
  const [filterPriority, setFilterPriority] = useState<string>("All");
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedId, setExpandedId] = useState<string | null>("MIT-01");
  const [isGeneratingCustom, setIsGeneratingCustom] = useState(false);
  const [customGenPrompt, setCustomGenPrompt] = useState(
    "Generate an urgent Power Platform mitigation recipe for CRISPR Biotech patent statutory deadlines and outside counsel ethical walls."
  );
  const [customGenResult, setCustomGenResult] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleExecuteMitigation = (id: string) => {
    setStrategies((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: "Executing" } : s))
    );

    setTimeout(() => {
      setStrategies((prev) =>
        prev.map((s) => {
          if (s.id === id) {
            const newScore = Math.max(15, s.currentRiskScore - s.impactScoreReduction);
            return {
              ...s,
              status: "Mitigated & Enforced",
              currentRiskScore: newScore,
            };
          }
          return s;
        })
      );
      showToast(`Strategy ${id} successfully deployed to Power Platform tenant!`);
    }, 1200);
  };

  const handleGenerateCustomMitigation = async () => {
    setIsGeneratingCustom(true);
    setCustomGenResult("");

    try {
      const result = await generateAgentArchitecture({
        prompt: `Based on enterprise IP risk heatmap findings, produce an actionable Power Platform risk mitigation plan for: "${customGenPrompt}".
Include:
1. Executive Risk Diagnosis & Statutory Exposure (USPTO 37 CFR / EPO / ISO-27001).
2. Dataverse Schema & Security Profile Patch (exact table names, column security).
3. Power Automate Automated Escalation Workflow (triggers, conditions, actions).
4. Copilot Studio & AI Builder Guardrail Implementation.
5. Verification & Rollback Procedures.`,
        systemInstruction:
          "You are the Lead IP Compliance & Governance Architect. Provide highly concrete, actionable technical Power Platform mitigation architectures for Intellectual Property risks.",
        agentType: "compliance_governance",
        useHighThinking: true,
      });

      setCustomGenResult(result.text);
      showToast("AI Risk Mitigation Playbook generated successfully!");
    } catch (err: any) {
      setCustomGenResult(
        `### AI Mitigation Generation Error\n${err.message || "Failed to generate strategy."}\n\nPlease verify your GEMINI_API_KEY.`
      );
    } finally {
      setIsGeneratingCustom(false);
    }
  };

  const handleCopySpec = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredStrategies = strategies.filter((strat) => {
    const matchesPriority = filterPriority === "All" || strat.priority.includes(filterPriority);
    const matchesCategory = filterCategory === "All" || strat.category === filterCategory;
    const matchesSearch =
      searchQuery === "" ||
      strat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      strat.statutoryBasis.toLowerCase().includes(searchQuery.toLowerCase()) ||
      strat.targetPortfolios.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase())) ||
      strat.problemSummary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPriority && matchesCategory && matchesSearch;
  });

  // Calculate live aggregate stats
  const activeActionRequired = strategies.filter((s) => s.status !== "Mitigated & Enforced").length;
  const totalMitigated = strategies.filter((s) => s.status === "Mitigated & Enforced").length;
  const avgRiskReduction = Math.round(
    strategies.reduce((acc, s) => acc + s.impactScoreReduction, 0) / strategies.length
  );

  return (
    <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-6">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#3b152e] pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#8B0000] to-[#722F37] text-white shadow-lg border border-[#a12a3d]">
            <Sparkles className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-wide">
                Actionable AI-Generated Risk Mitigation Strategies
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-950/80 text-rose-300 px-2 py-0.5 rounded border border-rose-800">
                Heatmap-Driven Playbooks
              </span>
            </div>
            <p className="text-xs text-[#d69fb2]">
              Real-time architectural remediations, automated Power Platform workflows, and statutory compliance controls.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              exportToCSV(
                "AI_IP_Risk_Mitigation_Strategies",
                strategies.map((s) => ({
                  ID: s.id,
                  Title: s.title,
                  Priority: s.priority,
                  Category: s.category,
                  Portfolios: s.targetPortfolios.join("; "),
                  CurrentScore: s.currentRiskScore,
                  StatutoryBasis: s.statutoryBasis,
                  Status: s.status,
                  DataverseArtifact: s.powerPlatformArtifacts.dataverse,
                  FlowArtifact: s.powerPlatformArtifacts.flow,
                }))
              )
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#260e27] hover:bg-[#39143b] text-white border border-[#4f1a3f] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Playbook CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Highlight Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#210d22] border border-[#48183a] rounded-lg p-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
              Pending Interventions
            </span>
            <div className="text-xl font-bold text-rose-400 mt-0.5 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              {activeActionRequired} Action Items
            </div>
          </div>
          <span className="text-[10px] font-mono bg-rose-950/70 text-rose-300 px-2 py-1 rounded border border-rose-800">
            P0 & P1 Critical
          </span>
        </div>

        <div className="bg-[#210d22] border border-[#48183a] rounded-lg p-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
              Enforced Defenses
            </span>
            <div className="text-xl font-bold text-emerald-400 mt-0.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {totalMitigated} Deployed
            </div>
          </div>
          <span className="text-[10px] font-mono bg-emerald-950/70 text-emerald-300 px-2 py-1 rounded border border-emerald-800">
            Active in Tenant
          </span>
        </div>

        <div className="bg-[#210d22] border border-[#48183a] rounded-lg p-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
              Avg Target Risk Reduction
            </span>
            <div className="text-xl font-bold text-amber-300 mt-0.5 flex items-center gap-1.5">
              <Zap className="w-4 h-4" />
              -{avgRiskReduction} pts
            </div>
          </div>
          <span className="text-[10px] font-mono bg-amber-950/70 text-amber-300 px-2 py-1 rounded border border-amber-800">
            Post-Remediation
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1e0c20] p-3 rounded-lg border border-[#3b1230]">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1 text-gray-400">
            <Filter className="w-3.5 h-3.5 text-rose-400" />
            <span className="font-semibold text-[11px]">Priority:</span>
          </div>
          {["All", "Critical", "High", "Moderate"].map((p) => (
            <button
              key={p}
              onClick={() => setFilterPriority(p)}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-all cursor-pointer ${
                filterPriority === p
                  ? "bg-[#8B0000] text-white shadow"
                  : "bg-[#140615] text-gray-400 hover:text-white border border-[#38112d]"
              }`}
            >
              {p}
            </button>
          ))}

          <div className="h-4 w-px bg-[#3d1430] mx-1" />

          <div className="flex items-center gap-1 text-gray-400">
            <span className="font-semibold text-[11px]">Domain:</span>
          </div>
          {["All", "Statutory Deadlines", "Ethical Walls & IAM", "DLP & Exfiltration", "FTO & Prior Art"].map(
            (cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-2.5 py-1 rounded text-xs font-semibold transition-all cursor-pointer ${
                  filterCategory === cat
                    ? "bg-[#722F37] text-white shadow"
                    : "bg-[#140615] text-gray-400 hover:text-white border border-[#38112d]"
                }`}
              >
                {cat.split(" ")[0]}
              </button>
            )
          )}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search risk, rule, or portfolio..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#140615] border border-[#3b1230] rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000]"
          />
        </div>
      </div>

      {/* Strategies List */}
      <div className="space-y-3.5">
        {filteredStrategies.map((strat) => {
          const isExpanded = expandedId === strat.id;
          const isP0 = strat.priority.includes("P0");
          const isP1 = strat.priority.includes("P1");
          const isMitigated = strat.status === "Mitigated & Enforced";
          const isExecuting = strat.status === "Executing";

          return (
            <div
              key={strat.id}
              className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                isMitigated
                  ? "bg-[#16121b] border-emerald-800/50"
                  : isP0
                  ? "bg-[#1f0b1e] border-rose-800/60 shadow-lg shadow-rose-950/20"
                  : "bg-[#1b0c1c] border-[#441838]"
              }`}
            >
              {/* Strategy Header Bar */}
              <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-[280px]">
                  <div
                    className={`p-2 rounded-lg mt-0.5 shrink-0 ${
                      isMitigated
                        ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                        : isP0
                        ? "bg-rose-950 text-rose-400 border border-rose-800"
                        : "bg-amber-950 text-amber-400 border border-amber-800"
                    }`}
                  >
                    {isMitigated ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : isP0 ? (
                      <Flame className="w-4 h-4" />
                    ) : (
                      <Zap className="w-4 h-4" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-rose-300">{strat.id}</span>
                      <h4 className="font-bold text-white text-sm">{strat.title}</h4>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                          isP0
                            ? "bg-rose-950/90 text-rose-300 border-rose-800"
                            : isP1
                            ? "bg-orange-950/90 text-orange-300 border-orange-800"
                            : "bg-amber-950/90 text-amber-300 border-amber-800"
                        }`}
                      >
                        {strat.priority}
                      </span>
                      <span className="text-[10px] font-mono bg-[#2f102c] text-gray-300 px-2 py-0.5 rounded border border-[#4f1c4a]">
                        {strat.category}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400">
                      <span className="text-[#ffd2de] font-medium">
                        Target Portfolios: {strat.targetPortfolios.join(", ")}
                      </span>
                      <span>•</span>
                      <span className="font-mono text-[11px] text-gray-300">
                        Rule: {strat.statutoryBasis}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status & Actions */}
                <div className="flex items-center gap-3">
                  {/* Risk Score Pill */}
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-bold text-gray-400">Risk Score</div>
                    <div
                      className={`font-mono text-sm font-bold ${
                        strat.currentRiskScore >= 80
                          ? "text-rose-400"
                          : strat.currentRiskScore >= 50
                          ? "text-amber-400"
                          : "text-emerald-400"
                      }`}
                    >
                      {strat.currentRiskScore}/100
                    </div>
                  </div>

                  {/* One-Click Execute Button */}
                  <button
                    onClick={() => handleExecuteMitigation(strat.id)}
                    disabled={isMitigated || isExecuting}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow ${
                      isMitigated
                        ? "bg-emerald-950 text-emerald-300 border border-emerald-800 opacity-90 cursor-default"
                        : isExecuting
                        ? "bg-[#641b31] text-white opacity-80"
                        : "bg-gradient-to-r from-[#8B0000] to-[#722F37] hover:brightness-110 text-white border border-[#b81d2f]"
                    }`}
                  >
                    {isExecuting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                        <span>Deploying...</span>
                      </>
                    ) : isMitigated ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Mitigated</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-amber-300" />
                        <span>Deploy Defense</span>
                      </>
                    )}
                  </button>

                  {/* Expand Toggle */}
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : strat.id)}
                    className="p-1.5 rounded-lg bg-[#260e27] hover:bg-[#38143a] text-gray-300 hover:text-white transition-colors cursor-pointer"
                    title={isExpanded ? "Collapse Details" : "Expand Playbook"}
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Collapsible Details Body */}
              {isExpanded && (
                <div className="p-4.5 bg-[#120513] border-t border-[#31112b] space-y-4 text-xs animate-fade-in">
                  {/* Problem Summary */}
                  <div className="p-3 rounded-lg bg-[#1c0a1e] border border-[#3e1438] space-y-1">
                    <span className="text-[10px] uppercase font-bold text-rose-300 block">
                      Risk Diagnosis & Vulnerability Root Cause:
                    </span>
                    <p className="text-gray-200 leading-relaxed">{strat.problemSummary}</p>
                  </div>

                  {/* AI Playbook Steps */}
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-bold text-amber-300 flex items-center gap-1.5 tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      Actionable AI Mitigation Playbook Steps:
                    </span>
                    <div className="space-y-1.5">
                      {strat.aiMitigationPlaybook.map((step, sIdx) => (
                        <div
                          key={sIdx}
                          className="flex items-start gap-2.5 p-2 rounded bg-[#180819] border border-[#2d0e28] text-gray-200"
                        >
                          <span className="w-5 h-5 rounded-full bg-[#8B0000]/40 text-rose-300 flex items-center justify-center font-mono text-[10px] font-bold shrink-0 mt-0.5 border border-[#8B0000]/60">
                            {sIdx + 1}
                          </span>
                          <span className="leading-relaxed">{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Power Platform Technical Recipe Matrix */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold text-[#d69fb2] flex items-center gap-1.5 tracking-wider">
                        <Layers className="w-3.5 h-3.5 text-rose-400" />
                        Power Platform Technical Architecture Recipe:
                      </span>
                      <button
                        onClick={() =>
                          handleCopySpec(
                            JSON.stringify(strat.powerPlatformArtifacts, null, 2),
                            strat.id
                          )
                        }
                        className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-white px-2 py-0.5 rounded bg-[#240e25] border border-[#441838] cursor-pointer"
                      >
                        {copiedId === strat.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied Spec</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Schema Recipe</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <div className="p-2.5 rounded bg-[#180819] border border-[#34112e]">
                        <span className="text-[10px] font-mono text-purple-300 font-bold block mb-0.5">
                          Dataverse Schema Patch:
                        </span>
                        <span className="text-gray-300 font-mono text-[10px]">
                          {strat.powerPlatformArtifacts.dataverse}
                        </span>
                      </div>

                      <div className="p-2.5 rounded bg-[#180819] border border-[#34112e]">
                        <span className="text-[10px] font-mono text-amber-300 font-bold block mb-0.5">
                          Power Automate Workflow:
                        </span>
                        <span className="text-gray-300 font-mono text-[10px]">
                          {strat.powerPlatformArtifacts.flow}
                        </span>
                      </div>

                      <div className="p-2.5 rounded bg-[#180819] border border-[#34112e]">
                        <span className="text-[10px] font-mono text-sky-300 font-bold block mb-0.5">
                          Copilot Studio / AI Builder:
                        </span>
                        <span className="text-gray-300 font-mono text-[10px]">
                          {strat.powerPlatformArtifacts.copilotOrAI}
                        </span>
                      </div>

                      <div className="p-2.5 rounded bg-[#180819] border border-[#34112e]">
                        <span className="text-[10px] font-mono text-emerald-300 font-bold block mb-0.5">
                          Security Role & IAM Profile:
                        </span>
                        <span className="text-gray-300 font-mono text-[10px]">
                          {strat.powerPlatformArtifacts.securityRole}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Interactive Custom AI Risk Mitigation Generator */}
      <div className="bg-gradient-to-r from-[#200c21] via-[#2a0e28] to-[#170818] border border-[#521c40] rounded-xl p-4.5 space-y-3.5 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <h4 className="font-bold text-white text-xs tracking-wide">
              Bespoke AI Risk Mitigation Generator (Gemini-Powered)
            </h4>
          </div>
          <span className="text-[10px] font-mono text-rose-300 bg-[#34102c] px-2 py-0.5 rounded border border-[#541c46]">
            Agent 02 • Legal Ops
          </span>
        </div>

        <p className="text-xs text-[#d69fb2]">
          Request a specialized architectural mitigation blueprint for any specific jurisdiction, patent family, or high-risk portfolio.
        </p>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={customGenPrompt}
            onChange={(e) => setCustomGenPrompt(e.target.value)}
            placeholder="e.g. Design a Power Platform DLP lockdown for cross-border biotech patent disclosures..."
            className="flex-1 bg-[#140615] border border-[#3d1430] rounded-lg px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000]"
          />
          <button
            onClick={handleGenerateCustomMitigation}
            disabled={isGeneratingCustom || !customGenPrompt.trim()}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50 cursor-pointer shrink-0"
          >
            {isGeneratingCustom ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                <span>Architecting Mitigation...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Generate AI Strategy</span>
              </>
            )}
          </button>
        </div>

        {/* Custom Generated Blueprint Output */}
        {customGenResult && (
          <div className="mt-3 bg-[#110512] p-4 rounded-xl border border-[#441838] space-y-2 animate-fade-in">
            <div className="flex items-center justify-between border-b border-[#2d0e26] pb-2">
              <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-amber-300" />
                Tailored AI Mitigation Specification
              </span>
              <button
                onClick={() => handleCopySpec(customGenResult, "custom_spec")}
                className="flex items-center gap-1 text-[10px] text-gray-300 hover:text-white px-2 py-0.5 rounded bg-[#240e25] border border-[#441838] cursor-pointer"
              >
                {copiedId === "custom_spec" ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span>Copied Blueprint</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy Blueprint</span>
                  </>
                )}
              </button>
            </div>
            <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed max-h-72 overflow-y-auto custom-scrollbar bg-[#0d040e] p-3 rounded-lg border border-[#270b23]">
              {customGenResult}
            </div>
          </div>
        )}
      </div>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#8B0000] text-white px-4 py-2.5 rounded-xl shadow-2xl border border-[#ff4d6d] flex items-center gap-2 text-xs font-semibold animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
