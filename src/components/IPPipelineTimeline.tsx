import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Shield,
  Scale,
  Sparkles,
  Zap,
  ArrowRight,
  Filter,
  Layers,
  ChevronRight,
  Info,
} from "lucide-react";

export interface ProsecutionPhase {
  id: string;
  phaseNumber: number;
  title: string;
  shortCode: string;
  timeframe: string;
  status: "Completed" | "In Flight" | "Statutory Gate" | "Critical Milestone";
  summary: string;
  statutoryDeadlineRule: string;
  powerPlatformArtifacts: {
    component: string;
    type: "Power Apps" | "Power Automate" | "Dataverse" | "Power BI" | "Copilot Studio" | "AI Builder";
    description: string;
  }[];
  keyMilestones: {
    name: string;
    dayOffset: string;
    mandatory: boolean;
    responsibleParty: string;
  }[];
  riskConsiderations: string;
  jurisdictionNotes: string;
}

const prosecutionPhasesData: ProsecutionPhase[] = [
  {
    id: "phase-1",
    phaseNumber: 1,
    title: "Invention Intake & Committee Review",
    shortCode: "IDF-INTAKE",
    timeframe: "Month 0 – 2",
    status: "Completed",
    summary:
      "Digital intake of Invention Disclosure Forms (IDF), automated prior art classification, and Innovation Review Board voting.",
    statutoryDeadlineRule: "12-month grace period clock starts on any public disclosure (USPTO 35 U.S.C. 102(b)).",
    powerPlatformArtifacts: [
      {
        component: "Canvas App: Inventor Portal",
        type: "Power Apps",
        description: "Responsive multi-step submission form with rich text technical abstract & file uploads.",
      },
      {
        component: "FLW_IDF_Triage_AIBuilder",
        type: "AI Builder",
        description: "Extracts technical claims & matches against internal patent portfolio taxonomy.",
      },
      {
        component: "cr_ip_invention_disclosure",
        type: "Dataverse",
        description: "Restricted table protected by Column-Level Security for unfiled IP abstracts.",
      },
    ],
    keyMilestones: [
      { name: "Inventor IDF Submission", dayOffset: "Day 0", mandatory: true, responsibleParty: "Lead Inventor" },
      { name: "Automated Prior Art Similarity Scan", dayOffset: "Day 1", mandatory: false, responsibleParty: "AI Builder Engine" },
      { name: "Patent Committee Evaluation & Vote", dayOffset: "Day 30", mandatory: true, responsibleParty: "IP Review Board" },
      { name: "Outside Counsel Matter Assignment", dayOffset: "Day 45", mandatory: true, responsibleParty: "Legal Operations" },
    ],
    riskConsiderations: "Public disclosure before provisional filing destroys absolute novelty in EPO/JPO/CNIPA jurisdictions.",
    jurisdictionNotes: "US allows 1-year inventor grace period; EPO adheres to absolute novelty standard (EPC Art. 54).",
  },
  {
    id: "phase-2",
    phaseNumber: 2,
    title: "Prior Art Search & Patentability Clearance",
    shortCode: "FTO-SEARCH",
    timeframe: "Month 2 – 4",
    status: "Completed",
    summary:
      "Freedom-to-Operate (FTO) investigation, landscape mapping, patentability evaluation, and competitive citation indexing.",
    statutoryDeadlineRule: "Duty of disclosure to submit all known material prior art via Information Disclosure Statement (IDS).",
    powerPlatformArtifacts: [
      {
        component: "Copilot Studio: Prior Art Assistant",
        type: "Copilot Studio",
        description: "Searches USPTO Patent Center & Google Patents APIs for semantic prior art comparisons.",
      },
      {
        component: "Model-Driven Form: FTO Docket",
        type: "Power Apps",
        description: "Legal team workspace for scoring patentability risk across 5 technical categories.",
      },
      {
        component: "cr_ip_prior_art_citation",
        type: "Dataverse",
        description: "Relational entity storing 100k+ patent citations mapped N:1 to primary matters.",
      },
    ],
    keyMilestones: [
      { name: "FTO Clearance Report Generated", dayOffset: "Day 60", mandatory: true, responsibleParty: "Lead Patent Counsel" },
      { name: "Competitive Landscape Matrix Logged", dayOffset: "Day 75", mandatory: false, responsibleParty: "Technical Specialist" },
      { name: "IDS Reference List Compiled", dayOffset: "Day 90", mandatory: true, responsibleParty: "Paralegal" },
    ],
    riskConsiderations: "Failure to cite material prior art can lead to inequitable conduct findings during litigation.",
    jurisdictionNotes: "USPTO requires mandatory IDS (37 CFR 1.56); EPO does not mandate IDS but requests search reports.",
  },
  {
    id: "phase-3",
    phaseNumber: 3,
    title: "Application Drafting & Priority Filing",
    shortCode: "APP-FILING",
    timeframe: "Month 4 – 6",
    status: "In Flight",
    summary:
      "Claims drafting, specification formulation, formal drawing validation, and priority patent application submission.",
    statutoryDeadlineRule: "Paris Convention 12-month priority window for foreign filings; PCT 12-month priority gate.",
    powerPlatformArtifacts: [
      {
        component: "PCF Control: Claims Hierarchy Tree",
        type: "Power Apps",
        description: "Interactive visual component rendering independent and dependent claim trees in real-time.",
      },
      {
        component: "FLW_Filing_Receipt_Ingestion",
        type: "Power Automate",
        description: "Parses official electronic filing receipts (EFS-Web / myEPO) and stores official application numbers.",
      },
      {
        component: "cr_ip_claim & cr_ip_matter",
        type: "Dataverse",
        description: "Master filing record with partitioned jurisdiction index and auto-numbering PAT-{YYYY}-{00000}.",
      },
    ],
    keyMilestones: [
      { name: "First Claim Set Draft Approved", dayOffset: "Day 110", mandatory: true, responsibleParty: "Outside Counsel" },
      { name: "Inventor Formal Declarations & Assignments", dayOffset: "Day 130", mandatory: true, responsibleParty: "Inventors & Counsel" },
      { name: "Priority Application Filed (USPTO/EPO)", dayOffset: "Day 150", mandatory: true, responsibleParty: "Lead Attorney" },
      { name: "Official Filing Receipt Logged in Dataverse", dayOffset: "Day 152", mandatory: true, responsibleParty: "Power Automate Engine" },
    ],
    riskConsiderations: "Missed 12-month Paris Convention priority window results in permanent forfeiture of foreign rights.",
    jurisdictionNotes: "PCT Chapter I allows 30/31-month national phase entry from original priority date across 157 member states.",
  },
  {
    id: "phase-4",
    phaseNumber: 4,
    title: "Prosecution & Office Action Response",
    shortCode: "PROSECUTION",
    timeframe: "Month 6 – 30",
    status: "Statutory Gate",
    summary:
      "Examiner communication handling, non-final & final Office Action responses, claim amendments, and interview hearings.",
    statutoryDeadlineRule: "USPTO 3-month statutory response window (extendable up to 6 months with statutory extension fees).",
    powerPlatformArtifacts: [
      {
        component: "FLW_IP_Statutory_Deadline_Alert_Engine",
        type: "Power Automate",
        description: "Dispatches 90/60/30/7-day proactive Teams Adaptive Cards & Outlook Actionable Messages.",
      },
      {
        component: "Model-Driven App: Office Action Reviewer",
        type: "Power Apps",
        description: "Interactive legal dashboard linking cited prior art, examiner rejections (102/103), and claim diffs.",
      },
      {
        component: "cr_ip_deadline & cr_ip_prosecution_history",
        type: "Dataverse",
        description: "Indexed due date table with append-only audit trail for all formal filings and extensions.",
      },
    ],
    keyMilestones: [
      { name: "Office Action Ingestion & Categorization", dayOffset: "Day 365", mandatory: true, responsibleParty: "Power Automate AI Parser" },
      { name: "Counsel Strategy Meeting & Claim Amendment", dayOffset: "Day 410", mandatory: true, responsibleParty: "In-House & Outside Counsel" },
      { name: "Examiner Interview (Optional)", dayOffset: "Day 430", mandatory: false, responsibleParty: "Lead Attorney" },
      { name: "Formal Response & Amendment Submission", dayOffset: "Day 450", mandatory: true, responsibleParty: "Outside Counsel" },
    ],
    riskConsiderations: "Missing the 6-month statutory drop-dead date results in automatic abandonment of patent application.",
    jurisdictionNotes: "USPTO charges progressive extension fees for months 4, 5, and 6; EPO offers 2-month further processing under Art. 121.",
  },
  {
    id: "phase-5",
    phaseNumber: 5,
    title: "Notice of Allowance & Issue Fee Grant",
    shortCode: "GRANT-ISSUANCE",
    timeframe: "Month 30 – 36",
    status: "Critical Milestone",
    summary:
      "Formal Notice of Allowance review, issue fee payment, assignment confirmation, and Letters Patent grant issuance.",
    statutoryDeadlineRule: "Non-extendable 3-month statutory window to pay USPTO Issue Fee and Publication Fee.",
    powerPlatformArtifacts: [
      {
        component: "Power Automate: Issue Fee Authorization Flow",
        type: "Power Automate",
        description: "Multi-stage digital approval chain routing to General Counsel and Finance for payment release.",
      },
      {
        component: "cr_ip_patent_grant",
        type: "Dataverse",
        description: "Stores certified patent number, expiration date calculation (20 yrs from filing + PTA), and claims.",
      },
      {
        component: "Power BI: Portfolio Valuation Pipeline",
        type: "Power BI",
        description: "Updates live portfolio asset value, granted patent count, and geographic coverage maps.",
      },
    ],
    keyMilestones: [
      { name: "Notice of Allowance Received", dayOffset: "Day 900", mandatory: true, responsibleParty: "USPTO / Patent Office" },
      { name: "Patent Term Adjustment (PTA) Verification", dayOffset: "Day 920", mandatory: true, responsibleParty: "Legal Ops Specialist" },
      { name: "Issue Fee Authorization & Payment", dayOffset: "Day 960", mandatory: true, responsibleParty: "General Counsel & Finance" },
      { name: "Formal Letters Patent Issuance", dayOffset: "Day 1020", mandatory: true, responsibleParty: "Patent Office" },
    ],
    riskConsiderations: "Failure to pay the issue fee within 3 months leads to unavoidable abandonment under 35 U.S.C. 151.",
    jurisdictionNotes: "PTA (Patent Term Adjustment) adds days to the 20-year term to compensate for USPTO administrative delays.",
  },
  {
    id: "phase-6",
    phaseNumber: 6,
    title: "Annuities, Renewals & Portfolio Monetization",
    shortCode: "ANNUITIES-LIFECYCLE",
    timeframe: "Year 3.5 – 20+",
    status: "In Flight",
    summary:
      "Statutory maintenance fee evaluations (3.5, 7.5, 11.5 yrs US; annual EU), trademark 10-yr renewals, and licensing administration.",
    statutoryDeadlineRule: "USPTO maintenance fee windows: 3.0-3.5 yr, 7.0-7.5 yr, 11.0-11.5 yr (with 6-month surcharge grace).",
    powerPlatformArtifacts: [
      {
        component: "Model-Driven Grid: Annuity Decision Queue",
        type: "Power Apps",
        description: "Editable grid with mass instruct/abandon actions and portfolio commercial value scoring.",
      },
      {
        component: "FLW_Annuity_OutsideCounsel_Sync",
        type: "Power Automate",
        description: "Bi-directional REST API integration with Clarivate/CPA Global & Anaqua docketing services.",
      },
      {
        component: "Power BI: 10-Year Spend & Drop-Curve Forecast",
        type: "Power BI",
        description: "Predictive DAX model calculating projected renewal spend vs strategic asset importance.",
      },
    ],
    keyMilestones: [
      { name: "3.5 Year Maintenance Fee Assessment", dayOffset: "Year 3.5", mandatory: true, responsibleParty: "Business Unit Lead & IP Counsel" },
      { name: "7.5 Year Maintenance Fee Assessment", dayOffset: "Year 7.5", mandatory: true, responsibleParty: "IP Portfolio Director" },
      { name: "11.5 Year Maintenance Fee Assessment", dayOffset: "Year 11.5", mandatory: true, responsibleParty: "Executive Legal Committee" },
      { name: "20-Year Natural Expiration Archival", dayOffset: "Year 20.0", mandatory: false, responsibleParty: "Compliance & Records Team" },
    ],
    riskConsiderations: "Unintentional lapse due to non-payment of maintenance fee requires costly petition to revive (37 CFR 1.137).",
    jurisdictionNotes: "European Patent Office requires annual maintenance fees starting from the 3rd year of filing.",
  },
];

