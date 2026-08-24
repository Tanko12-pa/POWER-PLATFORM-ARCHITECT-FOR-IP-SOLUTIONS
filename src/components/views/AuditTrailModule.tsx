/**
 * Audit Trail Module for Dataverse Schema
 * Tracks chronological history of edits, additions, reverts, and deletions
 * across Patents, Trademarks, and Copyrights with field-level diffs and Firestore persistence.
 */

import React, { useState } from "react";
import {
  History,
  Search,
  Filter,
  ArrowRight,
  User,
  Clock,
  RotateCcw,
  CheckCircle2,
  FileSpreadsheet,
  Layers,
  Sparkles,
  Download,
  Flame,
  Wifi,
  WifiOff,
  Database,
  Tag,
  AlertCircle,
} from "lucide-react";
import { DataverseRecordVersion } from "../../types";

interface AuditTrailModuleProps {
  versionHistory: DataverseRecordVersion[];
  onOpenHistoryModal: (
    recordId: string,
    recordIdentifier: string,
    recordTitle: string,
    entityType: "patents" | "trademarks" | "copyrights"
  ) => void;
  isOnline?: boolean;
}

export const AuditTrailModule: React.FC<AuditTrailModuleProps> = ({
  versionHistory,
  onOpenHistoryModal,
  isOnline = true,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEntityType, setSelectedEntityType] = useState<"ALL" | "patents" | "trademarks" | "copyrights">("ALL");
  const [selectedActionType, setSelectedActionType] = useState<"ALL" | "CREATE" | "UPDATE" | "REVERT" | "DELETE">("ALL");
  const [selectedTimeWindow, setSelectedTimeWindow] = useState<"ALL" | "TODAY" | "THIS_MONTH" | "HISTORIC">("ALL");

  // Filtered versions
  const filteredAuditEntries = React.useMemo(() => {
    return versionHistory.filter((ver) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        ver.recordIdentifier.toLowerCase().includes(q) ||
        ver.recordTitle.toLowerCase().includes(q) ||
        ver.author.toLowerCase().includes(q) ||
        ver.changeSummary.toLowerCase().includes(q) ||
        (ver.ipCategory && ver.ipCategory.toLowerCase().includes(q)) ||
        (ver.changedFields &&
          ver.changedFields.some(
            (f) =>
              f.fieldName.toLowerCase().includes(q) ||
              f.oldValue.toLowerCase().includes(q) ||
              f.newValue.toLowerCase().includes(q)
          ));

      const matchesEntity =
        selectedEntityType === "ALL" || ver.entityType === selectedEntityType;

      const action = ver.actionType || (ver.versionNumber === 1 ? "CREATE" : ver.changeSummary.toLowerCase().includes("revert") ? "REVERT" : "UPDATE");
      const matchesAction =
        selectedActionType === "ALL" || action === selectedActionType;

      return matchesSearch && matchesEntity && matchesAction;
    });
  }, [versionHistory, searchQuery, selectedEntityType, selectedActionType, selectedTimeWindow]);

  // Export audit trail to CSV
  const handleExportCSV = () => {
    const headers = [
      "VersionID",
      "Timestamp",
      "Action",
      "EntityType",
      "Identifier",
      "Title",
      "Author",
      "ChangeSummary",
      "AttributesAltered",
    ];

    const rows = filteredAuditEntries.map((v) => [
      v.versionId,
      v.timestamp,
      v.actionType || (v.versionNumber === 1 ? "CREATE" : "UPDATE"),
      v.entityType,
      `"${v.recordIdentifier.replace(/"/g, '""')}"`,
      `"${v.recordTitle.replace(/"/g, '""')}"`,
      `"${v.author.replace(/"/g, '""')}"`,
      `"${v.changeSummary.replace(/"/g, '""')}"`,
      v.changedFields?.length || 0,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Dataverse_IP_Audit_Trail_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const entityCounts = {
    all: versionHistory.length,
    patents: versionHistory.filter((v) => v.entityType === "patents").length,
    trademarks: versionHistory.filter((v) => v.entityType === "trademarks").length,
    copyrights: versionHistory.filter((v) => v.entityType === "copyrights").length,
  };

  return (
    <div className="space-y-4">
      {/* Audit Trail Header Banner */}
      <div className="bg-gradient-to-r from-[#200c22] via-[#311129] to-[#160617] border border-[#521c40] rounded-xl p-4 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#8B0000] text-white border border-[#b81d2f] shadow-md">
            <History className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-wide">
                Enterprise IP Audit Trail & Change Ledger
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-700 flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
                Firestore Real-Time Synced
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Chronological immutable log of all creation, attribute modification, rollback, and deletion events across IP_Patent, IP_Trademark, and IP_Copyright entities.
            </p>
          </div>
        </div>

        {/* Offline & Storage Status Badge */}
        <div className="flex items-center gap-2">
          <div
            title="Firestore IndexedDB offline persistence is actively caching your portfolio and architecture drafts"
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#290e29] border border-[#4d1a3e] text-[11px] font-medium text-[#ffd2de]"
          >
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span>
              {isOnline ? "Cloud Online & IndexedDB Persistent" : "Offline Mode (IndexedDB Cached)"}
            </span>
          </div>

          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2a102a] hover:bg-[#8B0000] text-white border border-[#521c40] transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Audit Log (CSV)</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-3.5 shadow-md flex flex-wrap items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search audit trail by asset ID, title, author, field changed, or keyword..."
            className="w-full pl-9 pr-3 py-1.5 bg-[#230d24] border border-[#441738] rounded-lg text-xs text-white placeholder-gray-400 focus:outline-none focus:border-[#8B0000] transition-colors"
          />
        </div>

        {/* Entity Filter Pills */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mr-1">Entity:</span>
          {(
            [
              { id: "ALL", label: "All Entities", count: entityCounts.all },
              { id: "patents", label: "Patents", count: entityCounts.patents },
              { id: "trademarks", label: "Trademarks", count: entityCounts.trademarks },
              { id: "copyrights", label: "Copyrights", count: entityCounts.copyrights },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedEntityType(t.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all border flex items-center gap-1 cursor-pointer ${
                selectedEntityType === t.id
                  ? "bg-[#8B0000] text-white border-[#b01e30] shadow-sm"
                  : "bg-[#230d24] text-gray-300 border-[#441738] hover:bg-[#341236]"
              }`}
            >
              <span>{t.label}</span>
              <span className="text-[9px] bg-black/40 px-1 py-0.2 rounded font-mono">
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {/* Action Filter Pills */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mr-1">Action:</span>
          {(
            [
              { id: "ALL", label: "All Actions" },
              { id: "CREATE", label: "Create" },
              { id: "UPDATE", label: "Update" },
              { id: "REVERT", label: "Revert" },
              { id: "DELETE", label: "Delete" },
            ] as const
          ).map((a) => (
            <button
              key={a.id}
              onClick={() => setSelectedActionType(a.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all border cursor-pointer ${
                selectedActionType === a.id
                  ? "bg-[#722F37] text-white border-[#9c3947] shadow-sm"
                  : "bg-[#230d24] text-gray-300 border-[#441738] hover:bg-[#341236]"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chronological Timeline Entries */}
      <div className="space-y-3">
        {filteredAuditEntries.length === 0 ? (
          <div className="p-8 text-center bg-[#190d1a] border border-[#441835] rounded-xl text-gray-400 text-xs">
            <AlertCircle className="w-8 h-8 mx-auto text-gray-500 mb-2" />
            <p className="font-semibold text-gray-300">No audit trail records matched your filter criteria.</p>
            <p className="text-gray-500 mt-1">Try clearing the search query or selecting "All Entities".</p>
          </div>
        ) : (
          filteredAuditEntries.map((ver, idx) => {
            const action =
              ver.actionType ||
              (ver.versionNumber === 1
                ? "CREATE"
                : ver.changeSummary.toLowerCase().includes("revert")
                ? "REVERT"
                : "UPDATE");

            const actionColors = {
              CREATE: "bg-emerald-950/80 text-emerald-300 border-emerald-700",
              UPDATE: "bg-blue-950/80 text-blue-300 border-blue-700",
              REVERT: "bg-amber-950/80 text-amber-300 border-amber-700",
              DELETE: "bg-rose-950/80 text-rose-300 border-rose-700",
            }[action];

            const entityColors = {
              patents: "bg-[#38142f] text-rose-300 border-[#521c40]",
              trademarks: "bg-[#2c133a] text-purple-300 border-[#4a1c60]",
              copyrights: "bg-[#3a1324] text-pink-300 border-[#601c38]",
            }[ver.entityType];

            return (
              <div
                key={ver.versionId || `audit-${idx}`}
                className="p-4 rounded-xl bg-[#1d0b1f] border border-[#441835] hover:border-[#8B0000] transition-all shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group"
              >
                {/* Left Side: Version Tag, Identifier, Details */}
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Version Badge */}
                    <span className="text-[10px] font-mono font-bold bg-[#8B0000] text-white px-2 py-0.5 rounded border border-[#b81d2f]">
                      v{ver.versionNumber}
                    </span>

                    {/* Action Badge */}
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${actionColors}`}
                    >
                      {action}
                    </span>

                    {/* Entity Type Badge */}
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${entityColors}`}
                    >
                      {ver.entityType}
                    </span>

                    {/* IP Category if detected */}
                    {ver.ipCategory && (
                      <span className="text-[10px] font-bold bg-[#290d24] text-amber-300 px-2 py-0.5 rounded border border-amber-900/50 flex items-center gap-1">
                        <Tag className="w-2.5 h-2.5" />
                        {ver.ipCategory}
                      </span>
                    )}

                    {/* Asset Number */}
                    <span className="font-mono font-bold text-white text-xs">
                      {ver.recordIdentifier}
                    </span>

                    {/* Asset Title */}
                    <span className="text-xs text-gray-300 truncate max-w-md hidden sm:inline">
                      — {ver.recordTitle}
                    </span>
                  </div>

                  {/* Change Summary Text */}
                  <p className="text-xs text-[#ffd2de] font-medium leading-relaxed">
                    {ver.changeSummary}
                  </p>

                  {/* Field Level Diffs if available */}
                  {ver.changedFields && ver.changedFields.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {ver.changedFields.map((field, fIdx) => (
                        <div
                          key={fIdx}
                          className="px-2 py-1 rounded bg-[#130514] border border-[#3b152e] text-[11px] flex items-center gap-1.5"
                        >
                          <span className="font-bold text-gray-300">{field.fieldName}:</span>
                          <span className="text-rose-400 line-through font-mono">
                            {field.oldValue || "None"}
                          </span>
                          <ArrowRight className="w-3 h-3 text-gray-400" />
                          <span className="text-emerald-300 font-semibold font-mono">
                            {field.newValue || "None"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Metadata Row: Author, Timestamp, Status */}
                  <div className="flex flex-wrap items-center gap-3 text-[10px] text-gray-400 pt-0.5">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3 text-rose-400" />
                      <span className="text-gray-300 font-medium">{ver.author}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span>{ver.timestamp}</span>
                    </span>
                    {ver.isCurrent && (
                      <>
                        <span>•</span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Active Revision in Dataverse
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Right Side: Revert / Inspection Trigger */}
                <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
                  <button
                    onClick={() =>
                      onOpenHistoryModal(
                        ver.recordId,
                        ver.recordIdentifier,
                        ver.recordTitle,
                        ver.entityType
                      )
                    }
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#2a102a] hover:bg-[#8B0000] text-white border border-[#521c40] transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3 text-amber-300" />
                    <span>Inspect & Revert</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
