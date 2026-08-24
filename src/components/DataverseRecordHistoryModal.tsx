import React, { useState } from "react";
import {
  History,
  RotateCcw,
  Clock,
  User,
  CheckCircle2,
  FileText,
  AlertCircle,
  X,
  ArrowRight,
  Shield,
  Layers,
  Sparkles,
  Download,
  Calendar,
} from "lucide-react";
import { DataverseRecordVersion, IP_Patent, IP_Trademark, IP_Copyright } from "../types";

interface DataverseRecordHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  recordIdentifier: string;
  recordTitle: string;
  entityType: "patents" | "trademarks" | "copyrights";
  historyList: DataverseRecordVersion[];
  onRevert: (version: DataverseRecordVersion) => void;
}

export const DataverseRecordHistoryModal: React.FC<DataverseRecordHistoryModalProps> = ({
  isOpen,
  onClose,
  recordIdentifier,
  recordTitle,
  entityType,
  historyList,
  onRevert,
}) => {
  const [selectedVersionId, setSelectedVersionId] = useState<string>(
    historyList.length > 0 ? historyList[0].versionId : ""
  );
  const [compareVersionId, setCompareVersionId] = useState<string>(
    historyList.length > 1 ? historyList[1].versionId : ""
  );
  const [revertConfirmModal, setRevertConfirmModal] = useState<DataverseRecordVersion | null>(null);

  if (!isOpen) return null;

  const selectedVersion = historyList.find((v) => v.versionId === selectedVersionId) || historyList[0];
  const compareVersion = historyList.find((v) => v.versionId === compareVersionId);

  const handleTriggerRevert = (version: DataverseRecordVersion) => {
    setRevertConfirmModal(version);
  };

  const handleConfirmRevert = () => {
    if (revertConfirmModal) {
      onRevert(revertConfirmModal);
      setRevertConfirmModal(null);
    }
  };

  const getSnapshotFields = (snap: any): { label: string; key: string; value: string }[] => {
    if (!snap) return [];
    if (entityType === "patents") {
      const p = snap as IP_Patent;
      return [
        { label: "Patent Number", key: "patentNumber", value: p.patentNumber || "N/A" },
        { label: "Title", key: "title", value: p.title || "N/A" },
        { label: "Status", key: "status", value: p.status || "N/A" },
        { label: "Jurisdiction", key: "jurisdiction", value: p.jurisdiction || "N/A" },
        { label: "Filing Date", key: "filingDate", value: p.filingDate || "N/A" },
        { label: "Grant Date", key: "grantDate", value: p.grantDate || "Pending" },
        { label: "Renewal Due Date", key: "renewalDueDate", value: p.renewalDueDate || "N/A" },
        { label: "Owner Account", key: "ownerAccount", value: p.ownerAccount || "N/A" },
        { label: "Confidentiality", key: "confidentialityLevel", value: p.confidentialityLevel || "N/A" },
        { label: "Claims Count", key: "claimsCount", value: String(p.claimsCount ?? "N/A") },
      ];
    } else if (entityType === "trademarks") {
      const t = snap as IP_Trademark;
      return [
        { label: "Trademark No", key: "trademarkNumber", value: t.trademarkNumber || "N/A" },
        { label: "Mark Name", key: "markName", value: t.markName || "N/A" },
        { label: "Nice Class", key: "class", value: t.class || "N/A" },
        { label: "Status", key: "status", value: t.status || "N/A" },
        { label: "Jurisdiction", key: "jurisdiction", value: t.jurisdiction || "N/A" },
        { label: "Filing Date", key: "filingDate", value: t.filingDate || "N/A" },
        { label: "Registration Date", key: "registrationDate", value: t.registrationDate || "Pending" },
        { label: "Renewal Due Date", key: "renewalDueDate", value: t.renewalDueDate || "N/A" },
        { label: "Owner Account", key: "ownerAccount", value: t.ownerAccount || "N/A" },
        { label: "Confidentiality", key: "confidentialityLevel", value: t.confidentialityLevel || "N/A" },
      ];
    } else {
      const c = snap as IP_Copyright;
      return [
        { label: "Registration No", key: "registrationNumber", value: c.registrationNumber || "N/A" },
        { label: "Work Title", key: "workTitle", value: c.workTitle || "N/A" },
        { label: "Author", key: "author", value: c.author || "N/A" },
        { label: "Status", key: "status", value: c.status || "N/A" },
        { label: "Jurisdiction", key: "jurisdiction", value: c.jurisdiction || "N/A" },
        { label: "Creation Date", key: "creationDate", value: c.creationDate || "N/A" },
        { label: "Owner Account", key: "ownerAccount", value: c.ownerAccount || "N/A" },
        { label: "IP Type", key: "ipType", value: c.ipType || "N/A" },
      ];
    }
  };

  const selectedFields = getSnapshotFields(selectedVersion?.snapshot);
  const compareFields = compareVersion ? getSnapshotFields(compareVersion.snapshot) : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
      <div className="w-full max-w-5xl max-h-[90vh] bg-gradient-to-b from-[#1d0a1b] via-[#140614] to-[#0c030d] border border-[#521c40] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[#3b152e] bg-[#240e25]/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#8B0000] text-white border border-[#b81d2f] shadow-lg">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  Dataverse Entity Version History & Rollback Ledger
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#722F37] text-white px-2 py-0.5 rounded border border-[#a84250]">
                  {entityType.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-[#d69fb2]">
                Record: <span className="font-mono text-rose-300 font-bold">{recordIdentifier}</span> — {recordTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{historyList.length} Immutable Revisions Logged</span>
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-[#2e132e] text-gray-400 hover:text-white hover:bg-[#4d1a3b] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          {/* Left: Timeline of Versions */}
          <div className="w-full md:w-80 border-r border-[#3b152e] bg-[#170818]/60 p-4 overflow-y-auto custom-scrollbar space-y-3 shrink-0">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#ffd2de] pb-1 border-b border-[#341128]">
              <span>Revision Timeline</span>
              <span className="text-[10px] text-gray-400">Chronological</span>
            </div>

            {historyList.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-400">
                No previous revisions recorded yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {historyList.map((ver, idx) => {
                  const isSelected = ver.versionId === selectedVersionId;
                  const isCompare = ver.versionId === compareVersionId;
                  const isLatest = idx === 0;

                  return (
                    <div
                      key={ver.versionId}
                      onClick={() => setSelectedVersionId(ver.versionId)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer relative ${
                        isSelected
                          ? "bg-[#2c0e27] border-[#8B0000] shadow-lg text-white"
                          : "bg-[#1f0a20] border-[#411636] hover:bg-[#260c27] text-gray-300"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                              isLatest
                                ? "bg-emerald-900 text-emerald-200 border border-emerald-700"
                                : "bg-[#3e1434] text-rose-200 border border-[#5a1e4c]"
                            }`}
                          >
                            v{ver.versionNumber}
                          </span>
                          {isLatest && (
                            <span className="text-[9px] uppercase font-bold text-emerald-400">
                              Active Current
                            </span>
                          )}
                        </div>

                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-rose-400" />
                          {ver.timestamp.split(" ")[0]}
                        </span>
                      </div>

                      <p className="text-xs font-semibold text-white/90 line-clamp-2 mb-1.5">
                        {ver.changeSummary || "Routine attribute synchronization."}
                      </p>

                      <div className="flex items-center justify-between text-[10px] text-[#c78297] pt-1.5 border-t border-[#341128]">
                        <span className="flex items-center gap-1 truncate max-w-[130px]" title={ver.author}>
                          <User className="w-3 h-3 text-rose-300" />
                          {ver.author}
                        </span>

                        {!isLatest && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTriggerRevert(ver);
                            }}
                            className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#8B0000] hover:bg-[#a60505] text-white font-bold text-[10px] transition-all shadow-sm"
                            title="Revert record to this snapshot"
                          >
                            <RotateCcw className="w-2.5 h-2.5" />
                            <span>Revert</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Selected Version Details & Snapshot Inspection */}
          <div className="flex-1 p-5 overflow-y-auto custom-scrollbar space-y-5 bg-[#120413]/70">
            {selectedVersion ? (
              <>
                {/* Version Overview Card */}
                <div className="bg-[#1f0a20] border border-[#48183a] rounded-xl p-4.5 shadow-lg space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3b152e] pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-mono font-extrabold bg-[#8B0000] text-white px-2.5 py-1 rounded-lg border border-[#b81d2f]">
                        Revision v{selectedVersion.versionNumber}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>Committed by {selectedVersion.author}</span>
                          <span className="text-[10px] text-gray-400">({selectedVersion.timestamp})</span>
                        </div>
                        <p className="text-xs text-[#d69fb2]">
                          {selectedVersion.changeSummary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {selectedVersion.versionNumber !== historyList[0]?.versionNumber ? (
                        <button
                          onClick={() => handleTriggerRevert(selectedVersion)}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] shadow-lg transition-all cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Revert Active Record to v{selectedVersion.versionNumber}</span>
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Current Active Snapshot</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Changes highlight if present */}
                  {selectedVersion.changedFields && selectedVersion.changedFields.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                        Modified Attributes in this Revision:
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {selectedVersion.changedFields.map((field, fIdx) => (
                          <div
                            key={fIdx}
                            className="bg-[#140514] border border-[#431737] rounded-lg p-2.5 text-xs flex items-center justify-between"
                          >
                            <span className="font-semibold text-gray-300">{field.fieldName}:</span>
                            <div className="flex items-center gap-2">
                              <span className="line-through text-gray-500 font-mono text-[11px]">
                                {field.oldValue}
                              </span>
                              <ArrowRight className="w-3 h-3 text-rose-400" />
                              <span className="font-bold text-emerald-300 font-mono text-[11px]">
                                {field.newValue}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Snapshot Field-by-Field Table */}
                <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-4.5 shadow-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-[#3b152e] pb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#ffd2de] flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-rose-400" />
                      Complete Dataverse Entity Snapshot Attributes
                    </span>
                    <span className="text-[11px] font-mono text-gray-400">
                      Revision ID: {selectedVersion.versionId}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {selectedFields.map((field, idx) => (
                      <div
                        key={idx}
                        className="bg-[#1f0a20] border border-[#3b152e] rounded-lg p-2.5 flex items-center justify-between hover:border-rose-500/40 transition-colors"
                      >
                        <span className="font-semibold text-[#d69fb2]">{field.label}:</span>
                        <span className="font-mono text-white font-medium text-right max-w-[220px] truncate" title={field.value}>
                          {field.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-gray-400">
                Select a revision from the timeline to inspect its snapshot and audit diffs.
              </div>
            )}
          </div>
        </div>

        {/* Revert Confirmation Dialog */}
        {revertConfirmModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/85 p-4 animate-fade-in">
            <div className="w-full max-w-md bg-[#240b20] border border-[#8B0000] rounded-2xl shadow-2xl p-5 space-y-4">
              <div className="flex items-center gap-3 text-rose-300">
                <div className="p-2.5 rounded-xl bg-[#8B0000] text-white">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Confirm Entity Rollback</h3>
                  <p className="text-xs text-[#d69fb2]">Dataverse State Reversion</p>
                </div>
              </div>

              <p className="text-xs text-gray-200 leading-relaxed bg-[#140615] p-3 rounded-lg border border-[#48183a]">
                Are you sure you want to revert <span className="font-bold text-white">{recordIdentifier}</span> to the state of{" "}
                <span className="font-bold text-amber-300 font-mono">Revision v{revertConfirmModal.versionNumber}</span> (created on {revertConfirmModal.timestamp})?
                <br /><br />
                A new revision (<span className="font-mono text-emerald-300">v{historyList.length + 1}</span>) will be appended to the immutable history ledger recording this rollback.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setRevertConfirmModal(null)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#32132d] text-gray-300 hover:text-white border border-[#4d1a3b]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmRevert}
                  className="px-4 py-1.5 rounded-lg text-xs font-bold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] shadow-lg flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Confirm Rollback to v{revertConfirmModal.versionNumber}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#3b152e] bg-[#140615] flex flex-wrap items-center justify-between text-xs text-gray-400">
          <span>Dataverse Entity Local Versioning Engine • Multi-tier Auditing</span>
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
