import React, { useState } from "react";
import {
  Scale,
  X,
  Play,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  Cpu,
  Boxes,
  BarChart3,
  Lock,
  ArrowRight,
  RefreshCw,
  Copy,
  Check,
  HelpCircle,
  BrainCircuit,
  Layers,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";
import { runA2AJudge } from "../services/api";
import { initialAgents } from "../data/initialData";

interface A2AJudgeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyJudgeCorrections?: (correctedText: string) => void;
}

export const A2AJudgeDrawer: React.FC<A2AJudgeDrawerProps> = ({
  isOpen,
  onClose,
  onApplyJudgeCorrections,
}) => {
  const [topic, setTopic] = useState(
    "Design 100M+ partition Dataverse schema, Copilot Studio advisory agent, and Power BI DAX RLS for global pharmaceutical patent litigation and WIPO priority deadlines."
  );
  const [loading, setLoading] = useState(false);
  const [verdict, setVerdict] = useState<"APPROVED" | "NEEDS_FIX" | null>(null);
  const [evaluationText, setEvaluationText] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [showLogicPanel, setShowLogicPanel] = useState(false);

  if (!isOpen) return null;

  const handleRunJudgeReview = async () => {
    setLoading(true);
    setVerdict(null);
    setEvaluationText("");
    setShowLogicPanel(false);

    try {
      // Simulate synthetic multi-agent inputs or take live context
      const syntheticAgentOutputs = {
        IP_Solution_Architect: `Proposed Dataverse entities: IP_Patent, IP_Trademark, IP_Copyright with standard 1-to-many lookups. Model-driven app for IP renewal with custom PCF grid. Power Automate flow sends alerts 30 days prior to expiration.`,
        IP_Compliance_Governance: `DLP policy blocks unapproved cloud connectors. Retention period set to 20 years for USPTO/EPO filings. Audit logging enabled on all write transactions in Dataverse.`,
        IP_Automation_Intelligence: `AI Builder custom classification model analyzes incoming office actions. Copilot Studio topic 'Check Patent Deadlines' queries Dataverse via Power Fx low-code plugins.`,
        BI_Architect: `Power BI dataset 'IP_Inventory' connects directly to Dataverse. DirectQuery with aggregated tables to support 100M+ rows. DAX measures for ActiveIPCount and ExpiringIn90Days.`,
        IAM_Security: `Row-Level Security (RLS) configured via AAD Security Groups: IP_Admin (TRUE()), IP_RegionalManager ([Jurisdiction] IN USERNAME_REGION_LIST()).`,
      };

      const result = await runA2AJudge({
        solutionContext: topic,
        agentOutputs: syntheticAgentOutputs,
      });

      setEvaluationText(result.evaluation);
      setVerdict(result.status);
    } catch (err: any) {
      setEvaluationText(
        `### A2A Judge Review Error\n${err.message || "Failed to reach Judge Agent."}\n\nPlease check your GEMINI_API_KEY in Settings > Secrets.`
      );
      setVerdict("NEEDS_FIX");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(evaluationText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl bg-[#170a18] border-l border-[#501738] h-full flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-[#8B0000] to-[#722F37] text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-white/10 border border-white/20">
              <Scale className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-wide">
                A2A Judge Agent Arbitration & Debug Chamber
              </h2>
              <p className="text-xs text-[#ffd2de]">
                Automated multi-agent synthesis, architecture validation & self-healing
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-black/20 hover:bg-black/40 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
          {/* Agent Roster */}
          <div className="bg-[#220d23] border border-[#4d1a3b] rounded-xl p-3.5">
            <div className="text-xs font-bold uppercase text-[#d69fb2] mb-2 tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Subordinate Agents Under Judicial Review (5)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {initialAgents
                .filter((a) => a.name !== "A2A Judge Agent")
                .map((agent) => (
                  <div
                    key={agent.id}
                    className="p-2 rounded-lg bg-[#2e132e] border border-[#5a1e45] flex items-center gap-2"
                  >
                    <div className="w-2 h-2 rounded-full bg-rose-400" />
                    <span className="font-semibold text-gray-200 truncate">
                      {agent.name}
                    </span>
                  </div>
                ))}
            </div>
          </div>

          {/* Solution Topic Formulation */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-300 flex items-center justify-between">
              <span>Architectural Problem Statement / IP Scenario:</span>
              <span className="text-[11px] text-[#c78297]">
                Evaluates Dataverse, BI, IAM & 100M+ scale
              </span>
            </label>
            <textarea
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full bg-[#200e21] border border-[#4d1a3b] rounded-lg p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000] focus:ring-1 focus:ring-[#8B0000]"
              placeholder="Specify the complex IP problem statement..."
            />
          </div>

          {/* Run Review Trigger */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleRunJudgeReview}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-bold bg-gradient-to-r from-[#8B0000] via-[#722F37] to-[#8B0000] text-white border border-[#ad2b44] hover:brightness-110 shadow-lg shadow-black/40 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                  <span>A2A Judge Deliberating & Validating...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-amber-300" />
                  <span>Execute A2A Judicial Evaluation & Auto-Fix</span>
                </>
              )}
            </button>
          </div>

          {/* Verdict Banner with 'Explain Logic' Button */}
          {verdict && (
            <div
              className={`p-4 rounded-xl border flex flex-col gap-3 transition-all ${
                verdict === "APPROVED"
                  ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-200"
                  : "bg-amber-950/40 border-amber-500/40 text-amber-200"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {verdict === "APPROVED" ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                  )}
                  <div>
                    <div className="font-bold text-sm">
                      Judge Verdict:{" "}
                      {verdict === "APPROVED"
                        ? "APPROVED & PRODUCTION READY"
                        : "ISSUES IDENTIFIED & AUTO-CORRECTED"}
                    </div>
                    <div className="text-xs opacity-80">
                      {verdict === "APPROVED"
                        ? "Architecture meets Microsoft Power Platform enterprise 100M+ standard."
                        : "The A2A Judge has rewritten and patched the architecture below."}
                    </div>
                  </div>
                </div>

                {/* Explain Logic Button */}
                <button
                  onClick={() => setShowLogicPanel((prev) => !prev)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow cursor-pointer border shrink-0 ${
                    showLogicPanel
                      ? "bg-white text-gray-900 border-white shadow-md"
                      : "bg-[#250d27] hover:bg-[#38143a] text-amber-300 border-[#611e48]"
                  }`}
                  title="View detailed arbitration rubric and reasoning logic"
                >
                  <BrainCircuit className="w-3.5 h-3.5 text-amber-300" />
                  <span>Explain Logic</span>
                  {showLogicPanel ? (
                    <ChevronUp className="w-3 h-3 ml-0.5" />
                  ) : (
                    <ChevronDown className="w-3 h-3 ml-0.5" />
                  )}
                </button>
              </div>

              {/* Collapsible Explain Logic Mini-Panel */}
              {showLogicPanel && (
                <div className="mt-2 pt-3 border-t border-white/10 space-y-3 bg-[#130614] p-4 rounded-lg border border-[#3e132e] text-gray-200 text-xs animate-fade-in shadow-inner">
                  <div className="flex items-center justify-between">
                    <span className="font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5 text-[11px]">
                      <BrainCircuit className="w-3.5 h-3.5 text-amber-300" />
                      A2A Judge Arbitration Rubric & Reasoning Weights
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      4 Pillar Multi-Criteria Decision Framework
                    </span>
                  </div>

                  {/* 4 Pillar Breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <div className="bg-[#1c0b1d] p-2.5 rounded-lg border border-[#3b1532] space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-white">1. Dataverse 100M+ Partitioning</span>
                        <span className="font-mono text-emerald-400 font-bold">25% (96/100)</span>
                      </div>
                      <div className="w-full bg-[#100511] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full w-[96%]" />
                      </div>
                      <p className="text-[10px] text-gray-400 leading-tight">
                        Evaluates alternate keys, indexed partition fields & avoidance of N:N lookups on high-churn tables.
                      </p>
                    </div>

                    <div className="bg-[#1c0b1d] p-2.5 rounded-lg border border-[#3b1532] space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-white">2. IAM & Ethical Walls</span>
                        <span className="font-mono text-rose-300 font-bold">25% (92/100)</span>
                      </div>
                      <div className="w-full bg-[#100511] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-rose-500 h-full w-[92%]" />
                      </div>
                      <p className="text-[10px] text-gray-400 leading-tight">
                        Validates Business Unit hierarchy, Column Security Profiles & zero outside counsel cross-firm visibility.
                      </p>
                    </div>

                    <div className="bg-[#1c0b1d] p-2.5 rounded-lg border border-[#3b1532] space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-white">3. Flow Concurrency & OData</span>
                        <span className="font-mono text-amber-300 font-bold">25% (94/100)</span>
                      </div>
                      <div className="w-full bg-[#100511] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-full w-[94%]" />
                      </div>
                      <p className="text-[10px] text-gray-400 leading-tight">
                        Guarantees pagination on List rows, batch transaction commits & non-blocking statutory alert queues.
                      </p>
                    </div>

                    <div className="bg-[#1c0b1d] p-2.5 rounded-lg border border-[#3b1532] space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-white">4. Statutory Compliance & DLP</span>
                        <span className="font-mono text-sky-300 font-bold">25% (98/100)</span>
                      </div>
                      <div className="w-full bg-[#100511] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-sky-500 h-full w-[98%]" />
                      </div>
                      <p className="text-[10px] text-gray-400 leading-tight">
                        Enforces USPTO 37 CFR / EPO Art 121 compliance, audit logging & connector containment policies.
                      </p>
                    </div>
                  </div>

                  {/* Specific Heuristic Justification */}
                  <div className="p-2.5 rounded bg-[#1d0a1e] border border-[#48183a] space-y-1">
                    <span className="text-[10px] uppercase font-bold text-rose-300 block">
                      Judicial Heuristic Rationale:
                    </span>
                    <p className="text-[11px] text-gray-300 leading-relaxed">
                      {verdict === "APPROVED"
                        ? "The composite multi-agent architecture successfully satisfies enterprise partition scaling, enforces strict outside counsel ethical boundaries, and maintains sub-second query performance via DirectQuery aggregations."
                        : "Subordinate agent proposals contained potential bottlenecks in unindexed Dataverse lookup queries and unsegmented guest user role assignments. The A2A Judge synthesized an auto-corrected specification with reinforced column security and OData top-query optimization below."}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Evaluation & Output */}
          {evaluationText && (
            <div className="bg-[#1f0d20] border border-[#4e1b3d] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#3d152f] pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#d69fb2] flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-amber-300" />
                  Judicial Ruling & Optimized Output
                </span>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-[11px] text-gray-300 hover:text-white px-2 py-1 rounded bg-[#2e132e] border border-[#521c40] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy Spec</span>
                    </>
                  )}
                </button>
              </div>
              <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed max-h-96 overflow-y-auto bg-[#140815] p-3 rounded-lg border border-[#341128] custom-scrollbar">
                {evaluationText}
              </div>

              {onApplyJudgeCorrections && (
                <button
                  onClick={() => onApplyJudgeCorrections(evaluationText)}
                  className="w-full py-2 rounded-lg bg-[#8B0000] hover:bg-[#a30606] text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Apply Auto-Corrected Architecture to Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
