import React, { useState } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Filter,
  Info,
  ExternalLink,
  Zap,
  Layers,
  Sparkles,
  X,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export type RiskLevel = "Low" | "Moderate" | "High" | "Critical";

export interface HeatmapCell {
  portfolioId: string;
  portfolioName: string;
  categoryKey: string;
  categoryName: string;
  score: number; // 0 - 100
  level: RiskLevel;
  rootCause: string;
  affectedMatters: string[];
  powerPlatformRemediation: string;
  statutoryRule: string;
  remediated?: boolean;
}

export interface PortfolioRow {
  id: string;
  name: string;
  leadCounsel: string;
  activeMattersCount: number;
  overallHealth: string;
}

const portfolios: PortfolioRow[] = [
  {
    id: "port-pharma",
    name: "Pharma & Therapeutics (Biologics)",
    leadCounsel: "Dr. Eleanor Vance, Lead IP Counsel",
    activeMattersCount: 1420,
    overallHealth: "88% Compliant",
  },
  {
    id: "port-auto",
    name: "Autonomous Mobility & Edge AI",
    leadCounsel: "Marcus Sterling, Senior Patent Attorney",
    activeMattersCount: 890,
    overallHealth: "94% Compliant",
  },
  {
    id: "port-semi",
    name: "Semiconductor 3D Packaging",
    leadCounsel: "Elena Rostova, Patent Director",
    activeMattersCount: 2150,
    overallHealth: "79% Compliant",
  },
  {
    id: "port-cloud",
    name: "Enterprise Cloud & Distributed DB",
    leadCounsel: "James Callahan, Legal VP",
    activeMattersCount: 3410,
    overallHealth: "98% Compliant",
  },
  {
    id: "port-biotech",
    name: "Biotech & CRISPR Gene Editing",
    leadCounsel: "Sarah Chen, Chief IP Officer",
    activeMattersCount: 640,
    overallHealth: "74% Compliant",
  },
  {
    id: "port-consumer",
    name: "Consumer Hardware & Acoustics",
    leadCounsel: "David Kim, IP Counsel",
    activeMattersCount: 1180,
    overallHealth: "91% Compliant",
  },
];

const riskCategories = [
  {
    key: "statutory_deadlines",
    label: "Statutory Deadlines",
    description: "90/60/30-day renewal & Office Action statutory drop-dead tracking",
  },
  {
    key: "ethical_walls",
    label: "Ethical Walls & IAM",
    description: "Outside counsel matter isolation & unfiled invention disclosure protection",
  },
  {
    key: "dlp_exfiltration",
    label: "DLP & Data Exfiltration",
    description: "Unapproved cloud connectors, export governance & public API locks",
  },
  {
    key: "fto_clearance",
    label: "FTO & Prior Art Gaps",
    description: "Freedom-to-Operate clearance, patentability scores & competitor citations",
  },
  {
    key: "export_control",
    label: "Export Control & Licenses",
    description: "Foreign filing licenses (USPTO 35 U.S.C. 184) & ITAR/EAR compliance",
  },
];

