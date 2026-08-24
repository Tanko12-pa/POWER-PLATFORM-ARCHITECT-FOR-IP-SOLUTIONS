import React, { useState } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  Plus,
  Trash2,
  Sparkles,
  RefreshCw,
  FileCheck,
  CheckCircle2,
  Lock,
  Download,
  Calendar,
} from "lucide-react";
import { generateAgentArchitecture } from "../../services/api";
import { initialAgents } from "../../data/initialData";
import { exportToCSV } from "../../utils/exportUtils";
import { IPRiskHeatmap } from "../IPRiskHeatmap";
import { AIRiskMitigationSection } from "../AIRiskMitigationSection";
import { IPComplianceAlerts } from "../IPComplianceAlerts";
import { Bell } from "lucide-react";

interface AuditEntry {
  id: string;
  timestamp: string;
  eventType: string;
  actor: string;
  targetEntity: string;
  jurisdiction: string;
  dlpStatus: "Passed" | "Flagged" | "Blocked";
  notes: string;
}

export const ComplianceGovernanceView: React.FC = () => {
  const complianceAgent = initialAgents[1];
  const [activeTab, setActiveTab] = useState<"compliance" | "alerts">("alerts");
  const [loading, setLoading] = useState(false);
  const [complianceAnalysis, setComplianceAnalysis] = useState<string>("");
  const [showAddModal, setShowAddModal] = useState(false);

  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([
    {
      id: "AUD-99120",
      timestamp: "2026-08-20 14:32:00",
      eventType: "DLP Policy Enforcement",
      actor: "automated-flow-service@contoso.com",
      targetEntity: "IP_Patent (US-11482910-B2)",
      jurisdiction: "USPTO",
      dlpStatus: "Passed",
      notes: "Encrypted export to SharePoint Online legal repository; unapproved third-party API blocked.",
    },
    {
      id: "AUD-99119",
      timestamp: "2026-08-20 11:15:22",
      eventType: "Row-Level Security Access Check",
      actor: "tariq.mansoor@outside-counsel.com",
      targetEntity: "IP_Document (DOC-EP3984-OA2)",
      jurisdiction: "EPO",
      dlpStatus: "Passed",
      notes: "Restricted document shielded; public claim specification served under NDA group.",
    },
    {
      id: "AUD-99118",
      timestamp: "2026-08-19 18:40:10",
      eventType: "Unapproved Connector Attempt",
      actor: "guest-analyst@contractor.com",
      targetEntity: "IP_Trademark",
      jurisdiction: "EUIPO",
      dlpStatus: "Blocked",
      notes: "Attempted export via unauthorized public webhook. Quarantined by Dataverse DLP.",
    },
  ]);

  const [newLog, setNewLog] = useState({
    eventType: "Statutory Deadline Compliance Check",
    actor: "compliance-officer@contoso.com",
    targetEntity: "IP_Patent",
    jurisdiction: "USPTO",
    dlpStatus: "Passed" as "Passed" | "Flagged" | "Blocked",
    notes: "Verified 20-year patent term and maintenance fee payment schedule.",
  });

  const handleRunComplianceEvaluation = async () => {
    setLoading(true);
    setComplianceAnalysis("");

    try {
      const result = await generateAgentArchitecture({
        prompt:
          "Perform a comprehensive IP Compliance & Governance audit scorecard for our Microsoft Power Platform deployment. Evaluate: USPTO 37 CFR filing rules, EPO statutory deadline compliance, Dataverse DLP policies, ISO-27001 zero-trust encryption, and Entra ID role-based access control.",
        systemInstruction: complianceAgent.systemPrompt,
        agentType: "compliance_governance",
        useHighThinking: true,
      });
      setComplianceAnalysis(result.text);
    } catch (err: any) {
      setComplianceAnalysis(
        `### Compliance Evaluation Notice\n${err.message || "Failed to run audit."}\n\nPlease check your GEMINI_API_KEY.`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddAuditLog = (e: React.FormEvent) => {
    e.preventDefault();
    const todayStr = new Date().toISOString().replace("T", " ").substring(0, 19);
    const newEntry: AuditEntry = {
      id: "AUD-" + Math.floor(10000 + Math.random() * 90000),
      timestamp: todayStr,
      ...newLog,
    };
    setAuditLogs([newEntry, ...auditLogs]);
    setShowAddModal(false);
  };

  const handleDeleteLog = (id: string) => {
    setAuditLogs(auditLogs.filter((log) => log.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#280c20] via-[#3a102c] to-[#1a0718] border border-[#521c40] rounded-xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#722F37] text-white border border-[#963c49] shadow-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                IP Compliance & Governance Center
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#722F37]/80 text-white px-2 py-0.5 rounded border border-[#8f3643]">
                Agent 02
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Enforces statutory IP legal standards (USPTO/EPO/WIPO), Data Loss Prevention (DLP), and audit trails.
            </p>
          </div>
        </div>

        <button
          onClick={handleRunComplianceEvaluation}
          disabled={loading}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-all flex items-center gap-2 shadow-md disabled:opacity-50"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
              <span>Auditing Governance & DLP...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Run Automated Compliance Scorecard</span>
            </>
          )}
        </button>
      </div>

      {/* Main Tab Navigation Switcher */}
      <div className="flex border-b border-[#441835] gap-3 pb-1">
        <button
          onClick={() => setActiveTab("alerts")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === "alerts"
              ? "bg-[#290d21] text-white border-[#8B0000] shadow-md"
              : "text-[#c78297] hover:text-white border-transparent hover:bg-[#1a0818]"
          }`}
        >
          <Bell className="w-4 h-4 text-rose-400" />
          <span>Real-Time IP Alerts & Statutory Deadlines</span>
          <span className="text-[10px] bg-rose-900/80 text-rose-200 px-1.5 py-0.5 rounded-full border border-rose-700">
            7 Active
          </span>
        </button>

        <button
          onClick={() => setActiveTab("compliance")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === "compliance"
              ? "bg-[#290d21] text-white border-[#8B0000] shadow-md"
              : "text-[#c78297] hover:text-white border-transparent hover:bg-[#1a0818]"
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Compliance Scorecard, Risk Heatmap & Audit Trail</span>
        </button>
      </div>

      {/* Tab Content Display */}
      {activeTab === "alerts" ? (
        <IPComplianceAlerts />
      ) : (
        <div className="space-y-6">
          {/* Compliance Scorecards Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { title: "USPTO Statutory Deadlines", score: "99.4%", status: "Compliant", color: "emerald" },
              { title: "EPO Article 56 Governance", score: "97.8%", status: "Compliant", color: "emerald" },
              { title: "Power Platform DLP Rules", score: "100%", status: "Zero Leakage", color: "emerald" },
              { title: "ISO-27001 IP Encryption", score: "98.5%", status: "AES-256 Active", color: "emerald" },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-[#1c0c1d] border border-[#48183a] rounded-xl p-4 shadow-lg hover:border-[#8B0000] transition-colors"
              >
                <div className="text-[11px] font-semibold text-[#c78297] uppercase tracking-wider">
                  {item.title}
                </div>
                <div className="text-2xl font-bold text-white mt-1">{item.score}</div>
                <div className="flex items-center gap-1 text-[11px] text-emerald-400 mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{item.status}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Color-Coded Multi-Portfolio Risk Heatmap */}
          <IPRiskHeatmap />

          {/* Actionable AI-Generated Risk Mitigation Strategies based on Heatmap */}
          <AIRiskMitigationSection />

          {/* Analysis Output if triggered */}
          {complianceAnalysis && (
            <div className="bg-[#190d1a] border border-[#521c40] rounded-xl p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-[#3b152e] pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#ffd2de] flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-amber-300" />
                  AI Compliance & Governance Assessment
                </span>
              </div>
              <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed bg-[#100511] p-4 rounded-lg border border-[#341128] max-h-72 overflow-y-auto custom-scrollbar">
                {complianceAnalysis}
              </div>
            </div>
          )}

          {/* Audit Logging Table with Add/Delete & Current Date */}
          <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3b152e] pb-3">
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide">
                  Dataverse IP Audit Logging & Security Event Trail
                </h3>
                <p className="text-xs text-[#b88c9e]">
                  Continuous immutable logging of IP access, exports, and DLP policy trigger events.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#8B0000] text-white hover:bg-[#a60505] transition-colors shadow-md"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Audit Event (Today's Date)</span>
                </button>
                <button
                  onClick={() => exportToCSV("IP_Audit_Logs", auditLogs)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2a102a] text-white hover:bg-[#3d163d] border border-[#521c40] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-200">
                <thead className="bg-[#240e25] text-[#d69fb2] uppercase text-[10px] tracking-wider border-b border-[#4d1a3b]">
                  <tr>
                    <th className="p-3">Event ID</th>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Event Type</th>
                    <th className="p-3">Actor</th>
                    <th className="p-3">Target Entity</th>
                    <th className="p-3">DLP Status</th>
                    <th className="p-3">Notes</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#341128]">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#230d24] transition-colors">
                      <td className="p-3 font-mono font-bold text-rose-300">{log.id}</td>
                      <td className="p-3 whitespace-nowrap text-gray-400">{log.timestamp}</td>
                      <td className="p-3 font-semibold text-white">{log.eventType}</td>
                      <td className="p-3 font-mono text-[11px] text-gray-300">{log.actor}</td>
                      <td className="p-3">{log.targetEntity}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.dlpStatus === "Passed"
                              ? "bg-emerald-950/60 text-emerald-300 border border-emerald-800"
                              : log.dlpStatus === "Blocked"
                              ? "bg-rose-950/60 text-rose-300 border border-rose-800"
                              : "bg-amber-950/60 text-amber-300 border border-amber-800"
                          }`}
                        >
                          {log.dlpStatus}
                        </span>
                      </td>
                      <td className="p-3 max-w-xs truncate text-gray-400" title={log.notes}>
                        {log.notes}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteLog(log.id)}
                          className="p-1 text-gray-400 hover:text-rose-400 transition-colors"
                          title="Delete log record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add Audit Log Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md bg-[#190a19] border border-[#521c40] rounded-2xl shadow-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white">Record New IP Audit Log Event</h3>
            <form onSubmit={handleAddAuditLog} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-300 mb-1">Event Type:</label>
                <input
                  type="text"
                  required
                  value={newLog.eventType}
                  onChange={(e) => setNewLog({ ...newLog, eventType: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">Actor (Email / Service Account):</label>
                <input
                  type="text"
                  required
                  value={newLog.actor}
                  onChange={(e) => setNewLog({ ...newLog, actor: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-300 mb-1">Target Entity:</label>
                  <input
                    type="text"
                    required
                    value={newLog.targetEntity}
                    onChange={(e) => setNewLog({ ...newLog, targetEntity: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-1">DLP Status:</label>
                  <select
                    value={newLog.dlpStatus}
                    onChange={(e) => setNewLog({ ...newLog, dlpStatus: e.target.value as any })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  >
                    <option value="Passed">Passed</option>
                    <option value="Flagged">Flagged</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-gray-300 mb-1">Audit Notes & Details:</label>
                <textarea
                  rows={2}
                  value={newLog.notes}
                  onChange={(e) => setNewLog({ ...newLog, notes: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#2e132e] text-gray-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#8B0000] hover:bg-[#a60505] text-white font-semibold shadow-md"
                >
                  Save Log Entry (Current Date)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