export const IPPipelineTimeline: React.FC = () => {
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>("phase-4");
  const [filterType, setFilterType] = useState<"All" | "Patents" | "Trademarks" | "Dataverse">("All");

  const activePhase =
    prosecutionPhasesData.find((p) => p.id === selectedPhaseId) ||
    prosecutionPhasesData[0];

  const getStatusBadge = (status: ProsecutionPhase["status"]) => {
    switch (status) {
      case "Completed":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/70 text-emerald-300 border border-emerald-700/60">
            <CheckCircle2 className="w-3 h-3" />
            Completed
          </span>
        );
      case "In Flight":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-950/70 text-blue-300 border border-blue-700/60">
            <Clock className="w-3 h-3" />
            Active Stage
          </span>
        );
      case "Statutory Gate":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950/70 text-amber-300 border border-amber-700/60">
            <AlertTriangle className="w-3 h-3" />
            Statutory Gate
          </span>
        );
      case "Critical Milestone":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-950/70 text-rose-300 border border-rose-700/60">
            <Zap className="w-3 h-3" />
            Critical Window
          </span>
        );
    }
  };

  const getArtifactIcon = (type: string) => {
    switch (type) {
      case "Power Apps":
        return <Layers className="w-3.5 h-3.5 text-purple-300" />;
      case "Power Automate":
        return <Zap className="w-3.5 h-3.5 text-blue-300" />;
      case "Dataverse":
        return <Shield className="w-3.5 h-3.5 text-emerald-300" />;
      case "Power BI":
        return <Sparkles className="w-3.5 h-3.5 text-amber-300" />;
      case "Copilot Studio":
        return <Sparkles className="w-3.5 h-3.5 text-rose-300" />;
      default:
        return <FileText className="w-3.5 h-3.5 text-gray-300" />;
    }
  };

  return (
    <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3d152f] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-[#8B0000] text-white">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                IP Prosecution & Project Milestone Lifecycle Timeline
              </h3>
              <p className="text-xs text-[#d69fb2]">
                Interactive mapping of statutory filing gates, Power Platform technical deliverables, and deadline governance.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-[#240e25] p-1 rounded-lg border border-[#4d1a3b] text-xs">
            <Filter className="w-3 h-3 text-[#c78297] ml-1.5" />
            {(["All", "Patents", "Trademarks", "Dataverse"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilterType(f)}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  filterType === f
                    ? "bg-[#8B0000] text-white font-bold"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Horizontal Phase Timeline Track */}
      <div className="overflow-x-auto pb-2 custom-scrollbar">
        <div className="flex items-center min-w-[760px] gap-2 relative">
          {/* Connector Line */}
          <div className="absolute top-5 left-6 right-6 h-0.5 bg-gradient-to-r from-emerald-600 via-amber-600 to-rose-600 z-0 opacity-40" />

          {prosecutionPhasesData.map((phase) => {
            const isSelected = phase.id === selectedPhaseId;
            return (
              <button
                key={phase.id}
                onClick={() => setSelectedPhaseId(phase.id)}
                className={`relative z-10 flex-1 p-3 rounded-xl border text-left transition-all group cursor-pointer ${
                  isSelected
                    ? "bg-gradient-to-b from-[#3a102a] to-[#250a1c] border-[#ff4d6d] shadow-lg shadow-black/60 scale-[1.02]"
                    : "bg-[#1f0d20] hover:bg-[#2c122e] border-[#48183a] text-gray-300 opacity-85 hover:opacity-100"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      isSelected
                        ? "bg-[#8B0000] text-white ring-2 ring-rose-400"
                        : "bg-[#2f1330] text-gray-300 group-hover:bg-[#4a1c4c]"
                    }`}
                  >
                    {phase.phaseNumber}
                  </div>
                  <span className="text-[10px] font-mono text-rose-300 font-semibold">
                    {phase.timeframe}
                  </span>
                </div>

                <div className="font-bold text-xs text-white truncate group-hover:text-rose-200">
                  {phase.title}
                </div>

                <div className="mt-2 flex items-center justify-between text-[10px]">
                  <span className="text-gray-400 font-mono">{phase.shortCode}</span>
                  {getStatusBadge(phase.status)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Phase Detail Stage Canvas */}
      <div className="bg-[#120513] border border-[#3b132e] rounded-xl p-5 space-y-4 shadow-inner">
        {/* Phase Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2d0e24] pb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B0000] to-[#722F37] text-white flex items-center justify-center font-bold text-sm shadow-md">
              {activePhase.phaseNumber}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-white tracking-wide">
                  {activePhase.title}
                </h4>
                {getStatusBadge(activePhase.status)}
              </div>
              <p className="text-xs text-[#c78297] mt-0.5">{activePhase.summary}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-[#200d22] px-3 py-1.5 rounded-lg border border-[#431737]">
            <Clock className="w-3.5 h-3.5 text-amber-300" />
            <span className="text-xs text-gray-300 font-mono">
              Window: <strong className="text-white">{activePhase.timeframe}</strong>
            </span>
          </div>
        </div>

        {/* 2-Column Grid: Power Platform Artifacts & Key Milestones */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Left: Power Platform Technical Deliverables */}
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#8B0000]" />
                Power Platform Architecture Artifacts
              </span>
              <span className="text-[10px] text-gray-400">
                {activePhase.powerPlatformArtifacts.length} Components
              </span>
            </div>

            <div className="space-y-2">
              {activePhase.powerPlatformArtifacts.map((art, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-[#1a0b1b] border border-[#3c1432] space-y-1 hover:border-[#682348] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getArtifactIcon(art.type)}
                      <span className="font-bold text-xs text-white font-mono">{art.component}</span>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#2e132e] text-rose-300 border border-[#521c40]">
                      {art.type}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#ffd2de]/80 leading-relaxed pl-5">
                    {art.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Key Milestones & Statutory Rules */}
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />
                Phase Milestone Gates & Responsibilities
              </span>
              <span className="text-[10px] text-gray-400">
                {activePhase.keyMilestones.length} Checkpoints
              </span>
            </div>

            <div className="space-y-1.5">
              {activePhase.keyMilestones.map((ms, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-[#1a0b1b] border border-[#3c1432] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <div>
                      <span className="font-semibold text-white">{ms.name}</span>
                      <span className="block text-[10px] text-gray-400">
                        Lead: <strong className="text-gray-300">{ms.responsibleParty}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono text-[11px] font-bold text-rose-300 block">
                      {ms.dayOffset}
                    </span>
                    <span
                      className={`text-[9px] uppercase font-bold tracking-wider ${
                        ms.mandatory ? "text-amber-400" : "text-gray-500"
                      }`}
                    >
                      {ms.mandatory ? "Mandatory" : "Optional"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Banner: Statutory Deadline Rule & Risk Notice */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#2d0e24]">
          <div className="p-3 rounded-lg bg-[#220d23] border border-[#4d1a3b] space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5" />
              Statutory Law & Deadline Rule
            </span>
            <p className="text-[11px] text-gray-300 leading-relaxed">
              {activePhase.statutoryDeadlineRule}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-[#270b1e] border border-[#5a1b3c] space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              Governance & Risk Warning
            </span>
            <p className="text-[11px] text-[#ffd2de] leading-relaxed">
              {activePhase.riskConsiderations}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