const initialCellMatrix: Record<string, HeatmapCell> = {
  "port-pharma_statutory_deadlines": {
    portfolioId: "port-pharma",
    portfolioName: "Pharma & Therapeutics (Biologics)",
    categoryKey: "statutory_deadlines",
    categoryName: "Statutory Deadlines",
    score: 84,
    level: "Critical",
    rootCause:
      "4 pending EPO Article 94(3) communication deadlines within 21 days; outside counsel response not yet validated in Dataverse queue.",
    affectedMatters: ["PAT-2024-00129", "PAT-2025-00892", "PAT-2023-01982"],
    powerPlatformRemediation:
      "Dispatch urgent Power Automate escalation flow with high-priority Teams Adaptive Card to outside counsel lead partner.",
    statutoryRule: "EPC Rule 132 & Article 94(3) - 4-month statutory response window.",
  },
  "port-pharma_ethical_walls": {
    portfolioId: "port-pharma",
    portfolioName: "Pharma & Therapeutics (Biologics)",
    categoryKey: "ethical_walls",
    categoryName: "Ethical Walls & IAM",
    score: 18,
    level: "Low",
    rootCause: "Access Teams correctly mapped via Entra ID security groups with 0 cross-firm leakage.",
    affectedMatters: [],
    powerPlatformRemediation: "Zero-trust model fully active. No remediation needed.",
    statutoryRule: "ABA Model Rule 1.7 Conflict of Interest.",
  },
  "port-pharma_dlp_exfiltration": {
    portfolioId: "port-pharma",
    portfolioName: "Pharma & Therapeutics (Biologics)",
    categoryKey: "dlp_exfiltration",
    categoryName: "DLP & Data Exfiltration",
    score: 22,
    level: "Low",
    rootCause: "Dataverse DLP policies block all non-business data connectors for chemistry structure files.",
    affectedMatters: [],
    powerPlatformRemediation: "DLP rules active across default and production environments.",
    statutoryRule: "ISO-27001 Cryptographic Safeguards.",
  },
  "port-pharma_fto_clearance": {
    portfolioId: "port-pharma",
    portfolioName: "Pharma & Therapeutics (Biologics)",
    categoryKey: "fto_clearance",
    categoryName: "FTO & Prior Art Gaps",
    score: 68,
    level: "High",
    rootCause: "2 competitor antibody patents published in WIPO gazette requiring immediate claim chart comparison.",
    affectedMatters: ["PAT-2025-00441", "PAT-2026-00103"],
    powerPlatformRemediation:
      "Trigger AI Builder prior art comparison prompt in Copilot Studio to assess claim 1 scope overlap.",
    statutoryRule: "35 U.S.C. 102 / 103 Novelty and Non-Obviousness standard.",
  },
  "port-pharma_export_control": {
    portfolioId: "port-pharma",
    portfolioName: "Pharma & Therapeutics (Biologics)",
    categoryKey: "export_control",
    categoryName: "Export Control & Licenses",
    score: 35,
    level: "Moderate",
    rootCause: "Foreign filing license required for PCT application originating in Contoso Cambridge UK lab.",
    affectedMatters: ["PAT-2026-00311"],
    powerPlatformRemediation: "Initiate UK IPO section 22 security clearance checklist in Model-Driven App.",
    statutoryRule: "UK Patents Act 1977 Section 23 & USPTO 35 U.S.C. 184.",
  },

  // Semiconductor
  "port-semi_statutory_deadlines": {
    portfolioId: "port-semi",
    portfolioName: "Semiconductor 3D Packaging",
    categoryKey: "statutory_deadlines",
    categoryName: "Statutory Deadlines",
    score: 72,
    level: "High",
    rootCause: "USPTO 3-month final Office Action deadline on hybrid wafer bonding technology due in 28 days.",
    affectedMatters: ["PAT-2024-03110", "PAT-2025-01048"],
    powerPlatformRemediation: "Schedule Examiner interview and authorize extension fee via Power Automate approval.",
    statutoryRule: "37 CFR 1.136(a) Statutory Extension Rules.",
  },
  "port-semi_ethical_walls": {
    portfolioId: "port-semi",
    portfolioName: "Semiconductor 3D Packaging",
    categoryKey: "ethical_walls",
    categoryName: "Ethical Walls & IAM",
    score: 82,
    level: "Critical",
    rootCause: "Foundry joint-development partner contractor had broad read access to unfiled packaging disclosures.",
    affectedMatters: ["IDF-2026-0012", "IDF-2026-0019"],
    powerPlatformRemediation:
      "Apply Column Security Profile and revoke foundry guest roles from unfiled invention Business Unit.",
    statutoryRule: "Defend Trade Secrets Act (DTSA) 18 U.S.C. § 1836.",
  },
  "port-semi_dlp_exfiltration": {
    portfolioId: "port-semi",
    portfolioName: "Semiconductor 3D Packaging",
    categoryKey: "dlp_exfiltration",
    categoryName: "DLP & Data Exfiltration",
    score: 45,
    level: "Moderate",
    rootCause: "GDSII layout files shared via standard email instead of encrypted SharePoint legal hub.",
    affectedMatters: ["DOC-2026-8910"],
    powerPlatformRemediation: "Enforce automated DLP rule routing CAD attachments through secure Dataverse storage.",
    statutoryRule: "NIST SP 800-171 Controlled Unclassified Information.",
  },
  "port-semi_fto_clearance": {
    portfolioId: "port-semi",
    portfolioName: "Semiconductor 3D Packaging",
    categoryKey: "fto_clearance",
    categoryName: "FTO & Prior Art Gaps",
    score: 55,
    level: "Moderate",
    rootCause: "TSV via density patent search report pending review with technical specialists.",
    affectedMatters: ["PAT-2025-02941"],
    powerPlatformRemediation: "Log FTO status in Power Apps and notify patent committee.",
    statutoryRule: "Patentability clearance standards.",
  },
  "port-semi_export_control": {
    portfolioId: "port-semi",
    portfolioName: "Semiconductor 3D Packaging",
    categoryKey: "export_control",
    categoryName: "Export Control & Licenses",
    score: 92,
    level: "Critical",
    rootCause: "Advanced packaging nodes (<2nm) require BIS Commerce Control List (ECCN 3E001) export license.",
    affectedMatters: ["PAT-2026-00008", "PAT-2026-00009"],
    powerPlatformRemediation:
      "Quarantine foreign filing actions until Export Compliance Officer signs off via Dataverse approval.",
    statutoryRule: "US Export Administration Regulations (EAR) 15 CFR Part 774.",
  },

  // Autonomous
  "port-auto_statutory_deadlines": {
    portfolioId: "port-auto",
    portfolioName: "Autonomous Mobility & Edge AI",
    categoryKey: "statutory_deadlines",
    categoryName: "Statutory Deadlines",
    score: 25,
    level: "Low",
    rootCause: "All USPTO and JPO renewal deadlines cleared for next 180 days.",
    affectedMatters: [],
    powerPlatformRemediation: "Standard recurrence flow active.",
    statutoryRule: "37 CFR 1.362.",
  },
  "port-auto_ethical_walls": {
    portfolioId: "port-auto",
    portfolioName: "Autonomous Mobility & Edge AI",
    categoryKey: "ethical_walls",
    categoryName: "Ethical Walls & IAM",
    score: 30,
    level: "Moderate",
    rootCause: "Sensor fusion algorithms shared across 2 law firms requiring access team synchronization.",
    affectedMatters: ["PAT-2025-00331"],
    powerPlatformRemediation: "Refresh Access Team template assignments via Power Automate.",
    statutoryRule: "State Bar Ethical Wall Standards.",
  },
  "port-auto_dlp_exfiltration": {
    portfolioId: "port-auto",
    portfolioName: "Autonomous Mobility & Edge AI",
    categoryKey: "dlp_exfiltration",
    categoryName: "DLP & Data Exfiltration",
    score: 15,
    level: "Low",
    rootCause: "No policy violations logged in past 90 days.",
    affectedMatters: [],
    powerPlatformRemediation: "System healthy.",
    statutoryRule: "Dataverse DLP policies active.",
  },
  "port-auto_fto_clearance": {
    portfolioId: "port-auto",
    portfolioName: "Autonomous Mobility & Edge AI",
    categoryKey: "fto_clearance",
    categoryName: "FTO & Prior Art Gaps",
    score: 38,
    level: "Moderate",
    rootCause: "LiDAR object classification patent family requires annual competitive watch review.",
    affectedMatters: ["PAT-2024-01992"],
    powerPlatformRemediation: "Schedule quarterly citation digest flow.",
    statutoryRule: "35 U.S.C. 103.",
  },
  "port-auto_export_control": {
    portfolioId: "port-auto",
    portfolioName: "Autonomous Mobility & Edge AI",
    categoryKey: "export_control",
    categoryName: "Export Control & Licenses",
    score: 20,
    level: "Low",
    rootCause: "All foreign filing licenses granted by USPTO Office of Petitions.",
    affectedMatters: [],
    powerPlatformRemediation: "Clearance active.",
    statutoryRule: "35 U.S.C. 184.",
  },

  // Enterprise Cloud
  "port-cloud_statutory_deadlines": {
    portfolioId: "port-cloud",
    portfolioName: "Enterprise Cloud & Distributed DB",
    categoryKey: "statutory_deadlines",
    categoryName: "Statutory Deadlines",
    score: 12,
    level: "Low",
    rootCause: "Full automated synchronization with Anaqua docketing API.",
    affectedMatters: [],
    powerPlatformRemediation: "Zero manual intervention needed.",
    statutoryRule: "Global maintenance standards.",
  },
  "port-cloud_ethical_walls": {
    portfolioId: "port-cloud",
    portfolioName: "Enterprise Cloud & Distributed DB",
    categoryKey: "ethical_walls",
    categoryName: "Ethical Walls & IAM",
    score: 10,
    level: "Low",
    rootCause: "In-house team handles 100% of filing without multi-firm conflict exposure.",
    affectedMatters: [],
    powerPlatformRemediation: "RBAC verified.",
    statutoryRule: "Enterprise IAM Governance.",
  },
  "port-cloud_dlp_exfiltration": {
    portfolioId: "port-cloud",
    portfolioName: "Enterprise Cloud & Distributed DB",
    categoryKey: "dlp_exfiltration",
    categoryName: "DLP & Data Exfiltration",
    score: 8,
    level: "Low",
    rootCause: "Zero unapproved connector attempts in Microsoft Power Platform Admin Center.",
    affectedMatters: [],
    powerPlatformRemediation: "Continuous DLP shield.",
    statutoryRule: "SOC2 Type II & FedRAMP High.",
  },
  "port-cloud_fto_clearance": {
    portfolioId: "port-cloud",
    portfolioName: "Enterprise Cloud & Distributed DB",
    categoryKey: "fto_clearance",
    categoryName: "FTO & Prior Art Gaps",
    score: 15,
    level: "Low",
    rootCause: "Prior art cleared across distributed consensus and vector search domains.",
    affectedMatters: [],
    powerPlatformRemediation: "Up to date.",
    statutoryRule: "Patentability Clearance.",
  },
  "port-cloud_export_control": {
    portfolioId: "port-cloud",
    portfolioName: "Enterprise Cloud & Distributed DB",
    categoryKey: "export_control",
    categoryName: "Export Control & Licenses",
    score: 14,
    level: "Low",
    rootCause: "Cryptographic source code self-certified under EAR 740.13(e).",
    affectedMatters: [],
    powerPlatformRemediation: "Self-classification logged in Dataverse.",
    statutoryRule: "EAR License Exception TSU.",
  },

  // Biotech
  "port-biotech_statutory_deadlines": {
    portfolioId: "port-biotech",
    portfolioName: "Biotech & CRISPR Gene Editing",
    categoryKey: "statutory_deadlines",
    categoryName: "Statutory Deadlines",
    score: 89,
    level: "Critical",
    rootCause:
      "PCT Chapter II Demand deadline expiring in 14 days for 6 co-developed gene therapy vectors.",
    affectedMatters: ["PAT-2024-00918", "PAT-2024-00919", "PAT-2024-00920"],
    powerPlatformRemediation:
      "Trigger emergency Power Automate priority workflow to outside IP partner and release international fee authorization.",
    statutoryRule: "PCT Rule 54bis.1 - 22 months from priority date.",
  },
  "port-biotech_ethical_walls": {
    portfolioId: "port-biotech",
    portfolioName: "Biotech & CRISPR Gene Editing",
    categoryKey: "ethical_walls",
    categoryName: "Ethical Walls & IAM",
    score: 65,
    level: "High",
    rootCause: "University licensing partner has unsegregated access to proprietary vector modification claims.",
    affectedMatters: ["DOC-CRISPR-0081"],
    powerPlatformRemediation: "Implement Dynamic Row-Level Security restricting academic license view.",
    statutoryRule: "Bayh-Dole Act 35 U.S.C. § 200 & University Tech Transfer Policy.",
  },
  "port-biotech_dlp_exfiltration": {
    portfolioId: "port-biotech",
    portfolioName: "Biotech & CRISPR Gene Editing",
    categoryKey: "dlp_exfiltration",
    categoryName: "DLP & Data Exfiltration",
    score: 30,
    level: "Moderate",
    rootCause: "Sequence listing files (WIPO ST.26 XML) require dedicated validation connector.",
    affectedMatters: ["SEQ-2026-0012"],
    powerPlatformRemediation: "Enforce custom ST.26 verification connector in Power Platform.",
    statutoryRule: "WIPO Standard ST.26 Sequence Rules.",
  },
  "port-biotech_fto_clearance": {
    portfolioId: "port-biotech",
    portfolioName: "Biotech & CRISPR Gene Editing",
    categoryKey: "fto_clearance",
    categoryName: "FTO & Prior Art Gaps",
    score: 95,
    level: "Critical",
    rootCause:
      "Broad foundational CRISPR-Cas12 patent interference proceedings initiated at USPTO PTAB.",
    affectedMatters: ["PAT-2023-00041", "PAT-2023-00042"],
    powerPlatformRemediation:
      "Assemble litigation defense docket in Model-Driven App and sync evidence timeline to Dataverse.",
    statutoryRule: "35 U.S.C. 135 Patent Interference & PTAB IPR Rules.",
  },
  "port-biotech_export_control": {
    portfolioId: "port-biotech",
    portfolioName: "Biotech & CRISPR Gene Editing",
    categoryKey: "export_control",
    categoryName: "Export Control & Licenses",
    score: 50,
    level: "Moderate",
    rootCause: "Dual-use biological pathogen screening required before international filing.",
    affectedMatters: ["PAT-2026-00441"],
    powerPlatformRemediation: "Execute biological export compliance checklist.",
    statutoryRule: "Australia Group Common Control List & EAR 1C351.",
  },

  // Consumer
  "port-consumer_statutory_deadlines": {
    portfolioId: "port-consumer",
    portfolioName: "Consumer Hardware & Acoustics",
    categoryKey: "statutory_deadlines",
    categoryName: "Statutory Deadlines",
    score: 32,
    level: "Moderate",
    rootCause: "Design patent 6-month priority window approaching for new noise-cancelling earbud casing.",
    affectedMatters: ["DES-2026-0041"],
    powerPlatformRemediation: "Issue Paris Convention filing instructions to Hague Agreement agent.",
    statutoryRule: "Hague Agreement Concerning International Registration of Industrial Designs.",
  },
  "port-consumer_ethical_walls": {
    portfolioId: "port-consumer",
    portfolioName: "Consumer Hardware & Acoustics",
    categoryKey: "ethical_walls",
    categoryName: "Ethical Walls & IAM",
    score: 25,
    level: "Low",
    rootCause: "OEM suppliers restricted to basic drawing views.",
    affectedMatters: [],
    powerPlatformRemediation: "Access controls healthy.",
    statutoryRule: "Supplier NDA Governance.",
  },
  "port-consumer_dlp_exfiltration": {
    portfolioId: "port-consumer",
    portfolioName: "Consumer Hardware & Acoustics",
    categoryKey: "dlp_exfiltration",
    categoryName: "DLP & Data Exfiltration",
    score: 20,
    level: "Low",
    rootCause: "Rendering assets secured in Azure Blob with restricted SAS tokens.",
    affectedMatters: [],
    powerPlatformRemediation: "DLP rules active.",
    statutoryRule: "Contoso Digital Asset Security Policy.",
  },
  "port-consumer_fto_clearance": {
    portfolioId: "port-consumer",
    portfolioName: "Consumer Hardware & Acoustics",
    categoryKey: "fto_clearance",
    categoryName: "FTO & Prior Art Gaps",
    score: 40,
    level: "Moderate",
    rootCause: "Acoustic transducer patent search ongoing across USPTO & CNIPA databases.",
    affectedMatters: ["PAT-2025-09121"],
    powerPlatformRemediation: "Review automated search report in Power BI.",
    statutoryRule: "Patentability standards.",
  },
  "port-consumer_export_control": {
    portfolioId: "port-consumer",
    portfolioName: "Consumer Hardware & Acoustics",
    categoryKey: "export_control",
    categoryName: "Export Control & Licenses",
    score: 18,
    level: "Low",
    rootCause: "Commercial consumer audio exempt from military/cryptographic controls.",
    affectedMatters: [],
    powerPlatformRemediation: "Exempt status confirmed.",
    statutoryRule: "EAR99 General Classification.",
  },
};

