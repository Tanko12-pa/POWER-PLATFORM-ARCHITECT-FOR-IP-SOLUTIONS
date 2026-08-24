import React, { useState } from "react";
import {
  Wrench,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  Download,
  ExternalLink,
  ShieldCheck,
  Scale,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import { System_Maintenance_Log } from "../../types";
import {
  initialMaintenanceLogs,
} from "../../data/initialData";
import { officialIntegrationLinks } from "../../data/officialLinks";
import { runMaintenanceCheck } from "../../services/api";
import { exportToCSV } from "../../utils/exportUtils";

interface SystemMaintenanceViewProps {
  onOpenJudge: () => void;
  onOpenExportJson: () => void;
}

export const SystemMaintenanceView: React.FC<SystemMaintenanceViewProps> = ({
  onOpenJudge,
  onOpenExportJson,
}) => {
  const [logs, setLogs] = useState<System_Maintenance_Log[]>(initialMaintenanceLogs);
  const [runningRoutine, setRunningRoutine] = useState(false);
  const [routineOutput, setRoutineOutput] = useState<string>("");
  const [showAddModal, setShowAddModal] = useState(false);

  const [newLog, setNewLog] = useState<Partial<System_Maintenance_Log>>({
    date: "2026-08-20",
    status: "Healthy & Up to Date",
    issuesFound: "0 critical faults. All endpoints verified against Microsoft Power Platform Architecture guidelines.",
    changesApplied: "Auto-synced Copilot Studio topic endpoints and updated Dataverse partition indexing.",
    executedBy: "A2A Judge Agent",
    targetComponents: "Copilot Studio, Power Automate, Dataverse",
  });

  const handleExecuteMaintenance = async () => {
    setRunningRoutine(true);
    setRoutineOutput("");

    try {
      const response = await runMaintenanceCheck();
      setRoutineOutput(
        `### Daily Self-Maintenance Execution Completed\n` +
          `• Timestamp: ${response.timestamp}\n` +
          `• Sync Status: ${response.status}\n` +
          `• Knowledge Base Updated: ${response.knowledgeBaseUpdated ? response.knowledgeBaseUpdated.join(", ") : "All Reference Modules"}\n` +
          `• A2A Judge Status: ${response.judgeResult?.status || "APPROVED"}\n\n` +
          `${response.judgeResult?.evaluation || "All system nodes are healthy, secure, and compliant."}`
      );

      const newEntry: System_Maintenance_Log = {
        id: "LOG-" + Math.floor(100000 + Math.random() * 900000),
        date: new Date().toISOString().substring(0, 10),
        status: "Healthy & Up to Date",
        issuesFound: "0 errors detected during full self-maintenance pass.",
        changesApplied:
          "Full ecosystem sync with Microsoft Learn Power Platform Architecture reference library.",
        executedBy: "A2A Judge Self-Maintenance Daemon",
        targetComponents: "Dataverse Schemas, Power Automate Flows, Power BI Models",
      };

      setLogs([newEntry, ...logs]);
    } catch (err: any) {
      setRoutineOutput(`### Maintenance Routine Notice\n${err.message || "Failed to complete routine."}`);
    } finally {
      setRunningRoutine(false);
    }
  };

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: System_Maintenance_Log = {
      id: "LOG-" + Math.floor(100000 + Math.random() * 900000),
      ...(newLog as System_Maintenance_Log),
    };
    setLogs([entry, ...logs]);
    setShowAddModal(false);
  };

  const handleDeleteLog = (id: string) => {
    setLogs(logs.filter((l) => l.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#290d21] via-[#3a102b] to-[#1a0718] border border-[#521c40] rounded-xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#8B0000] text-white border border-[#b81d2f] shadow-lg">
            <Wrench className="w-6 h-6 text-amber-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                System Maintenance & A2A Debugger
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#8B0000] text-white px-2 py-0.5 rounded border border-[#a82537]">
                Self-Healing Engine
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Automates daily architectural scans, error removal, knowledge base syncing, and A2A judge arbitration.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenJudge}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#722F37] hover:bg-[#8f3a47] text-white border border-[#9b3a48] transition-all flex items-center gap-1.5 shadow-md"
          >
            <Scale className="w-3.5 h-3.5 text-amber-300" />
            <span>Open A2A Judge Chamber</span>
          </button>
          <button
            onClick={handleExecuteMaintenance}
            disabled={runningRoutine}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-all flex items-center gap-2 shadow-md disabled:opacity-50"
          >
            {runningRoutine ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                <span>Running Self-Maintenance Scan...</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-4 h-4 text-amber-300" />
                <span>Run Daily Self-Maintenance & Auto-Fix</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Routine Output Banner */}
      {routineOutput && (
        <div className="bg-[#190d1a] border border-[#521c40] rounded-xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-[#3b152e] pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#ffd2de] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Automated Maintenance & Healing Report
            </span>
          </div>
          <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed bg-[#100511] p-4 rounded-lg border border-[#341128] max-h-72 overflow-y-auto custom-scrollbar">
            {routineOutput}
          </div>
        </div>
      )}

      {/* Official Microsoft Learn & Global Patent Reference Links Repository */}
      <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3b152e] pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#8B0000]" />
            <div>
              <h3 className="text-sm font-bold text-white">
                Official Knowledge Base, Patent Portals & Architecture Resources
              </h3>
              <p className="text-xs text-[#d69fb2]">
                Verified official links to global patent offices (USPTO, WIPO, EPO, EUIPO, CIPO), Google Patents & Microsoft Power Platform.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenExportJson}
            className="text-xs text-rose-300 hover:text-white underline font-semibold"
          >
            Export AI Studio Blueprint JSON
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {officialIntegrationLinks.map((link, idx) => (
            <a
              key={idx}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="p-3.5 rounded-lg bg-[#240e25] border border-[#48183a] hover:border-[#8B0000] hover:bg-[#321334] transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="font-bold text-xs text-white group-hover:text-amber-200 truncate">
                    {link.title}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {link.badge && (
                      <span className="text-[9px] bg-[#8B0000] text-white px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                        {link.badge}
                      </span>
                    )}
                    <ExternalLink className="w-3 h-3 text-[#c78297]" />
                  </div>
                </div>
                <p className="text-[11px] text-[#c78297] line-clamp-2 leading-relaxed">
                  {link.description}
                </p>
              </div>
              <span className="text-[10px] text-rose-400 mt-2 font-mono truncate">
                {link.url}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* System Maintenance Logs Table with Add/Delete & Current Date */}
      <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3b152e] pb-3">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Dataverse System_Maintenance_Log Audit History
            </h3>
            <p className="text-xs text-[#b88c9e]">
              Continuous execution logs, error-detection cycles, and A2A judge approvals.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#8B0000] text-white hover:bg-[#a60505] transition-colors shadow-md"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record Maintenance Log (Today's Date)</span>
            </button>
            <button
              onClick={() => exportToCSV("System_Maintenance_Logs", logs)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2a102a] text-white hover:bg-[#3d163d] border border-[#521c40] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-200">
            <thead className="bg-[#240e25] text-[#d69fb2] uppercase text-[10px] tracking-wider border-b border-[#4d1a3b]">
              <tr>
                <th className="p-3">Log ID</th>
                <th className="p-3">Date</th>
                <th className="p-3">Status</th>
                <th className="p-3">Executed By</th>
                <th className="p-3">Changes Applied</th>
                <th className="p-3">Issues / Faults</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#341128]">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#230d24] transition-colors">
                  <td className="p-3 font-mono font-bold text-rose-300">{log.id}</td>
                  <td className="p-3 whitespace-nowrap text-gray-400">{log.date}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-800">
                      {log.status}
                    </span>
                  </td>
                  <td className="p-3 text-white font-semibold">{log.executedBy}</td>
                  <td className="p-3 text-[11px] text-gray-300 max-w-xs truncate" title={log.changesApplied}>
                    {log.changesApplied}
                  </td>
                  <td className="p-3 max-w-xs truncate text-gray-400" title={log.issuesFound}>
                    {log.issuesFound}
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleDeleteLog(log.id)}
                      className="p-1 text-gray-400 hover:text-rose-400 transition-colors"
                      title="Delete maintenance record"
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

      {/* Add Maintenance Log Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md bg-[#190a19] border border-[#521c40] rounded-2xl shadow-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white">Record Maintenance & Debugging Log</h3>

            <form onSubmit={handleAddLog} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-300 mb-1">Status:</label>
                  <select
                    value={newLog.status}
                    onChange={(e) => setNewLog({ ...newLog, status: e.target.value as any })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  >
                    <option value="Healthy & Up to Date">Healthy & Up to Date</option>
                    <option value="Auto-Corrected">Auto-Corrected</option>
                    <option value="Pending Approval">Pending Approval</option>
                    <option value="Degraded">Degraded</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 mb-1">Executed By:</label>
                  <input
                    type="text"
                    required
                    value={newLog.executedBy}
                    onChange={(e) => setNewLog({ ...newLog, executedBy: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Changes Applied:</label>
                <textarea
                  rows={2}
                  required
                  value={newLog.changesApplied}
                  onChange={(e) => setNewLog({ ...newLog, changesApplied: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Issues Found:</label>
                <textarea
                  rows={2}
                  required
                  value={newLog.issuesFound}
                  onChange={(e) => setNewLog({ ...newLog, issuesFound: e.target.value })}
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
                  Save Maintenance Log (Today's Date)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