export const IPRiskHeatmap: React.FC = () => {
  const [matrix, setMatrix] = useState<Record<string, HeatmapCell>>(initialCellMatrix);
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<"All" | "Critical" | "High" | "Moderate" | "Low">("All");
  const [isRemediating, setIsRemediating] = useState(false);

  const getCellColor = (level: RiskLevel, isSelected: boolean) => {
    switch (level) {
      case "Critical":
        return isSelected
          ? "bg-[#881337] border-[#f43f5e] text-rose-100 ring-2 ring-rose-400"
          : "bg-[#4c0519]/90 hover:bg-[#881337] border-[#be123c]/60 text-rose-200";
      case "High":
        return isSelected
          ? "bg-[#9a3412] border-[#fb923c] text-orange-100 ring-2 ring-orange-400"
          : "bg-[#431407]/90 hover:bg-[#9a3412] border-[#c2410c]/60 text-orange-200";
      case "Moderate":
        return isSelected
          ? "bg-[#78350f] border-[#facc15] text-amber-100 ring-2 ring-amber-400"
          : "bg-[#2e1804]/90 hover:bg-[#78350f] border-[#a16207]/60 text-amber-200";
      case "Low":
        return isSelected
          ? "bg-[#064e3b] border-[#34d399] text-emerald-100 ring-2 ring-emerald-400"
          : "bg-[#022c22]/90 hover:bg-[#064e3b] border-[#059669]/60 text-emerald-200";
    }
  };

  const handleRemediate = () => {
    if (!selectedCell) return;
    setIsRemediating(true);

    setTimeout(() => {
      const key = `${selectedCell.portfolioId}_${selectedCell.categoryKey}`;
      const updated: HeatmapCell = {
        ...selectedCell,
        score: Math.max(12, selectedCell.score - 45),
        level: selectedCell.score - 45 <= 29 ? "Low" : "Moderate",
        remediated: true,
        rootCause: "Remediation flow executed. Security walls and deadline escalations enforced via Power Platform.",
      };
      setMatrix((prev) => ({ ...prev, [key]: updated }));
      setSelectedCell(updated);
      setIsRemediating(false);
    }, 800);
  };

  // Aggregate stats
  const allCells: HeatmapCell[] = Object.values(matrix);
  const criticalCount = allCells.filter((c: HeatmapCell) => c.level === "Critical").length;
  const highCount = allCells.filter((c: HeatmapCell) => c.level === "High").length;
  const avgScore =
    allCells.length > 0
      ? Math.round(
          allCells.reduce((acc: number, c: HeatmapCell) => acc + c.score, 0) /
            allCells.length
        )
      : 0;

  return (
    <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#3b152e] pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-[#8B0000] text-white shadow-md">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">
                Multi-Portfolio Compliance & Legal Risk Heatmap
              </h3>
              <p className="text-xs text-[#d69fb2]">
                Real-time risk scoring across global IP portfolios, statutory deadlines, ethical walls, and DLP policy metadata.
              </p>
            </div>
          </div>
        </div>

        {/* Severity Filter Controls */}
        <div className="flex items-center gap-2 bg-[#220d23] p-1.5 rounded-lg border border-[#4d1a3b] text-xs">
          <Filter className="w-3.5 h-3.5 text-[#c78297] ml-1" />
          <span className="text-[11px] text-gray-400 font-semibold mr-1">Filter Risk:</span>
          {(["All", "Critical", "High", "Moderate", "Low"] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
                filterSeverity === sev
                  ? "bg-[#8B0000] text-white shadow"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#220d23] border border-[#4d1a3b] rounded-lg p-3">
          <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
            Critical Exposure Points
          </span>
          <div className="text-xl font-bold text-rose-400 mt-0.5 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            {criticalCount} Cells
          </div>
          <span className="text-[10px] text-rose-300">Requires same-day counsel escalation</span>
        </div>

        <div className="bg-[#220d23] border border-[#4d1a3b] rounded-lg p-3">
          <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
            High Priority Watchlist
          </span>
          <div className="text-xl font-bold text-orange-400 mt-0.5 flex items-center gap-1.5">
            <Zap className="w-4 h-4" />
            {highCount} Cells
          </div>
          <span className="text-[10px] text-orange-300">Statutory 30-day window</span>
        </div>

        <div className="bg-[#220d23] border border-[#4d1a3b] rounded-lg p-3">
          <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
            Average Portfolio Risk Index
          </span>
          <div className="text-xl font-bold text-amber-300 mt-0.5 font-mono">
            {avgScore} / 100
          </div>
          <span className="text-[10px] text-amber-200">Across 6 enterprise verticals</span>
        </div>

        <div className="bg-[#220d23] border border-[#4d1a3b] rounded-lg p-3">
          <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
            Total Active IP Matters
          </span>
          <div className="text-xl font-bold text-white mt-0.5 font-mono">
            9,690
          </div>
          <span className="text-[10px] text-emerald-400">100% Dataverse synced</span>
        </div>
      </div>

      {/* Interactive Matrix Grid */}
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left text-xs border-collapse min-w-[720px]">
          <thead>
            <tr className="border-b border-[#3b152e]">
              <th className="p-3 text-gray-400 uppercase text-[10px] tracking-wider bg-[#1d0a1e] rounded-tl-lg font-bold w-1/4">
                IP Portfolio Vertical
              </th>
              {riskCategories.map((cat) => (
                <th
                  key={cat.key}
                  className="p-3 text-gray-300 uppercase text-[10px] tracking-wider bg-[#1d0a1e] font-bold text-center"
                  title={cat.description}
                >
                  <div className="flex flex-col items-center gap-0.5">
                    <span>{cat.label}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2d0e24]">
            {portfolios.map((port) => (
              <tr key={port.id} className="hover:bg-[#1a0b1b] transition-colors">
                {/* Row Header */}
                <td className="p-3 bg-[#170818]">
                  <div className="font-bold text-white text-xs">{port.name}</div>
                  <div className="text-[10px] text-gray-400">{port.leadCounsel}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[9px] font-mono text-rose-300 bg-[#280d29] px-1.5 py-0.5 rounded border border-[#4a163a]">
                      {port.activeMattersCount.toLocaleString()} Matters
                    </span>
                    <span className="text-[9px] text-emerald-400 font-semibold">
                      {port.overallHealth}
                    </span>
                  </div>
                </td>

                {/* Heatmap Cells */}
                {riskCategories.map((cat) => {
                  const cellKey = `${port.id}_${cat.key}`;
                  const cell = matrix[cellKey] || {
                    portfolioId: port.id,
                    portfolioName: port.name,
                    categoryKey: cat.key,
                    categoryName: cat.label,
                    score: 15,
                    level: "Low",
                    rootCause: "Default safe rating.",
                    affectedMatters: [],
                    powerPlatformRemediation: "N/A",
                    statutoryRule: "N/A",
                  };

                  const isSelected =
                    selectedCell?.portfolioId === port.id &&
                    selectedCell?.categoryKey === cat.key;

                  const isDimmed =
                    filterSeverity !== "All" && cell.level !== filterSeverity;

                  return (
                    <td key={cat.key} className="p-2 text-center align-middle">
                      <button
                        onClick={() => setSelectedCell(cell)}
                        className={`w-full py-3 px-2 rounded-lg border text-center transition-all cursor-pointer font-mono font-bold text-xs flex flex-col items-center justify-center gap-1 ${getCellColor(
                          cell.level,
                          isSelected
                        )} ${isDimmed ? "opacity-25 grayscale" : "opacity-100"}`}
                      >
                        <div className="flex items-center gap-1">
                          <span>{cell.score}</span>
                          <span className="text-[9px] font-sans font-normal opacity-80">/100</span>
                        </div>
                        <span className="text-[9px] uppercase font-sans font-bold tracking-wider">
                          {cell.level}
                        </span>
                        {cell.remediated && (
                          <span className="text-[8px] font-sans bg-emerald-950 text-emerald-300 px-1 rounded border border-emerald-700">
                            Remediated
                          </span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-300 pt-1 border-t border-[#2d0e24]">
        <div className="flex items-center gap-4">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            Risk Legend:
          </span>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#4c0519] border border-[#be123c]" />
            <span className="text-[11px] text-rose-300">Critical (80-100)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#431407] border border-[#c2410c]" />
            <span className="text-[11px] text-orange-300">High (60-79)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#2e1804] border border-[#a16207]" />
            <span className="text-[11px] text-amber-300">Moderate (30-59)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#022c22] border border-[#059669]" />
            <span className="text-[11px] text-emerald-300">Low (0-29)</span>
          </div>
        </div>

        <span className="text-[11px] text-[#c78297]">
          💡 Click any heatmap cell to inspect root causes & trigger automated Power Platform remediation.
        </span>
      </div>

      {/* Interactive Detail Drawer / Inspection Panel for Selected Cell */}
      {selectedCell && (
        <div className="bg-[#120513] border border-[#ff4d6d]/40 rounded-xl p-5 shadow-2xl space-y-4 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3b132e] pb-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`p-2 rounded-lg font-bold text-white text-xs ${
                  selectedCell.level === "Critical"
                    ? "bg-[#881337]"
                    : selectedCell.level === "High"
                    ? "bg-[#9a3412]"
                    : selectedCell.level === "Moderate"
                    ? "bg-[#78350f]"
                    : "bg-[#064e3b]"
                }`}
              >
                {selectedCell.score} / 100
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">
                  {selectedCell.portfolioName} — {selectedCell.categoryName}
                </h4>
                <span className="text-xs text-rose-300 font-semibold">
                  Risk Rating: <strong>{selectedCell.level}</strong>
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedCell(null)}
              className="p-1 rounded-lg text-gray-400 hover:text-white bg-[#220d23] hover:bg-[#341128] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2 bg-[#1a0b1b] p-3 rounded-lg border border-[#3c1432]">
              <span className="text-[11px] font-bold uppercase text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Root Cause & Findings:
              </span>
              <p className="text-gray-300 leading-relaxed">{selectedCell.rootCause}</p>

              {selectedCell.affectedMatters.length > 0 && (
                <div className="pt-2">
                  <span className="text-[10px] text-gray-400 block mb-1">
                    Affected Dataverse Dockets:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCell.affectedMatters.map((mat, i) => (
                      <span
                        key={i}
                        className="font-mono text-[10px] bg-[#2d0e24] text-rose-300 px-2 py-0.5 rounded border border-[#4e1b3d]"
                      >
                        {mat}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2 bg-[#1a0b1b] p-3 rounded-lg border border-[#3c1432] flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase text-emerald-300 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  Recommended Power Platform Remediation:
                </span>
                <p className="text-gray-300 leading-relaxed mt-1">
                  {selectedCell.powerPlatformRemediation}
                </p>
                <span className="text-[10px] text-[#ffd2de] block mt-2">
                  Statutory Reference: <em>{selectedCell.statutoryRule}</em>
                </span>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleRemediate}
                  disabled={isRemediating || selectedCell.remediated}
                  className="w-full py-2 px-3 rounded-lg text-xs font-bold bg-[#8B0000] hover:bg-[#ad0e0e] text-white transition-all flex items-center justify-center gap-2 shadow disabled:opacity-50 cursor-pointer"
                >
                  {isRemediating ? (
                    <span>Executing Power Automate Remediation Flow...</span>
                  ) : selectedCell.remediated ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Remediation Applied & Audit Logged</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Deploy Power Platform Remediation Flow</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
