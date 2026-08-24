import React, { useState, useEffect, useMemo } from "react";
import {
  Database,
  Plus,
  Trash2,
  Download,
  Upload,
  Sparkles,
  RefreshCw,
  Layers,
  FileSpreadsheet,
  CheckCircle2,
  Calendar,
  Search,
  History,
  Edit3,
  RotateCcw,
  Clock,
  Shield,
  Activity,
  User,
  ArrowRight,
  Lightbulb,
  Tag,
  Wifi,
  WifiOff,
  Flame,
  FileText,
  CheckSquare,
  Square,
  SlidersHorizontal,
  Sun,
  Moon,
  AlertTriangle,
  FileCheck,
  Globe,
  FileDown,
} from "lucide-react";
import {
  IP_Patent,
  IP_Trademark,
  IP_Copyright,
  DataverseRecordVersion,
} from "../../types";
import {
  initialPatents,
  initialTrademarks,
  initialCopyrights,
} from "../../data/initialData";
import { initialVersionHistory } from "../../data/initialVersionHistory";
import { generateAgentArchitecture } from "../../services/api";
import { exportToCSV, exportDataversePortfolioPDF } from "../../utils/exportUtils";
import { DataverseRecordHistoryModal } from "../DataverseRecordHistoryModal";
import { DataverseRecordEditModal } from "../DataverseRecordEditModal";
import {
  DataverseGlobalSearchFilterBar,
  DataverseFilterState,
} from "../DataverseGlobalSearchFilterBar";
import {
  savePatentToFirestore,
  deletePatentFromFirestore,
  saveTrademarkToFirestore,
  deleteTrademarkFromFirestore,
  saveCopyrightToFirestore,
  deleteCopyrightFromFirestore,
  subscribeToAuditLogs,
  saveAuditLogToFirestore,
} from "../../firebase";
import { suggestIpCategory } from "../../utils/ipClassifier";
import { autoClassifyPatent, autoClassifyPatentWithAI, AutoClassifyResult } from "../../utils/ipcClassificationUtils";
import { StatusBadge } from "../StatusBadge";
import { AuditTrailModule } from "./AuditTrailModule";
import { CsvImportModal } from "./CsvImportModal";

interface DataverseSchemaViewProps {
  patents: IP_Patent[];
  setPatents: React.Dispatch<React.SetStateAction<IP_Patent[]>>;
  trademarks: IP_Trademark[];
  setTrademarks: React.Dispatch<React.SetStateAction<IP_Trademark[]>>;
  copyrights: IP_Copyright[];
  setCopyrights: React.Dispatch<React.SetStateAction<IP_Copyright[]>>;
  theme?: "dark" | "light";
  onToggleTheme?: () => void;
}

export interface UnifiedAssetRecord {
  id: string;
  entityType: "patents" | "trademarks" | "copyrights";
  ipCategory: "Patent" | "Trademark" | "Copyright";
  identifier: string;
  title: string;
  details: string;
  jurisdiction: string;
  status: string;
  date: string;
  renewalDue?: string;
  confidentiality: string;
  owner: string;
  rawRecord: IP_Patent | IP_Trademark | IP_Copyright;
}

export const DataverseSchemaView: React.FC<DataverseSchemaViewProps> = ({
  patents,
  setPatents,
  trademarks,
  setTrademarks,
  copyrights,
  setCopyrights,
  theme = "dark",
  onToggleTheme,
}) => {
  const [activeEntityTab, setActiveEntityTab] = useState<"all" | "patents" | "trademarks" | "copyrights" | "auditLedger">("all");
  const [loading, setLoading] = useState(false);
  const [schemaSpec, setSchemaSpec] = useState<string>("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCsvImportModal, setShowCsvImportModal] = useState(false);

  // Multi-Record Selection State for Bulk Actions (format: 'entityType:recordId')
  const [selectedRecordKeys, setSelectedRecordKeys] = useState<Set<string>>(new Set());
  const [bulkTargetStatus, setBulkTargetStatus] = useState<string>("Approved");
  const [bulkAuditComment, setBulkAuditComment] = useState<string>("");
  const [showBulkStatusModal, setShowBulkStatusModal] = useState<boolean>(false);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState<boolean>(false);

  // Global Search & Multi-Dimensional Filtering State
  const [filters, setFilters] = useState<DataverseFilterState>({
    searchQuery: "",
    status: "ALL",
    owner: "ALL",
    jurisdiction: "ALL",
    filingYear: "ALL",
    confidentiality: "ALL",
  });

  // Local Versioning / History Ledger State
  const [versionHistory, setVersionHistory] = useState<DataverseRecordVersion[]>(initialVersionHistory);
  
  // Real-time Network & Offline Persistence State
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Real-time Firestore Audit Trail Sync with Offline IndexedDB Persistence
  useEffect(() => {
    const unsub = subscribeToAuditLogs((logs) => {
      if (logs && logs.length > 0) {
        setVersionHistory(logs);
      }
    });
    return () => {
      if (unsub) unsub();
    };
  }, []);

  // History Modal State
  const [historyModalTarget, setHistoryModalTarget] = useState<{
    recordId: string;
    recordIdentifier: string;
    recordTitle: string;
    entityType: "patents" | "trademarks" | "copyrights";
  } | null>(null);

  // Edit Modal State
  const [editModalTarget, setEditModalTarget] = useState<{
    record: IP_Patent | IP_Trademark | IP_Copyright;
    entityType: "patents" | "trademarks" | "copyrights";
  } | null>(null);

  // Notification Toast for Save / Revert Feedback
  const [notification, setNotification] = useState<{
    type: "success" | "info";
    message: string;
  } | null>(null);

  const showNotificationToast = (message: string, type: "success" | "info" = "success") => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Helper to get history for a specific record
  const getRecordHistory = (recordId: string) => {
    return versionHistory.filter((v) => v.recordId === recordId).sort((a, b) => b.versionNumber - a.versionNumber);
  };

  // Helper to get current version number for a record
  const getRecordCurrentVersion = (recordId: string): number => {
    const list = getRecordHistory(recordId);
    return list.length > 0 ? list[0].versionNumber : 1;
  };

  // State for generating portfolio PDF summary
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);

  // Description / Abstract text for IP Category Suggestion engine
  const [inputDescription, setInputDescription] = useState<string>("");

  // New Patent Form State
  const [newPatent, setNewPatent] = useState<Partial<IP_Patent>>({
    patentNumber: "US-11928400-B2",
    title: "Quantum-Resistant Ledger for IP Asset Provenance",
    filingDate: "2026-08-20",
    grantDate: "2026-08-20",
    status: "Granted",
    ownerAccount: "Contoso Global Labs",
    jurisdiction: "USPTO",
    renewalDueDate: "2026-11-20",
    ipType: "Patent",
    confidentialityLevel: "Restricted",
    claimsCount: 20,
    abstract: "Distributed post-quantum cryptographic lattice ledger and polymorphic schema synchronizer for Dataverse IP provenance records.",
    ipcCode: "G06F 21/64",
    naceCode: "J62.01",
  });

  // AI Auto-Classification for IPC & NACE
  const [patentClassificationResult, setPatentClassificationResult] = useState<AutoClassifyResult | null>(null);
  const [isAutoClassifyingPatent, setIsAutoClassifyingPatent] = useState<boolean>(false);

  const handleTriggerAutoClassify = async () => {
    setIsAutoClassifyingPatent(true);
    try {
      const title = newPatent.title || "";
      const desc = newPatent.abstract || inputDescription || "";
      const res = await autoClassifyPatentWithAI(title, desc);
      setPatentClassificationResult(res);
      setNewPatent((prev) => ({
        ...prev,
        ipcCode: res.primaryIPC.code,
        naceCode: res.primaryNACE.code,
      }));
      showNotificationToast(
        `AI Auto-Classified: IPC ${res.primaryIPC.code} (${res.primaryIPC.relevance}%) & NACE ${res.primaryNACE.code} (${res.primaryNACE.relevance}%)`
      );
    } catch (err: any) {
      console.warn("Auto classification error:", err);
    } finally {
      setIsAutoClassifyingPatent(false);
    }
  };

  const handleApplyClassifyCode = (ipc: string, nace: string) => {
    setNewPatent((prev) => ({
      ...prev,
      ipcCode: ipc,
      naceCode: nace,
    }));
    showNotificationToast(`Applied IPC ${ipc} & NACE ${nace} to Patent state`);
  };

  // New Trademark Form State
  const [newTrademark, setNewTrademark] = useState<Partial<IP_Trademark>>({
    trademarkNumber: "TM-9988124",
    markName: "NEURAMARK",
    class: "Class 42 (Software/SaaS)",
    filingDate: "2026-08-20",
    registrationDate: "2026-08-20",
    status: "Registered",
    ownerAccount: "Contoso IP Holdings",
    jurisdiction: "USPTO",
    renewalDueDate: "2026-12-15",
    ipType: "Trademark",
    confidentialityLevel: "Public",
  });

  // New Copyright Form State
  const [newCopyright, setNewCopyright] = useState<Partial<IP_Copyright>>({
    registrationNumber: "TX000994821",
    workTitle: "Enterprise Power Platform IP Architectural Engine v2",
    author: "Contoso Systems Architecture Guild",
    creationDate: "2026-08-20",
    registrationDate: "2026-08-20",
    status: "Registered",
    ownerAccount: "Contoso Enterprise Solutions",
    jurisdiction: "US Copyright Office",
    ipType: "Copyright",
    confidentialityLevel: "Restricted",
  });

  // Automatic IP Category Suggestion computed via keyword pattern matching
  const currentEntityTitle = useMemo(() => {
    if (activeEntityTab === "patents") return newPatent.title || "";
    if (activeEntityTab === "trademarks") return newTrademark.markName || "";
    if (activeEntityTab === "copyrights") return newCopyright.workTitle || "";
    return "";
  }, [activeEntityTab, newPatent.title, newTrademark.markName, newCopyright.workTitle]);

  const ipSuggestion = useMemo(() => {
    const combinedText = `${inputDescription} ${currentEntityTitle}`.trim();
    return suggestIpCategory(combinedText);
  }, [inputDescription, currentEntityTitle]);

  const handleGenerateSchema = async () => {
    setLoading(true);
    setSchemaSpec("");

    try {
      const result = await generateAgentArchitecture({
        prompt:
          "Generate production-grade Microsoft Dataverse solution schema XML / Power Fx definitions for IP_Patent, IP_Trademark, and IP_Copyright. Include 100M+ record partitioning, partition keys, polymorphic relationships to IP_Document and IP_MaintenanceFee, and strict DLP attributes.",
        systemInstruction:
          "You are the Dataverse Principal Database Architect for Enterprise IP Solutions. Output complete table metadata, attributes, data types, indexes, and relationship definitions.",
        agentType: "dataverse_schema",
        useHighThinking: true,
      });
      setSchemaSpec(result.text);
    } catch (err: any) {
      setSchemaSpec(`### Schema Generation Error\n${err.message || "Failed to generate schema."}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const timeStr = `${now.toISOString().split("T")[0]} ${now.toTimeString().split(" ")[0]}`;

    if (activeEntityTab === "patents") {
      const p: IP_Patent = {
        id: "pat-" + Date.now(),
        ...(newPatent as IP_Patent),
      };
      setPatents([p, ...patents]);
      savePatentToFirestore(p).catch((err) => console.warn("[Firestore] Patent sync error:", err));

      // Commit Initial Version 1 to Audit Trail
      const initialVer: DataverseRecordVersion = {
        versionId: `ver-${p.id}-v1`,
        recordId: p.id,
        recordIdentifier: p.patentNumber,
        recordTitle: p.title,
        entityType: "patents",
        actionType: "CREATE",
        ipCategory: ipSuggestion.category,
        versionNumber: 1,
        timestamp: timeStr,
        author: "Akindewum (Patent Architect)",
        changeSummary: `Initial patent intake provisioned in Dataverse IP_Patent table. Suggested category: ${ipSuggestion.category}.`,
        snapshot: p,
        changedFields: [],
        isCurrent: true,
      };
      setVersionHistory([initialVer, ...versionHistory]);
      saveAuditLogToFirestore(initialVer).catch((err) => console.warn("[Firestore] Audit log save error:", err));
      showNotificationToast(`Created patent ${p.patentNumber} and recorded creation audit log (Firestore & Offline IndexedDB synced).`);
    } else if (activeEntityTab === "trademarks") {
      const t: IP_Trademark = {
        id: "tm-" + Date.now(),
        ...(newTrademark as IP_Trademark),
      };
      setTrademarks([t, ...trademarks]);
      saveTrademarkToFirestore(t).catch((err) => console.warn("[Firestore] Trademark sync error:", err));

      // Commit Initial Version 1 to Audit Trail
      const initialVer: DataverseRecordVersion = {
        versionId: `ver-${t.id}-v1`,
        recordId: t.id,
        recordIdentifier: t.trademarkNumber,
        recordTitle: t.markName,
        entityType: "trademarks",
        actionType: "CREATE",
        ipCategory: ipSuggestion.category,
        versionNumber: 1,
        timestamp: timeStr,
        author: "Akindewum (Trademark Paralegal)",
        changeSummary: `Initial trademark registration record created in Dataverse. Suggested category: ${ipSuggestion.category}.`,
        snapshot: t,
        changedFields: [],
        isCurrent: true,
      };
      setVersionHistory([initialVer, ...versionHistory]);
      saveAuditLogToFirestore(initialVer).catch((err) => console.warn("[Firestore] Audit log save error:", err));
      showNotificationToast(`Created trademark ${t.markName} (${t.trademarkNumber}) and recorded creation audit log.`);
    } else {
      const c: IP_Copyright = {
        id: "cr-" + Date.now(),
        ...(newCopyright as IP_Copyright),
      };
      setCopyrights([c, ...copyrights]);
      saveCopyrightToFirestore(c).catch((err) => console.warn("[Firestore] Copyright sync error:", err));

      const initialVer: DataverseRecordVersion = {
        versionId: `ver-${c.id}-v1`,
        recordId: c.id,
        recordIdentifier: c.registrationNumber,
        recordTitle: c.workTitle,
        entityType: "copyrights",
        actionType: "CREATE",
        ipCategory: ipSuggestion.category,
        versionNumber: 1,
        timestamp: timeStr,
        author: "Akindewum (IP Architect)",
        changeSummary: `Initial copyright work recorded in Dataverse IP_Copyright entity table. Suggested category: ${ipSuggestion.category}.`,
        snapshot: c,
        changedFields: [],
        isCurrent: true,
      };
      setVersionHistory([initialVer, ...versionHistory]);
      saveAuditLogToFirestore(initialVer).catch((err) => console.warn("[Firestore] Audit log save error:", err));
      showNotificationToast(`Created copyright ${c.registrationNumber} and recorded creation audit log.`);
    }
    setShowAddModal(false);
    setInputDescription("");
  };

  // Bulk CSV Import Handlers
  const handleBulkImportPatents = (importedList: IP_Patent[]) => {
    const now = new Date();
    const timeStr = `${now.toISOString().split("T")[0]} ${now.toTimeString().split(" ")[0]}`;
    
    // Merge into patents state
    setPatents([...importedList, ...patents]);

    // Save to Firestore & create initial audit log versions
    const newVersions: DataverseRecordVersion[] = [];
    importedList.forEach((p) => {
      savePatentToFirestore(p).catch((err) => console.warn("[Firestore] Bulk patent sync error:", err));

      const ver: DataverseRecordVersion = {
        versionId: `ver-${p.id}-v1`,
        recordId: p.id,
        recordIdentifier: p.patentNumber,
        recordTitle: p.title,
        entityType: "patents",
        actionType: "CREATE",
        ipCategory: "Patent",
        versionNumber: 1,
        timestamp: timeStr,
        author: "Akindewum (CSV Ingestion Pipeline)",
        changeSummary: `Bulk imported patent ${p.patentNumber} via Dataverse CSV template.`,
        snapshot: p,
        changedFields: [],
        isCurrent: true,
      };
      newVersions.push(ver);
      saveAuditLogToFirestore(ver).catch((err) => console.warn("[Firestore] Audit log save error:", err));
    });

    setVersionHistory([...newVersions, ...versionHistory]);
    showNotificationToast(
      `Successfully bulk imported ${importedList.length} patents (Synced to Firestore & Offline IndexedDB)!`
    );
  };

  const handleBulkImportTrademarks = (importedList: IP_Trademark[]) => {
    const now = new Date();
    const timeStr = `${now.toISOString().split("T")[0]} ${now.toTimeString().split(" ")[0]}`;

    setTrademarks([...importedList, ...trademarks]);

    const newVersions: DataverseRecordVersion[] = [];
    importedList.forEach((t) => {
      saveTrademarkToFirestore(t).catch((err) => console.warn("[Firestore] Bulk trademark sync error:", err));

      const ver: DataverseRecordVersion = {
        versionId: `ver-${t.id}-v1`,
        recordId: t.id,
        recordIdentifier: t.trademarkNumber,
        recordTitle: t.markName,
        entityType: "trademarks",
        actionType: "CREATE",
        ipCategory: "Trademark",
        versionNumber: 1,
        timestamp: timeStr,
        author: "Akindewum (CSV Ingestion Pipeline)",
        changeSummary: `Bulk imported trademark ${t.markName} (${t.trademarkNumber}) via Dataverse CSV template.`,
        snapshot: t,
        changedFields: [],
        isCurrent: true,
      };
      newVersions.push(ver);
      saveAuditLogToFirestore(ver).catch((err) => console.warn("[Firestore] Audit log save error:", err));
    });

    setVersionHistory([...newVersions, ...versionHistory]);
    showNotificationToast(
      `Successfully bulk imported ${importedList.length} trademarks (Synced to Firestore & Offline IndexedDB)!`
    );
  };

  const handleBulkImportCopyrights = (importedList: IP_Copyright[]) => {
    const now = new Date();
    const timeStr = `${now.toISOString().split("T")[0]} ${now.toTimeString().split(" ")[0]}`;

    setCopyrights([...importedList, ...copyrights]);

    const newVersions: DataverseRecordVersion[] = [];
    importedList.forEach((c) => {
      saveCopyrightToFirestore(c).catch((err) => console.warn("[Firestore] Bulk copyright sync error:", err));

      const ver: DataverseRecordVersion = {
        versionId: `ver-${c.id}-v1`,
        recordId: c.id,
        recordIdentifier: c.registrationNumber,
        recordTitle: c.workTitle,
        entityType: "copyrights",
        actionType: "CREATE",
        ipCategory: "Copyright",
        versionNumber: 1,
        timestamp: timeStr,
        author: "Akindewum (CSV Ingestion Pipeline)",
        changeSummary: `Bulk imported copyright work ${c.registrationNumber} via Dataverse CSV template.`,
        snapshot: c,
        changedFields: [],
        isCurrent: true,
      };
      newVersions.push(ver);
      saveAuditLogToFirestore(ver).catch((err) => console.warn("[Firestore] Audit log save error:", err));
    });

    setVersionHistory([...newVersions, ...versionHistory]);
    showNotificationToast(
      `Successfully bulk imported ${importedList.length} copyrights (Synced to Firestore & Offline IndexedDB)!`
    );
  };

  // Handler to Open Edit Modal
  const handleOpenEdit = (record: IP_Patent | IP_Trademark | IP_Copyright, entityType: "patents" | "trademarks" | "copyrights") => {
    setEditModalTarget({ record, entityType });
  };

  // Handler to Open History Modal
  const handleOpenHistory = (
    recordId: string,
    recordIdentifier: string,
    recordTitle: string,
    entityType: "patents" | "trademarks" | "copyrights"
  ) => {
    setHistoryModalTarget({
      recordId,
      recordIdentifier,
      recordTitle,
      entityType,
    });
  };

  // Save Edit & Automatically Commit New Version
  const handleSaveEdit = (
    updatedRecord: IP_Patent | IP_Trademark | IP_Copyright,
    changeSummary: string
  ) => {
    if (!editModalTarget) return;
    const { entityType } = editModalTarget;
    const now = new Date();
    const timeStr = `${now.toISOString().split("T")[0]} ${now.toTimeString().split(" ")[0]}`;

    // Compute diffs
    const oldRecord = editModalTarget.record as any;
    const newRecord = updatedRecord as any;
    const changedFields: { fieldName: string; oldValue: string; newValue: string }[] = [];

    Object.keys(newRecord).forEach((key) => {
      if (oldRecord[key] !== newRecord[key]) {
        changedFields.push({
          fieldName: key,
          oldValue: String(oldRecord[key] ?? "None"),
          newValue: String(newRecord[key] ?? "None"),
        });
      }
    });

    const recordId = updatedRecord.id;
    const currentVerNumber = getRecordCurrentVersion(recordId);
    const newVersionNumber = currentVerNumber + 1;

    let identifier = "";
    let title = "";

    if (entityType === "patents") {
      const p = updatedRecord as IP_Patent;
      identifier = p.patentNumber;
      title = p.title;
      setPatents(patents.map((item) => (item.id === p.id ? p : item)));
      savePatentToFirestore(p).catch((err) => console.warn("[Firestore] Save patent error:", err));
    } else if (entityType === "trademarks") {
      const t = updatedRecord as IP_Trademark;
      identifier = t.trademarkNumber;
      title = t.markName;
      setTrademarks(trademarks.map((item) => (item.id === t.id ? t : item)));
      saveTrademarkToFirestore(t).catch((err) => console.warn("[Firestore] Save trademark error:", err));
    } else {
      const c = updatedRecord as IP_Copyright;
      identifier = c.registrationNumber;
      title = c.workTitle;
      setCopyrights(copyrights.map((item) => (item.id === c.id ? c : item)));
      saveCopyrightToFirestore(c).catch((err) => console.warn("[Firestore] Save copyright error:", err));
    }

    // Create New Immutable Version Entry in Audit Trail
    const newVer: DataverseRecordVersion = {
      versionId: `ver-${recordId}-v${newVersionNumber}`,
      recordId,
      recordIdentifier: identifier,
      recordTitle: title,
      entityType,
      actionType: "UPDATE",
      ipCategory: entityType === "patents" ? "Patent" : entityType === "trademarks" ? "Trademark" : "Copyright",
      versionNumber: newVersionNumber,
      timestamp: timeStr,
      author: "Akindewum (Patent Architect)",
      changeSummary: changeSummary || "Routine field updates and synchronization.",
      snapshot: updatedRecord,
      changedFields,
      isCurrent: true,
    };

    setVersionHistory([newVer, ...versionHistory]);
    saveAuditLogToFirestore(newVer).catch((err) => console.warn("[Firestore] Audit log save error:", err));
    setEditModalTarget(null);
    showNotificationToast(
      `Updated ${identifier} and committed Revision v${newVersionNumber} (${changedFields.length} attributes modified, synced to Firestore & IndexedDB).`
    );
  };

  // Revert Record to a Chosen Version Snapshot
  const handleRevertVersion = (versionToRevert: DataverseRecordVersion) => {
    const { recordId, entityType, snapshot, versionNumber, recordIdentifier } = versionToRevert;
    const now = new Date();
    const timeStr = `${now.toISOString().split("T")[0]} ${now.toTimeString().split(" ")[0]}`;

    const currentVerNumber = getRecordCurrentVersion(recordId);
    const newVersionNumber = currentVerNumber + 1;

    // Apply reverted snapshot to active Dataverse tables
    if (entityType === "patents") {
      const p = snapshot as IP_Patent;
      setPatents(patents.map((item) => (item.id === recordId ? p : item)));
      savePatentToFirestore(p).catch((err) => console.warn("[Firestore] Revert patent error:", err));
    } else if (entityType === "trademarks") {
      const t = snapshot as IP_Trademark;
      setTrademarks(trademarks.map((item) => (item.id === recordId ? t : item)));
      saveTrademarkToFirestore(t).catch((err) => console.warn("[Firestore] Revert trademark error:", err));
    } else {
      const c = snapshot as IP_Copyright;
      setCopyrights(copyrights.map((item) => (item.id === recordId ? c : item)));
      saveCopyrightToFirestore(c).catch((err) => console.warn("[Firestore] Revert copyright error:", err));
    }

    // Append Rollback Revision to Audit Trail
    const revertVer: DataverseRecordVersion = {
      versionId: `ver-${recordId}-v${newVersionNumber}-revert`,
      recordId,
      recordIdentifier,
      recordTitle: versionToRevert.recordTitle,
      entityType,
      actionType: "REVERT",
      ipCategory: versionToRevert.ipCategory || (entityType === "patents" ? "Patent" : entityType === "trademarks" ? "Trademark" : "Copyright"),
      versionNumber: newVersionNumber,
      timestamp: timeStr,
      author: "Akindewum (Rollback Orchestrator)",
      changeSummary: `Reverted active record back to snapshot of Revision v${versionNumber} (${versionToRevert.changeSummary})`,
      snapshot,
      changedFields: [
        {
          fieldName: "Rollback Action",
          oldValue: `Revision v${currentVerNumber}`,
          newValue: `Restored state of Revision v${versionNumber}`,
        },
      ],
      isCurrent: true,
    };

    setVersionHistory([revertVer, ...versionHistory]);
    saveAuditLogToFirestore(revertVer).catch((err) => console.warn("[Firestore] Audit log save error:", err));
    setHistoryModalTarget(null);
    showNotificationToast(
      `Successfully reverted ${recordIdentifier} to state of Revision v${versionNumber}! (Committed as v${newVersionNumber}, synced to Firestore & IndexedDB).`
    );
  };

  const handleDeletePatent = (id: string) => {
    const target = patents.find((p) => p.id === id);
    setPatents(patents.filter((p) => p.id !== id));
    deletePatentFromFirestore(id).catch((err) => console.warn("[Firestore] Delete patent error:", err));

    if (target) {
      const now = new Date();
      const timeStr = `${now.toISOString().split("T")[0]} ${now.toTimeString().split(" ")[0]}`;
      const deleteVer: DataverseRecordVersion = {
        versionId: `ver-${id}-delete-${Date.now()}`,
        recordId: id,
        recordIdentifier: target.patentNumber,
        recordTitle: target.title,
        entityType: "patents",
        actionType: "DELETE",
        ipCategory: "Patent",
        versionNumber: getRecordCurrentVersion(id) + 1,
        timestamp: timeStr,
        author: "Akindewum (Patent Architect)",
        changeSummary: `Purged patent ${target.patentNumber} (${target.title}) from active Dataverse tables.`,
        snapshot: target,
        changedFields: [{ fieldName: "State", oldValue: "Active", newValue: "Deleted / Tombstone" }],
        isCurrent: false,
      };
      setVersionHistory([deleteVer, ...versionHistory]);
      saveAuditLogToFirestore(deleteVer).catch((err) => console.warn("[Firestore] Audit log delete error:", err));
      showNotificationToast(`Deleted patent ${target.patentNumber} and recorded tombstone in Audit Trail.`);
    }
  };

  const handleDeleteTrademark = (id: string) => {
    const target = trademarks.find((t) => t.id !== id);
    setTrademarks(trademarks.filter((t) => t.id !== id));
    deleteTrademarkFromFirestore(id).catch((err) => console.warn("[Firestore] Delete trademark error:", err));

    if (target) {
      const now = new Date();
      const timeStr = `${now.toISOString().split("T")[0]} ${now.toTimeString().split(" ")[0]}`;
      const deleteVer: DataverseRecordVersion = {
        versionId: `ver-${id}-delete-${Date.now()}`,
        recordId: id,
        recordIdentifier: target.trademarkNumber,
        recordTitle: target.markName,
        entityType: "trademarks",
        actionType: "DELETE",
        ipCategory: "Trademark",
        versionNumber: getRecordCurrentVersion(id) + 1,
        timestamp: timeStr,
        author: "Akindewum (Trademark Paralegal)",
        changeSummary: `Purged trademark ${target.markName} (${target.trademarkNumber}) from active Dataverse tables.`,
        snapshot: target,
        changedFields: [{ fieldName: "State", oldValue: "Active", newValue: "Deleted / Tombstone" }],
        isCurrent: false,
      };
      setVersionHistory([deleteVer, ...versionHistory]);
      saveAuditLogToFirestore(deleteVer).catch((err) => console.warn("[Firestore] Audit log delete error:", err));
      showNotificationToast(`Deleted trademark ${target.markName} and recorded tombstone in Audit Trail.`);
    }
  };

  const handleDeleteCopyright = (id: string) => {
    const target = copyrights.find((c) => c.id !== id);
    setCopyrights(copyrights.filter((c) => c.id !== id));
    deleteCopyrightFromFirestore(id).catch((err) => console.warn("[Firestore] Delete copyright error:", err));

    if (target) {
      const now = new Date();
      const timeStr = `${now.toISOString().split("T")[0]} ${now.toTimeString().split(" ")[0]}`;
      const deleteVer: DataverseRecordVersion = {
        versionId: `ver-${id}-delete-${Date.now()}`,
        recordId: id,
        recordIdentifier: target.registrationNumber,
        recordTitle: target.workTitle,
        entityType: "copyrights",
        actionType: "DELETE",
        ipCategory: "Copyright",
        versionNumber: getRecordCurrentVersion(id) + 1,
        timestamp: timeStr,
        author: "Akindewum (IP Architect)",
        changeSummary: `Purged copyright ${target.registrationNumber} (${target.workTitle}) from active Dataverse tables.`,
        snapshot: target,
        changedFields: [{ fieldName: "State", oldValue: "Active", newValue: "Deleted / Tombstone" }],
        isCurrent: false,
      };
      setVersionHistory([deleteVer, ...versionHistory]);
      saveAuditLogToFirestore(deleteVer).catch((err) => console.warn("[Firestore] Audit log delete error:", err));
      showNotificationToast(`Deleted copyright ${target.registrationNumber} and recorded tombstone in Audit Trail.`);
    }
  };

  // Extract unique filter options across all entities
  const availableOwners = React.useMemo(() => {
    const set = new Set<string>();
    patents.forEach((p) => p.ownerAccount && set.add(p.ownerAccount));
    trademarks.forEach((t) => t.ownerAccount && set.add(t.ownerAccount));
    copyrights.forEach((c) => {
      if (c.ownerAccount) set.add(c.ownerAccount);
      if (c.author) set.add(c.author);
    });
    return Array.from(set).sort();
  }, [patents, trademarks, copyrights]);

  const availableStatuses = React.useMemo(() => {
    const set = new Set<string>();
    patents.forEach((p) => p.status && set.add(p.status));
    trademarks.forEach((t) => t.status && set.add(t.status));
    copyrights.forEach((c) => c.status && set.add(c.status));
    return Array.from(set).sort();
  }, [patents, trademarks, copyrights]);

  const availableJurisdictions = React.useMemo(() => {
    const set = new Set<string>();
    patents.forEach((p) => p.jurisdiction && set.add(p.jurisdiction));
    trademarks.forEach((t) => t.jurisdiction && set.add(t.jurisdiction));
    copyrights.forEach((c) => c.jurisdiction && set.add(c.jurisdiction));
    return Array.from(set).sort();
  }, [patents, trademarks, copyrights]);

  const availableYears = React.useMemo(() => {
    const set = new Set<string>();
    patents.forEach((p) => {
      if (p.filingDate) set.add(p.filingDate.split("-")[0]);
    });
    trademarks.forEach((t) => {
      if (t.filingDate) set.add(t.filingDate.split("-")[0]);
    });
    copyrights.forEach((c) => {
      if (c.creationDate) set.add(c.creationDate.split("-")[0]);
      if (c.registrationDate) set.add(c.registrationDate.split("-")[0]);
    });
    return Array.from(set).sort().reverse();
  }, [patents, trademarks, copyrights]);

  // Multi-dimensional filtered datasets
  const filteredPatents = React.useMemo(() => {
    return patents.filter((p) => {
      const q = filters.searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.patentNumber.toLowerCase().includes(q) ||
        p.jurisdiction.toLowerCase().includes(q) ||
        p.ownerAccount.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q) ||
        (p.abstract && p.abstract.toLowerCase().includes(q));

      const matchesStatus = filters.status === "ALL" || p.status === filters.status;
      const matchesOwner = filters.owner === "ALL" || p.ownerAccount === filters.owner;
      const matchesJurisdiction = filters.jurisdiction === "ALL" || p.jurisdiction === filters.jurisdiction;
      const matchesYear =
        filters.filingYear === "ALL" ||
        (p.filingDate && p.filingDate.startsWith(filters.filingYear));
      const matchesConfidentiality =
        filters.confidentiality === "ALL" || p.confidentialityLevel === filters.confidentiality;

      return matchesQuery && matchesStatus && matchesOwner && matchesJurisdiction && matchesYear && matchesConfidentiality;
    });
  }, [patents, filters]);

  const filteredTrademarks = React.useMemo(() => {
    return trademarks.filter((t) => {
      const q = filters.searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        t.markName.toLowerCase().includes(q) ||
        t.trademarkNumber.toLowerCase().includes(q) ||
        t.class.toLowerCase().includes(q) ||
        t.jurisdiction.toLowerCase().includes(q) ||
        t.ownerAccount.toLowerCase().includes(q) ||
        t.status.toLowerCase().includes(q) ||
        (t.goodsServicesDesc && t.goodsServicesDesc.toLowerCase().includes(q));

      const matchesStatus = filters.status === "ALL" || t.status === filters.status;
      const matchesOwner = filters.owner === "ALL" || t.ownerAccount === filters.owner;
      const matchesJurisdiction = filters.jurisdiction === "ALL" || t.jurisdiction === filters.jurisdiction;
      const matchesYear =
        filters.filingYear === "ALL" ||
        (t.filingDate && t.filingDate.startsWith(filters.filingYear));
      const matchesConfidentiality =
        filters.confidentiality === "ALL" || t.confidentialityLevel === filters.confidentiality;

      return matchesQuery && matchesStatus && matchesOwner && matchesJurisdiction && matchesYear && matchesConfidentiality;
    });
  }, [trademarks, filters]);

  const filteredCopyrights = React.useMemo(() => {
    return copyrights.filter((c) => {
      const q = filters.searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        c.workTitle.toLowerCase().includes(q) ||
        c.registrationNumber.toLowerCase().includes(q) ||
        c.author.toLowerCase().includes(q) ||
        c.jurisdiction.toLowerCase().includes(q) ||
        c.ownerAccount.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q);

      const matchesStatus = filters.status === "ALL" || c.status === filters.status;
      const matchesOwner =
        filters.owner === "ALL" ||
        c.ownerAccount === filters.owner ||
        c.author === filters.owner;
      const matchesJurisdiction = filters.jurisdiction === "ALL" || c.jurisdiction === filters.jurisdiction;
      const matchesYear =
        filters.filingYear === "ALL" ||
        (c.creationDate && c.creationDate.startsWith(filters.filingYear)) ||
        (c.registrationDate && c.registrationDate.startsWith(filters.filingYear));
      const matchesConfidentiality =
        filters.confidentiality === "ALL" || c.confidentialityLevel === filters.confidentiality;

      return matchesQuery && matchesStatus && matchesOwner && matchesJurisdiction && matchesYear && matchesConfidentiality;
    });
  }, [copyrights, filters]);

  const filteredAuditVersions = React.useMemo(() => {
    return versionHistory.filter((v) => {
      const q = filters.searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        v.recordIdentifier.toLowerCase().includes(q) ||
        v.recordTitle.toLowerCase().includes(q) ||
        v.author.toLowerCase().includes(q) ||
        v.changeSummary.toLowerCase().includes(q) ||
        v.entityType.toLowerCase().includes(q);

      const matchesOwner = filters.owner === "ALL" || v.author.includes(filters.owner);
      const matchesYear = filters.filingYear === "ALL" || v.timestamp.startsWith(filters.filingYear);

      return matchesQuery && matchesOwner && matchesYear;
    });
  }, [versionHistory, filters]);

  // Unified IP Portfolio (Simultaneous Cross-Category Dataset)
  const unifiedAssets: UnifiedAssetRecord[] = useMemo(() => {
    const list: UnifiedAssetRecord[] = [];

    filteredPatents.forEach((p) => {
      list.push({
        id: p.id,
        entityType: "patents",
        ipCategory: "Patent",
        identifier: p.patentNumber,
        title: p.title,
        details: `${p.claimsCount || 20} Claims • ${p.abstract ? p.abstract.slice(0, 55) + "..." : "Patent Architecture"}`,
        jurisdiction: p.jurisdiction,
        status: p.status,
        date: p.filingDate,
        renewalDue: p.renewalDueDate,
        confidentiality: p.confidentialityLevel,
        owner: p.ownerAccount,
        rawRecord: p,
      });
    });

    filteredTrademarks.forEach((t) => {
      list.push({
        id: t.id,
        entityType: "trademarks",
        ipCategory: "Trademark",
        identifier: t.trademarkNumber,
        title: t.markName,
        details: `${t.class} • ${t.goodsServicesDesc ? t.goodsServicesDesc.slice(0, 55) + "..." : "Trademark Brand"}`,
        jurisdiction: t.jurisdiction,
        status: t.status,
        date: t.filingDate,
        renewalDue: t.renewalDueDate,
        confidentiality: t.confidentialityLevel,
        owner: t.ownerAccount,
        rawRecord: t,
      });
    });

    filteredCopyrights.forEach((c) => {
      list.push({
        id: c.id,
        entityType: "copyrights",
        ipCategory: "Copyright",
        identifier: c.registrationNumber,
        title: c.workTitle,
        details: `Author: ${c.author} • ${c.workType || "Creative Software"}`,
        jurisdiction: c.jurisdiction,
        status: c.status,
        date: c.creationDate || c.registrationDate,
        renewalDue: "Lifetime + 70y",
        confidentiality: c.confidentialityLevel,
        owner: c.ownerAccount || c.author,
        rawRecord: c,
      });
    });

    return list;
  }, [filteredPatents, filteredTrademarks, filteredCopyrights]);

  // Handler to Generate and Download Comprehensive PDF Report
  const handleGeneratePortfolioPDF = () => {
    setIsGeneratingPdf(true);
    try {
      exportDataversePortfolioPDF({
        patents: filteredPatents,
        trademarks: filteredTrademarks,
        copyrights: filteredCopyrights,
        versionHistory: versionHistory.map((v) => ({
          id: v.versionId,
          entityType: v.entityType,
          recordId: v.recordId,
          recordTitle: v.recordIdentifier || v.recordId,
          timestamp: v.timestamp,
          actionType: v.actionType,
          changedBy: v.author || "Legal Counsel",
          auditReason: v.changeSummary,
        })),
        activeFilterSummary: filters.searchQuery ? `Filtered: "${filters.searchQuery}"` : "Full Portfolio",
      });
      showNotificationToast("Summary PDF Report generated and downloaded successfully!", "success");
    } catch (err: any) {
      console.error("PDF Export Error:", err);
      showNotificationToast("Failed to generate PDF report: " + (err.message || "Unknown error"), "info");
    } finally {
      setTimeout(() => setIsGeneratingPdf(false), 1200);
    }
  };

  // Bulk Selection Handlers
  const handleToggleSelectRecord = (id: string, entityType: "patents" | "trademarks" | "copyrights") => {
    const key = `${entityType}:${id}`;
    const next = new Set(selectedRecordKeys);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    setSelectedRecordKeys(next);
  };

  const handleSelectAllCurrentTab = () => {
    const next = new Set(selectedRecordKeys);
    if (activeEntityTab === "all") {
      const allSelected = unifiedAssets.length > 0 && unifiedAssets.every((item) => next.has(`${item.entityType}:${item.id}`));
      if (allSelected) {
        unifiedAssets.forEach((item) => next.delete(`${item.entityType}:${item.id}`));
      } else {
        unifiedAssets.forEach((item) => next.add(`${item.entityType}:${item.id}`));
      }
    } else if (activeEntityTab === "patents") {
      const allSelected = filteredPatents.length > 0 && filteredPatents.every((p) => next.has(`patents:${p.id}`));
      if (allSelected) {
        filteredPatents.forEach((p) => next.delete(`patents:${p.id}`));
      } else {
        filteredPatents.forEach((p) => next.add(`patents:${p.id}`));
      }
    } else if (activeEntityTab === "trademarks") {
      const allSelected = filteredTrademarks.length > 0 && filteredTrademarks.every((t) => next.has(`trademarks:${t.id}`));
      if (allSelected) {
        filteredTrademarks.forEach((t) => next.delete(`trademarks:${t.id}`));
      } else {
        filteredTrademarks.forEach((t) => next.add(`trademarks:${t.id}`));
      }
    } else if (activeEntityTab === "copyrights") {
      const allSelected = filteredCopyrights.length > 0 && filteredCopyrights.every((c) => next.has(`copyrights:${c.id}`));
      if (allSelected) {
        filteredCopyrights.forEach((c) => next.delete(`copyrights:${c.id}`));
      } else {
        filteredCopyrights.forEach((c) => next.add(`copyrights:${c.id}`));
      }
    }
    setSelectedRecordKeys(next);
  };

  const handleClearSelection = () => {
    setSelectedRecordKeys(new Set());
  };

  // Bulk Status Update Executor
  const handleExecuteBulkStatusUpdate = (targetStatus: string, reasonComment?: string) => {
    if (selectedRecordKeys.size === 0) return;
    const now = new Date();
    const timeStr = `${now.toISOString().split("T")[0]} ${now.toTimeString().split(" ")[0]}`;
    const comment = reasonComment || bulkAuditComment || `Bulk updated status to '${targetStatus}' via Dataverse Command Bar.`;

    let updatedPatents = [...patents];
    let updatedTrademarks = [...trademarks];
    let updatedCopyrights = [...copyrights];
    const newVersions: DataverseRecordVersion[] = [];

    let count = 0;

    selectedRecordKeys.forEach((key) => {
      const [entityType, id] = key.split(":");
      if (entityType === "patents") {
        const item = updatedPatents.find((p) => p.id === id);
        if (item) {
          const oldStatus = item.status;
          const statusValue = (targetStatus === "Approved" ? "Granted" : targetStatus) as any;
          const updated: IP_Patent = { ...item, status: statusValue };
          updatedPatents = updatedPatents.map((p) => (p.id === id ? updated : p));
          savePatentToFirestore(updated).catch((err) => console.warn("[Firestore] Bulk patent update err:", err));

          const curVer = getRecordCurrentVersion(id);
          const nextVer = curVer + 1;
          const ver: DataverseRecordVersion = {
            versionId: `ver-${id}-v${nextVer}-${Date.now()}`,
            recordId: id,
            recordIdentifier: item.patentNumber,
            recordTitle: item.title,
            entityType: "patents",
            actionType: "UPDATE",
            ipCategory: "Patent",
            versionNumber: nextVer,
            timestamp: timeStr,
            author: "Akindewum (Bulk Orchestrator)",
            changeSummary: comment,
            snapshot: updated,
            changedFields: [{ fieldName: "status", oldValue: oldStatus, newValue: statusValue }],
            isCurrent: true,
          };
          newVersions.push(ver);
          saveAuditLogToFirestore(ver).catch((err) => console.warn("[Firestore] Audit save err:", err));
          count++;
        }
      } else if (entityType === "trademarks") {
        const item = updatedTrademarks.find((t) => t.id === id);
        if (item) {
          const oldStatus = item.status;
          const statusValue = (targetStatus === "Approved" ? "Registered" : targetStatus) as any;
          const updated: IP_Trademark = { ...item, status: statusValue };
          updatedTrademarks = updatedTrademarks.map((t) => (t.id === id ? updated : t));
          saveTrademarkToFirestore(updated).catch((err) => console.warn("[Firestore] Bulk trademark update err:", err));

          const curVer = getRecordCurrentVersion(id);
          const nextVer = curVer + 1;
          const ver: DataverseRecordVersion = {
            versionId: `ver-${id}-v${nextVer}-${Date.now()}`,
            recordId: id,
            recordIdentifier: item.trademarkNumber,
            recordTitle: item.markName,
            entityType: "trademarks",
            actionType: "UPDATE",
            ipCategory: "Trademark",
            versionNumber: nextVer,
            timestamp: timeStr,
            author: "Akindewum (Bulk Orchestrator)",
            changeSummary: comment,
            snapshot: updated,
            changedFields: [{ fieldName: "status", oldValue: oldStatus, newValue: statusValue }],
            isCurrent: true,
          };
          newVersions.push(ver);
          saveAuditLogToFirestore(ver).catch((err) => console.warn("[Firestore] Audit save err:", err));
          count++;
        }
      } else if (entityType === "copyrights") {
        const item = updatedCopyrights.find((c) => c.id === id);
        if (item) {
          const oldStatus = item.status;
          const statusValue = (targetStatus === "Approved" ? "Registered" : targetStatus) as any;
          const updated: IP_Copyright = { ...item, status: statusValue };
          updatedCopyrights = updatedCopyrights.map((c) => (c.id === id ? updated : c));
          saveCopyrightToFirestore(updated).catch((err) => console.warn("[Firestore] Bulk copyright update err:", err));

          const curVer = getRecordCurrentVersion(id);
          const nextVer = curVer + 1;
          const ver: DataverseRecordVersion = {
            versionId: `ver-${id}-v${nextVer}-${Date.now()}`,
            recordId: id,
            recordIdentifier: item.registrationNumber,
            recordTitle: item.workTitle,
            entityType: "copyrights",
            actionType: "UPDATE",
            ipCategory: "Copyright",
            versionNumber: nextVer,
            timestamp: timeStr,
            author: "Akindewum (Bulk Orchestrator)",
            changeSummary: comment,
            snapshot: updated,
            changedFields: [{ fieldName: "status", oldValue: oldStatus, newValue: statusValue }],
            isCurrent: true,
          };
          newVersions.push(ver);
          saveAuditLogToFirestore(ver).catch((err) => console.warn("[Firestore] Audit save err:", err));
          count++;
        }
      }
    });

    setPatents(updatedPatents);
    setTrademarks(updatedTrademarks);
    setCopyrights(updatedCopyrights);
    setVersionHistory([...newVersions, ...versionHistory]);
    setSelectedRecordKeys(new Set());
    setShowBulkStatusModal(false);
    setBulkAuditComment("");
    showNotificationToast(
      `Successfully bulk updated ${count} IP records to '${targetStatus}' (Synced to Firestore & committed ${newVersions.length} Audit revisions)!`
    );
  };

  // Bulk Delete Executor
  const handleExecuteBulkDelete = () => {
    if (selectedRecordKeys.size === 0) return;
    const now = new Date();
    const timeStr = `${now.toISOString().split("T")[0]} ${now.toTimeString().split(" ")[0]}`;

    let updatedPatents = [...patents];
    let updatedTrademarks = [...trademarks];
    let updatedCopyrights = [...copyrights];
    const newVersions: DataverseRecordVersion[] = [];

    let count = 0;

    selectedRecordKeys.forEach((key) => {
      const [entityType, id] = key.split(":");
      if (entityType === "patents") {
        const item = updatedPatents.find((p) => p.id === id);
        if (item) {
          updatedPatents = updatedPatents.filter((p) => p.id !== id);
          deletePatentFromFirestore(id).catch((err) => console.warn("[Firestore] Bulk delete patent err:", err));
          const ver: DataverseRecordVersion = {
            versionId: `ver-del-${id}-${Date.now()}`,
            recordId: id,
            recordIdentifier: item.patentNumber,
            recordTitle: item.title,
            entityType: "patents",
            actionType: "DELETE",
            ipCategory: "Patent",
            versionNumber: getRecordCurrentVersion(id) + 1,
            timestamp: timeStr,
            author: "Akindewum (Bulk Orchestrator)",
            changeSummary: `Bulk deleted patent ${item.patentNumber} (${item.title})`,
            snapshot: item,
            changedFields: [{ fieldName: "State", oldValue: "Active", newValue: "Purged / Deleted" }],
            isCurrent: false,
          };
          newVersions.push(ver);
          saveAuditLogToFirestore(ver).catch((err) => console.warn("[Firestore] Audit save err:", err));
          count++;
        }
      } else if (entityType === "trademarks") {
        const item = updatedTrademarks.find((t) => t.id === id);
        if (item) {
          updatedTrademarks = updatedTrademarks.filter((t) => t.id !== id);
          deleteTrademarkFromFirestore(id).catch((err) => console.warn("[Firestore] Bulk delete trademark err:", err));
          const ver: DataverseRecordVersion = {
            versionId: `ver-del-${id}-${Date.now()}`,
            recordId: id,
            recordIdentifier: item.trademarkNumber,
            recordTitle: item.markName,
            entityType: "trademarks",
            actionType: "DELETE",
            ipCategory: "Trademark",
            versionNumber: getRecordCurrentVersion(id) + 1,
            timestamp: timeStr,
            author: "Akindewum (Bulk Orchestrator)",
            changeSummary: `Bulk deleted trademark ${item.trademarkNumber} (${item.markName})`,
            snapshot: item,
            changedFields: [{ fieldName: "State", oldValue: "Active", newValue: "Purged / Deleted" }],
            isCurrent: false,
          };
          newVersions.push(ver);
          saveAuditLogToFirestore(ver).catch((err) => console.warn("[Firestore] Audit save err:", err));
          count++;
        }
      } else if (entityType === "copyrights") {
        const item = updatedCopyrights.find((c) => c.id === id);
        if (item) {
          updatedCopyrights = updatedCopyrights.filter((c) => c.id !== id);
          deleteCopyrightFromFirestore(id).catch((err) => console.warn("[Firestore] Bulk delete copyright err:", err));
          const ver: DataverseRecordVersion = {
            versionId: `ver-del-${id}-${Date.now()}`,
            recordId: id,
            recordIdentifier: item.registrationNumber,
            recordTitle: item.workTitle,
            entityType: "copyrights",
            actionType: "DELETE",
            ipCategory: "Copyright",
            versionNumber: getRecordCurrentVersion(id) + 1,
            timestamp: timeStr,
            author: "Akindewum (Bulk Orchestrator)",
            changeSummary: `Bulk deleted copyright ${item.registrationNumber} (${item.workTitle})`,
            snapshot: item,
            changedFields: [{ fieldName: "State", oldValue: "Active", newValue: "Purged / Deleted" }],
            isCurrent: false,
          };
          newVersions.push(ver);
          saveAuditLogToFirestore(ver).catch((err) => console.warn("[Firestore] Audit save err:", err));
          count++;
        }
      }
    });

    setPatents(updatedPatents);
    setTrademarks(updatedTrademarks);
    setCopyrights(updatedCopyrights);
    setVersionHistory([...newVersions, ...versionHistory]);
    setSelectedRecordKeys(new Set());
    setShowBulkDeleteModal(false);
    showNotificationToast(`Successfully bulk purged ${count} IP records and recorded tombstone revisions in Audit Trail.`);
  };

  // Bulk Export CSV of selected records
  const handleBulkExportCSV = () => {
    if (selectedRecordKeys.size === 0) return;
    const recordsToExport: any[] = [];
    selectedRecordKeys.forEach((key) => {
      const [entityType, id] = key.split(":");
      if (entityType === "patents") {
        const p = patents.find((item) => item.id === id);
        if (p) recordsToExport.push({ ...p, Entity_Type: "Patent" });
      } else if (entityType === "trademarks") {
        const t = trademarks.find((item) => item.id === id);
        if (t) recordsToExport.push({ ...t, Entity_Type: "Trademark" });
      } else if (entityType === "copyrights") {
        const c = copyrights.find((item) => item.id === id);
        if (c) recordsToExport.push({ ...c, Entity_Type: "Copyright" });
      }
    });
    exportToCSV("Dataverse_Selected_IP_Records_Export", recordsToExport);
    showNotificationToast(`Exported ${recordsToExport.length} selected IP records to CSV.`);
  };

  const totalCurrentEntityCount =
    activeEntityTab === "all"
      ? patents.length + trademarks.length + copyrights.length
      : activeEntityTab === "patents"
      ? patents.length
      : activeEntityTab === "trademarks"
      ? trademarks.length
      : activeEntityTab === "copyrights"
      ? copyrights.length
      : versionHistory.length;

  const filteredCurrentEntityCount =
    activeEntityTab === "all"
      ? unifiedAssets.length
      : activeEntityTab === "patents"
      ? filteredPatents.length
      : activeEntityTab === "trademarks"
      ? filteredTrademarks.length
      : activeEntityTab === "copyrights"
      ? filteredCopyrights.length
      : filteredAuditVersions.length;

  const handleResetFilters = () => {
    setFilters({
      searchQuery: "",
      status: "ALL",
      owner: "ALL",
      jurisdiction: "ALL",
      filingYear: "ALL",
      confidentiality: "ALL",
    });
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1c081e] border border-[#8B0000] text-white p-4 rounded-xl shadow-2xl flex items-center gap-3 animate-fade-in max-w-md">
          <div className="p-2 rounded-lg bg-[#8B0000] text-white">
            <CheckCircle2 className="w-5 h-5 text-emerald-300" />
          </div>
          <div className="text-xs">
            <div className="font-bold text-amber-200">Dataverse Version Ledger</div>
            <p className="text-gray-200 mt-0.5">{notification.message}</p>
          </div>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#290d21] via-[#3a102b] to-[#1a0718] border border-[#521c40] rounded-xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#8B0000] text-white border border-[#ad2134] shadow-lg">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                Dataverse Schema Builder & Unified IP Asset Hub
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#8B0000] text-white px-2 py-0.5 rounded border border-[#a82537]">
                Global Search & Bulk Actions Enabled
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Simultaneous cross-category search across Patents, Trademarks & Copyrights, with multi-record bulk status updates, immutable audit trails, and offline IndexedDB persistence.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              title={theme === "dark" ? "Switch to High-Contrast Light Mode" : "Switch to Dark Mode"}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#341233] hover:bg-[#8B0000] text-amber-200 hover:text-white border border-[#521c40] transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              {theme === "dark" ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-rose-300" />}
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </button>
          )}

          <button
            onClick={handleGenerateSchema}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#722F37] hover:bg-[#8f3a47] text-white border border-[#9c3947] transition-all flex items-center gap-1.5 shadow-md disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                <span>Architecting Dataverse Schema...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Generate Solution XML</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Global Search & Multi-Dimensional Filter Bar Component */}
      <DataverseGlobalSearchFilterBar
        filters={filters}
        onFilterChange={setFilters}
        onResetFilters={handleResetFilters}
        totalRecordsCount={totalCurrentEntityCount}
        filteredRecordsCount={filteredCurrentEntityCount}
        activeEntityTab={activeEntityTab}
        onTabChange={setActiveEntityTab}
        availableOwners={availableOwners}
        availableStatuses={availableStatuses}
        availableJurisdictions={availableJurisdictions}
        availableYears={availableYears}
        patentMatchCount={filteredPatents.length}
        trademarkMatchCount={filteredTrademarks.length}
        copyrightMatchCount={filteredCopyrights.length}
        totalAssetsMatchCount={filteredPatents.length + filteredTrademarks.length + filteredCopyrights.length}
      />

      {/* Floating / Sticky Bulk Action Command Bar when records are selected */}
      {selectedRecordKeys.size > 0 && (
        <div className="bg-gradient-to-r from-[#380e29] via-[#4d1334] to-[#250920] border-2 border-[#8B0000] rounded-xl p-4 shadow-2xl space-y-3 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-[#8B0000] text-white rounded-lg shadow-sm">
                <CheckSquare className="w-4 h-4 text-amber-200" />
              </div>
              <div>
                <span className="text-xs font-bold text-white">
                  Bulk Actions: <span className="text-amber-300 font-mono text-sm">{selectedRecordKeys.size}</span> records selected
                </span>
                <p className="text-[11px] text-rose-200">
                  Execute mass status updates, purge records, or export selected batch to CSV.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleBulkExportCSV}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#2a0e28] hover:bg-[#3f153a] text-white border border-[#5a1c43] transition-colors flex items-center gap-1 cursor-pointer"
                title="Export selected records to CSV"
              >
                <Download className="w-3.5 h-3.5 text-sky-300" />
                <span>Export Selected</span>
              </button>

              <button
                onClick={() => setShowBulkDeleteModal(true)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-950/80 hover:bg-rose-900 text-rose-200 hover:text-white border border-rose-800 transition-colors flex items-center gap-1 cursor-pointer"
                title="Bulk delete selected records"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-300" />
                <span>Bulk Delete</span>
              </button>

              <button
                onClick={handleClearSelection}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1a081a] hover:bg-[#2c0f2b] text-gray-300 hover:text-white border border-[#441835] transition-colors cursor-pointer"
              >
                Deselect All
              </button>
            </div>
          </div>

          {/* Bulk Status Update Controls */}
          <div className="pt-2 border-t border-[#5a1c43]/60 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-[#ffd2de] flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-rose-400" />
                Quick Status:
              </span>
              <button
                onClick={() => handleExecuteBulkStatusUpdate("Approved", "Bulk marked status as 'Approved'")}
                className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 hover:bg-emerald-900 hover:text-white border border-emerald-700 font-semibold transition-all cursor-pointer"
              >
                Mark Approved / Granted
              </button>
              <button
                onClick={() => handleExecuteBulkStatusUpdate("Pending", "Bulk marked status as 'Pending'")}
                className="px-2.5 py-1 rounded bg-amber-950 text-amber-300 hover:bg-amber-900 hover:text-white border border-amber-700 font-semibold transition-all cursor-pointer"
              >
                Mark Pending
              </button>
              <button
                onClick={() => handleExecuteBulkStatusUpdate("Expired", "Bulk marked status as 'Expired'")}
                className="px-2.5 py-1 rounded bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700 font-semibold transition-all cursor-pointer"
              >
                Mark Expired
              </button>
              <button
                onClick={() => handleExecuteBulkStatusUpdate("Renewed", "Bulk marked status as 'Renewed'")}
                className="px-2.5 py-1 rounded bg-cyan-950 text-cyan-300 hover:bg-cyan-900 hover:text-white border border-cyan-700 font-semibold transition-all cursor-pointer"
              >
                Mark Renewed
              </button>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={bulkTargetStatus}
                onChange={(e) => setBulkTargetStatus(e.target.value)}
                className="bg-[#240e25] border border-[#5a1c43] text-white rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-[#8B0000]"
              >
                <option value="Approved">Approved / Granted</option>
                <option value="Registered">Registered</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Expired">Expired</option>
                <option value="Renewed">Renewed</option>
                <option value="Abandoned">Abandoned</option>
                <option value="Restricted">Restricted</option>
              </select>

              <button
                onClick={() => setShowBulkStatusModal(true)}
                className="px-3 py-1 rounded-lg font-bold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-all shadow-md cursor-pointer flex items-center gap-1"
              >
                <FileCheck className="w-3.5 h-3.5 text-amber-200" />
                <span>Apply Status with Audit Reason...</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Entity Selection & Management Container */}
      <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3b152e] pb-3">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveEntityTab("all")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${
                activeEntityTab === "all"
                  ? "bg-[#8B0000] text-white border-[#b01e30] shadow-md ring-1 ring-white/30"
                  : "bg-[#250d27] text-[#c78297] border-[#441738] hover:bg-[#341236]"
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-amber-300" />
              <span>All Assets (Unified)</span>
              <span className="text-[10px] bg-black/40 px-1.5 py-0.2 rounded font-mono">
                {unifiedAssets.length}/{patents.length + trademarks.length + copyrights.length}
              </span>
            </button>

            <button
              onClick={() => setActiveEntityTab("patents")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${
                activeEntityTab === "patents"
                  ? "bg-[#8B0000] text-white border-[#b01e30] shadow-md"
                  : "bg-[#250d27] text-[#c78297] border-[#441738] hover:bg-[#341236]"
              }`}
            >
              <span>IP_Patent</span>
              <span className="text-[10px] bg-black/40 px-1.5 py-0.2 rounded font-mono">
                {filteredPatents.length}/{patents.length}
              </span>
            </button>

            <button
              onClick={() => setActiveEntityTab("trademarks")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${
                activeEntityTab === "trademarks"
                  ? "bg-[#8B0000] text-white border-[#b01e30] shadow-md"
                  : "bg-[#250d27] text-[#c78297] border-[#441738] hover:bg-[#341236]"
              }`}
            >
              <span>IP_Trademark</span>
              <span className="text-[10px] bg-black/40 px-1.5 py-0.2 rounded font-mono">
                {filteredTrademarks.length}/{trademarks.length}
              </span>
            </button>

            <button
              onClick={() => setActiveEntityTab("copyrights")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${
                activeEntityTab === "copyrights"
                  ? "bg-[#8B0000] text-white border-[#b01e30] shadow-md"
                  : "bg-[#250d27] text-[#c78297] border-[#441738] hover:bg-[#341236]"
              }`}
            >
              <span>IP_Copyright</span>
              <span className="text-[10px] bg-black/40 px-1.5 py-0.2 rounded font-mono">
                {filteredCopyrights.length}/{copyrights.length}
              </span>
            </button>

            <button
              onClick={() => setActiveEntityTab("auditLedger")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${
                activeEntityTab === "auditLedger"
                  ? "bg-[#722F37] text-white border-[#b81d2f] shadow-md"
                  : "bg-[#250d27] text-[#d69fb2] border-[#441738] hover:bg-[#341236]"
              }`}
            >
              <History className="w-3.5 h-3.5 text-amber-300" />
              <span>Audit Trail</span>
              <span className="text-[10px] bg-amber-950 text-amber-200 px-1.5 py-0.2 rounded font-mono border border-amber-700">
                {filteredAuditVersions.length}/{versionHistory.length}
              </span>
            </button>
          </div>

          {/* Actions: Add Record, Import CSV & Export CSV */}
          <div className="flex items-center gap-2">
            {activeEntityTab !== "auditLedger" && (
              <>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#8B0000] text-white hover:bg-[#a60505] transition-colors shadow-md cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Record</span>
                </button>
                <button
                  onClick={() => setShowCsvImportModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#321235] hover:bg-[#8B0000] text-rose-200 hover:text-white border border-[#591d45] transition-colors shadow-sm cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Import CSV</span>
                </button>
              </>
            )}
            <button
              onClick={handleGeneratePortfolioPDF}
              disabled={isGeneratingPdf}
              id="btn-dataverse-summary-pdf"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#8B0000] hover:bg-[#a60505] text-white transition-all shadow-md cursor-pointer disabled:opacity-50"
              title="Generate comprehensive, multi-page PDF summary report of the current Dataverse IP Portfolio"
            >
              {isGeneratingPdf ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 animate-pulse" />
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <FileDown className="w-3.5 h-3.5 text-amber-300" />
                  <span>Summary PDF Report</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                if (activeEntityTab === "all") exportToCSV("IP_All_Portfolio_Export", unifiedAssets);
                else if (activeEntityTab === "patents") exportToCSV("IP_Patent_Export", filteredPatents);
                else if (activeEntityTab === "trademarks") exportToCSV("IP_Trademark_Export", filteredTrademarks);
                else if (activeEntityTab === "copyrights") exportToCSV("IP_Copyright_Export", filteredCopyrights);
                else exportToCSV("Dataverse_Version_Ledger_Export", filteredAuditVersions);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2a102a] text-white hover:bg-[#3d163d] border border-[#521c40] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV ({filteredCurrentEntityCount})</span>
            </button>
          </div>
        </div>

        {/* Dataverse Records Table / Unified View / Audit Trail Module */}
        <div className="overflow-x-auto">
          {/* 1. ALL ASSETS (UNIFIED CROSS-CATEGORY VIEW) */}
          {activeEntityTab === "all" && (
            <table className="w-full text-left text-xs text-gray-200">
              <thead className="bg-[#240e25] text-[#d69fb2] uppercase text-[10px] tracking-wider border-b border-[#4d1a3b]">
                <tr>
                  <th className="p-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={unifiedAssets.length > 0 && unifiedAssets.every((item) => selectedRecordKeys.has(`${item.entityType}:${item.id}`))}
                      onChange={handleSelectAllCurrentTab}
                      className="rounded accent-[#8B0000] cursor-pointer"
                      title="Select / Deselect all in unified view"
                    />
                  </th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Identifier</th>
                  <th className="p-3">Title / Mark Name</th>
                  <th className="p-3">Specifications</th>
                  <th className="p-3">Jurisdiction</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Filing / Reg Date</th>
                  <th className="p-3">Version</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#341128]">
                {unifiedAssets.map((asset) => {
                  const key = `${asset.entityType}:${asset.id}`;
                  const isSelected = selectedRecordKeys.has(key);
                  const currentVer = getRecordCurrentVersion(asset.id);
                  const histCount = getRecordHistory(asset.id).length;

                  return (
                    <tr
                      key={key}
                      className={`transition-colors group ${
                        isSelected ? "bg-[#381132]" : "hover:bg-[#230d24]"
                      }`}
                    >
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectRecord(asset.id, asset.entityType)}
                          className="rounded accent-[#8B0000] cursor-pointer"
                        />
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            asset.ipCategory === "Patent"
                              ? "bg-[#8B0000]/80 text-rose-100 border-[#b81d2f]"
                              : asset.ipCategory === "Trademark"
                              ? "bg-purple-950 text-purple-200 border-purple-800"
                              : "bg-rose-950 text-rose-200 border-rose-800"
                          }`}
                        >
                          {asset.ipCategory}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-bold text-rose-300 whitespace-nowrap">
                        {asset.identifier}
                      </td>
                      <td className="p-3 font-semibold text-white max-w-xs truncate" title={asset.title}>
                        {asset.title}
                      </td>
                      <td className="p-3 text-gray-300 max-w-xs truncate" title={asset.details}>
                        {asset.details}
                      </td>
                      <td className="p-3">{asset.jurisdiction}</td>
                      <td className="p-3 whitespace-nowrap">
                        <StatusBadge status={asset.status} />
                      </td>
                      <td className="p-3 whitespace-nowrap text-gray-400">{asset.date}</td>
                      <td className="p-3 whitespace-nowrap">
                        <button
                          onClick={() => handleOpenHistory(asset.id, asset.identifier, asset.title, asset.entityType)}
                          className="flex items-center gap-1 text-[10px] font-mono font-bold text-rose-200 bg-[#341233] hover:bg-[#8B0000] hover:text-white px-2 py-0.5 rounded border border-[#521c40] transition-colors cursor-pointer"
                          title="Click to view full revision history & rollback options"
                        >
                          <History className="w-2.5 h-2.5" />
                          <span>v{currentVer}</span>
                          <span className="text-[9px] text-gray-400">({histCount} logs)</span>
                        </button>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(asset.rawRecord, asset.entityType)}
                            className="p-1.5 rounded bg-[#2e132e] hover:bg-[#8B0000] text-gray-300 hover:text-white transition-colors cursor-pointer"
                            title="Edit Record & Commit Revision"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenHistory(asset.id, asset.identifier, asset.title, asset.entityType)}
                            className="p-1.5 rounded bg-[#2e132e] hover:bg-[#722F37] text-gray-300 hover:text-white transition-colors cursor-pointer"
                            title="Open Version History & Rollback Modal"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                          </button>
                          <button
                            onClick={() => {
                              if (asset.entityType === "patents") handleDeletePatent(asset.id);
                              else if (asset.entityType === "trademarks") handleDeleteTrademark(asset.id);
                              else handleDeleteCopyright(asset.id);
                            }}
                            className="p-1.5 rounded bg-[#2e132e] hover:bg-rose-900 text-gray-400 hover:text-white transition-colors cursor-pointer"
                            title="Delete IP Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* 2. PATENTS TABLE */}
          {activeEntityTab === "patents" && (
            <table className="w-full text-left text-xs text-gray-200">
              <thead className="bg-[#240e25] text-[#d69fb2] uppercase text-[10px] tracking-wider border-b border-[#4d1a3b]">
                <tr>
                  <th className="p-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={filteredPatents.length > 0 && filteredPatents.every((p) => selectedRecordKeys.has(`patents:${p.id}`))}
                      onChange={handleSelectAllCurrentTab}
                      className="rounded accent-[#8B0000] cursor-pointer"
                      title="Select / Deselect all patents"
                    />
                  </th>
                  <th className="p-3">Patent Number</th>
                  <th className="p-3">Title</th>
                  <th className="p-3">Jurisdiction</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Filing Date</th>
                  <th className="p-3">Renewal Due</th>
                  <th className="p-3">Version</th>
                  <th className="p-3 text-right">Actions & History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#341128]">
                {filteredPatents.map((p) => {
                  const key = `patents:${p.id}`;
                  const isSelected = selectedRecordKeys.has(key);
                  const currentVer = getRecordCurrentVersion(p.id);
                  const histCount = getRecordHistory(p.id).length;

                  return (
                    <tr
                      key={p.id}
                      className={`transition-colors group ${
                        isSelected ? "bg-[#381132]" : "hover:bg-[#230d24]"
                      }`}
                    >
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectRecord(p.id, "patents")}
                          className="rounded accent-[#8B0000] cursor-pointer"
                        />
                      </td>
                      <td className="p-3 font-mono font-bold text-rose-300">{p.patentNumber}</td>
                      <td className="p-3 font-semibold text-white max-w-xs">
                        <div className="truncate" title={p.title}>{p.title}</div>
                        {(p.ipcCode || p.naceCode) && (
                          <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
                            {p.ipcCode && (
                              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#361133] text-rose-300 border border-[#591d45] font-semibold" title={`IPC: ${p.ipcCode}`}>
                                IPC: {p.ipcCode}
                              </span>
                            )}
                            {p.naceCode && (
                              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#102434] text-cyan-300 border border-[#1b3d56] font-semibold" title={`NACE: ${p.naceCode}`}>
                                NACE: {p.naceCode}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="p-3">{p.jurisdiction}</td>
                      <td className="p-3">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="p-3 whitespace-nowrap text-gray-400">{p.filingDate}</td>
                      <td className="p-3 whitespace-nowrap font-semibold text-amber-300">{p.renewalDueDate}</td>
                      <td className="p-3 whitespace-nowrap">
                        <button
                          onClick={() => handleOpenHistory(p.id, p.patentNumber, p.title, "patents")}
                          className="flex items-center gap-1 text-[10px] font-mono font-bold text-rose-200 bg-[#341233] hover:bg-[#8B0000] hover:text-white px-2 py-0.5 rounded border border-[#521c40] transition-colors cursor-pointer"
                          title="Click to view full revision history & rollback options"
                        >
                          <History className="w-2.5 h-2.5" />
                          <span>v{currentVer}</span>
                          <span className="text-[9px] text-gray-400">({histCount} logs)</span>
                        </button>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(p, "patents")}
                            className="p-1.5 rounded bg-[#2e132e] hover:bg-[#8B0000] text-gray-300 hover:text-white transition-colors cursor-pointer"
                            title="Edit Patent Record & Commit Revision"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenHistory(p.id, p.patentNumber, p.title, "patents")}
                            className="p-1.5 rounded bg-[#2e132e] hover:bg-[#722F37] text-gray-300 hover:text-white transition-colors cursor-pointer"
                            title="Open Version History & Rollback Modal"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                          </button>
                          <button
                            onClick={() => handleDeletePatent(p.id)}
                            className="p-1.5 rounded bg-[#2e132e] hover:bg-rose-900 text-gray-400 hover:text-white transition-colors cursor-pointer"
                            title="Delete Patent record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* 3. TRADEMARKS TABLE */}
          {activeEntityTab === "trademarks" && (
            <table className="w-full text-left text-xs text-gray-200">
              <thead className="bg-[#240e25] text-[#d69fb2] uppercase text-[10px] tracking-wider border-b border-[#4d1a3b]">
                <tr>
                  <th className="p-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={filteredTrademarks.length > 0 && filteredTrademarks.every((t) => selectedRecordKeys.has(`trademarks:${t.id}`))}
                      onChange={handleSelectAllCurrentTab}
                      className="rounded accent-[#8B0000] cursor-pointer"
                      title="Select / Deselect all trademarks"
                    />
                  </th>
                  <th className="p-3">Trademark No</th>
                  <th className="p-3">Mark Name</th>
                  <th className="p-3">Nice Class</th>
                  <th className="p-3">Jurisdiction</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Filing Date</th>
                  <th className="p-3">Version</th>
                  <th className="p-3 text-right">Actions & History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#341128]">
                {filteredTrademarks.map((t) => {
                  const key = `trademarks:${t.id}`;
                  const isSelected = selectedRecordKeys.has(key);
                  const currentVer = getRecordCurrentVersion(t.id);
                  const histCount = getRecordHistory(t.id).length;

                  return (
                    <tr
                      key={t.id}
                      className={`transition-colors group ${
                        isSelected ? "bg-[#381132]" : "hover:bg-[#230d24]"
                      }`}
                    >
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectRecord(t.id, "trademarks")}
                          className="rounded accent-[#8B0000] cursor-pointer"
                        />
                      </td>
                      <td className="p-3 font-mono font-bold text-purple-300">{t.trademarkNumber}</td>
                      <td className="p-3 font-bold text-white">{t.markName}</td>
                      <td className="p-3 text-gray-300 max-w-xs truncate" title={t.class}>
                        {t.class}
                      </td>
                      <td className="p-3">{t.jurisdiction}</td>
                      <td className="p-3">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="p-3 whitespace-nowrap text-gray-400">{t.filingDate}</td>
                      <td className="p-3 whitespace-nowrap">
                        <button
                          onClick={() => handleOpenHistory(t.id, t.trademarkNumber, t.markName, "trademarks")}
                          className="flex items-center gap-1 text-[10px] font-mono font-bold text-purple-200 bg-[#341233] hover:bg-[#8B0000] hover:text-white px-2 py-0.5 rounded border border-[#521c40] transition-colors cursor-pointer"
                          title="Click to view full revision history & rollback options"
                        >
                          <History className="w-2.5 h-2.5" />
                          <span>v{currentVer}</span>
                          <span className="text-[9px] text-gray-400">({histCount} logs)</span>
                        </button>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(t, "trademarks")}
                            className="p-1.5 rounded bg-[#2e132e] hover:bg-[#8B0000] text-gray-300 hover:text-white transition-colors cursor-pointer"
                            title="Edit Trademark Record & Commit Revision"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenHistory(t.id, t.trademarkNumber, t.markName, "trademarks")}
                            className="p-1.5 rounded bg-[#2e132e] hover:bg-[#722F37] text-gray-300 hover:text-white transition-colors cursor-pointer"
                            title="Open Version History & Rollback Modal"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                          </button>
                          <button
                            onClick={() => handleDeleteTrademark(t.id)}
                            className="p-1.5 rounded bg-[#2e132e] hover:bg-rose-900 text-gray-400 hover:text-white transition-colors cursor-pointer"
                            title="Delete Trademark record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* 4. COPYRIGHTS TABLE */}
          {activeEntityTab === "copyrights" && (
            <table className="w-full text-left text-xs text-gray-200">
              <thead className="bg-[#240e25] text-[#d69fb2] uppercase text-[10px] tracking-wider border-b border-[#4d1a3b]">
                <tr>
                  <th className="p-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={filteredCopyrights.length > 0 && filteredCopyrights.every((c) => selectedRecordKeys.has(`copyrights:${c.id}`))}
                      onChange={handleSelectAllCurrentTab}
                      className="rounded accent-[#8B0000] cursor-pointer"
                      title="Select / Deselect all copyrights"
                    />
                  </th>
                  <th className="p-3">Registration No</th>
                  <th className="p-3">Work Title</th>
                  <th className="p-3">Author / Creator</th>
                  <th className="p-3">Jurisdiction</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Version</th>
                  <th className="p-3 text-right">Actions & History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#341128]">
                {filteredCopyrights.map((c) => {
                  const key = `copyrights:${c.id}`;
                  const isSelected = selectedRecordKeys.has(key);
                  const currentVer = getRecordCurrentVersion(c.id);
                  const histCount = getRecordHistory(c.id).length;

                  return (
                    <tr
                      key={c.id}
                      className={`transition-colors group ${
                        isSelected ? "bg-[#381132]" : "hover:bg-[#230d24]"
                      }`}
                    >
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectRecord(c.id, "copyrights")}
                          className="rounded accent-[#8B0000] cursor-pointer"
                        />
                      </td>
                      <td className="p-3 font-mono font-bold text-rose-300">{c.registrationNumber}</td>
                      <td className="p-3 font-semibold text-white max-w-xs truncate" title={c.workTitle}>
                        {c.workTitle}
                      </td>
                      <td className="p-3 text-gray-300">{c.author}</td>
                      <td className="p-3">{c.jurisdiction}</td>
                      <td className="p-3">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <button
                          onClick={() => handleOpenHistory(c.id, c.registrationNumber, c.workTitle, "copyrights")}
                          className="flex items-center gap-1 text-[10px] font-mono font-bold text-rose-200 bg-[#341233] hover:bg-[#8B0000] hover:text-white px-2 py-0.5 rounded border border-[#521c40] transition-colors cursor-pointer"
                        >
                          <History className="w-2.5 h-2.5" />
                          <span>v{currentVer}</span>
                          <span className="text-[9px] text-gray-400">({histCount} logs)</span>
                        </button>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(c, "copyrights")}
                            className="p-1.5 rounded bg-[#2e132e] hover:bg-[#8B0000] text-gray-300 hover:text-white transition-colors cursor-pointer"
                            title="Edit Copyright Record & Commit Revision"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenHistory(c.id, c.registrationNumber, c.workTitle, "copyrights")}
                            className="p-1.5 rounded bg-[#2e132e] hover:bg-[#722F37] text-gray-300 hover:text-white transition-colors cursor-pointer"
                            title="Open Version History & Rollback Modal"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                          </button>
                          <button
                            onClick={() => handleDeleteCopyright(c.id)}
                            className="p-1.5 rounded bg-[#2e132e] hover:bg-rose-900 text-gray-400 hover:text-white transition-colors cursor-pointer"
                            title="Delete Copyright record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* 5. AUDIT TRAIL MODULE */}
          {activeEntityTab === "auditLedger" && (
            <AuditTrailModule
              versionHistory={versionHistory}
              onOpenHistoryModal={handleOpenHistory}
              isOnline={isOnline}
            />
          )}
        </div>
      </div>

      {/* Generated Schema Output if triggered */}
      {schemaSpec && (
        <div className="bg-[#190d1a] border border-[#521c40] rounded-xl p-5 shadow-xl space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#ffd2de] flex items-center gap-1.5 border-b border-[#3b152e] pb-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            Dataverse Entity XML & 100M+ Partition Blueprint
          </div>
          <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed bg-[#100511] p-4 rounded-lg border border-[#341128] max-h-80 overflow-y-auto custom-scrollbar">
            {schemaSpec}
          </div>
        </div>
      )}

      {/* Add Record Modal with Intelligent IP Category Suggestion */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-[#190a19] border border-[#521c40] rounded-2xl shadow-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-[#3b152e] pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-rose-400" />
                <span>
                  Add New {activeEntityTab === "patents" || activeEntityTab === "all" ? "Patent" : activeEntityTab === "trademarks" ? "Trademark" : "Copyright"} Record
                </span>
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#3b152e] text-rose-200">
                Dataverse v1
              </span>
            </div>

            {/* Smart IP Category Classifier Box */}
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#260e27] to-[#1d071d] border border-[#5d214a] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  Intelligent IP Category Auto-Classifier
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#8B0000] text-white border border-[#b81d2f]">
                  Pattern Matcher
                </span>
              </div>

              <div>
                <label className="block text-[11px] text-[#ffd2de] mb-1 font-medium">
                  Technical Abstract / Brand Concept / Work Description:
                </label>
                <textarea
                  rows={2}
                  value={inputDescription}
                  onChange={(e) => setInputDescription(e.target.value)}
                  placeholder="e.g. Distributed cryptographic hardware token with asynchronous consensus algorithm..."
                  className="w-full bg-[#160617] border border-[#48183a] rounded-lg p-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000] resize-none"
                />
              </div>

              {/* Dynamic Suggestion Card */}
              <div className="p-2.5 rounded-lg bg-[#140415] border border-[#3b152e] space-y-1.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-300 font-medium">Suggested Category:</span>
                    <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700">
                      {ipSuggestion.category}
                    </span>
                    <span className="text-[10px] text-amber-300 font-mono">
                      ({ipSuggestion.confidence}% Match)
                    </span>
                  </div>

                  {/* Switch button if user is on different tab */}
                  {((ipSuggestion.category === "Patent" && activeEntityTab !== "patents") ||
                    (ipSuggestion.category === "Trademark" && activeEntityTab !== "trademarks") ||
                    (ipSuggestion.category === "Copyright" && activeEntityTab !== "copyrights")) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (ipSuggestion.category === "Patent") setActiveEntityTab("patents");
                        else if (ipSuggestion.category === "Trademark") setActiveEntityTab("trademarks");
                        else if (ipSuggestion.category === "Copyright") setActiveEntityTab("copyrights");
                      }}
                      className="text-[10px] font-semibold text-rose-300 hover:text-white bg-[#3b152e] hover:bg-[#8B0000] px-2 py-0.5 rounded border border-[#5d214a] transition-all cursor-pointer flex items-center gap-1"
                    >
                      <span>Switch to {ipSuggestion.category} form</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>

                <p className="text-[10px] text-gray-300 leading-snug">
                  {ipSuggestion.rationale}
                </p>

                {ipSuggestion.matchedKeywords.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                    <span className="text-[9px] uppercase font-bold text-gray-400">Keywords:</span>
                    {ipSuggestion.matchedKeywords.map((kw, i) => (
                      <span
                        key={i}
                        className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#2e102e] text-rose-200 border border-[#48183a]"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <form onSubmit={handleAddRecord} className="space-y-3 text-xs">
              {activeEntityTab === "patents" && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">Patent Number:</label>
                      <input
                        type="text"
                        required
                        value={newPatent.patentNumber}
                        onChange={(e) => setNewPatent({ ...newPatent, patentNumber: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">Jurisdiction:</label>
                      <input
                        type="text"
                        required
                        value={newPatent.jurisdiction}
                        onChange={(e) => setNewPatent({ ...newPatent, jurisdiction: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1 font-medium">Invention Title:</label>
                    <input
                      type="text"
                      required
                      value={newPatent.title}
                      onChange={(e) => setNewPatent({ ...newPatent, title: e.target.value })}
                      className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-gray-300 font-medium">Patent Abstract / Technical Description:</label>
                      <button
                        type="button"
                        onClick={handleTriggerAutoClassify}
                        disabled={isAutoClassifyingPatent}
                        className="flex items-center gap-1 px-2.5 py-1 rounded bg-gradient-to-r from-amber-600 to-[#8B0000] hover:from-amber-500 hover:to-[#a60505] text-white font-bold text-[10px] shadow transition-all cursor-pointer"
                      >
                        <Sparkles className={`w-3 h-3 text-amber-200 ${isAutoClassifyingPatent ? "animate-spin" : ""}`} />
                        <span>{isAutoClassifyingPatent ? "AI Auto-Classifying..." : "AI Auto-Classify (IPC & NACE)"}</span>
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Enter technical invention summary to generate automatic IPC and NACE classifications..."
                      value={newPatent.abstract || ""}
                      onChange={(e) => setNewPatent({ ...newPatent, abstract: e.target.value })}
                      className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white placeholder-gray-500"
                    />
                  </div>

                  {/* AI Auto-Classification Suggestion Panel */}
                  {patentClassificationResult && (
                    <div className="p-3 rounded-xl bg-gradient-to-br from-[#2a0e28] to-[#1a061b] border border-amber-500/50 shadow-lg space-y-2 animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                          <span>AI Classification Suggestions</span>
                        </div>
                        <span className="text-[10px] font-mono text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-800">
                          {patentClassificationResult.primaryIPC.relevance}% Confidence
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                        <div className="p-2 rounded-lg bg-[#19061a] border border-[#48183a] space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-bold text-rose-300">Suggested IPC Code</span>
                            <span className="font-mono font-bold text-amber-300">{patentClassificationResult.primaryIPC.code}</span>
                          </div>
                          <p className="text-gray-200 text-[10px] leading-tight font-medium">
                            {patentClassificationResult.primaryIPC.title}
                          </p>
                          <p className="text-gray-400 text-[9px] italic">
                            {patentClassificationResult.primaryIPC.rationale}
                          </p>
                        </div>

                        <div className="p-2 rounded-lg bg-[#19061a] border border-[#48183a] space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-bold text-cyan-300">Suggested NACE Sector</span>
                            <span className="font-mono font-bold text-amber-300">{patentClassificationResult.primaryNACE.code}</span>
                          </div>
                          <p className="text-gray-200 text-[10px] leading-tight font-medium">
                            {patentClassificationResult.primaryNACE.title} ({patentClassificationResult.primaryNACE.sector})
                          </p>
                          <p className="text-gray-400 text-[9px] italic">
                            {patentClassificationResult.primaryNACE.rationale}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-[#48183a]/60">
                        <span className="text-[10px] text-gray-400">
                          Alternative IPCs:{" "}
                          {patentClassificationResult.allIPC.slice(1, 3).map((alt) => (
                            <button
                              key={alt.code}
                              type="button"
                              onClick={() => handleApplyClassifyCode(alt.code, newPatent.naceCode || "J62.01")}
                              className="ml-1 text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#331131] hover:bg-[#8B0000] text-rose-200 border border-[#521c40] cursor-pointer"
                            >
                              {alt.code}
                            </button>
                          ))}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleApplyClassifyCode(
                              patentClassificationResult.primaryIPC.code,
                              patentClassificationResult.primaryNACE.code
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-[10px] shadow flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3 text-emerald-200" />
                          <span>Apply Recommended Codes</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">IPC Classification Code:</label>
                      <input
                        type="text"
                        placeholder="e.g. G06F 21/64"
                        value={newPatent.ipcCode || ""}
                        onChange={(e) => setNewPatent({ ...newPatent, ipcCode: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-rose-300 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">NACE Sector Code:</label>
                      <input
                        type="text"
                        placeholder="e.g. J62.01"
                        value={newPatent.naceCode || ""}
                        onChange={(e) => setNewPatent({ ...newPatent, naceCode: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-cyan-300 font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">Filing Date:</label>
                      <input
                        type="date"
                        required
                        value={newPatent.filingDate}
                        onChange={(e) => setNewPatent({ ...newPatent, filingDate: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">Renewal Due Date:</label>
                      <input
                        type="date"
                        required
                        value={newPatent.renewalDueDate}
                        onChange={(e) => setNewPatent({ ...newPatent, renewalDueDate: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">Owner Account:</label>
                      <input
                        type="text"
                        required
                        value={newPatent.ownerAccount}
                        onChange={(e) => setNewPatent({ ...newPatent, ownerAccount: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">Status:</label>
                      <select
                        value={newPatent.status}
                        onChange={(e) => setNewPatent({ ...newPatent, status: e.target.value as any })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                      >
                        <option value="Granted">Granted</option>
                        <option value="Pending">Pending</option>
                        <option value="Published">Published</option>
                        <option value="Expired">Expired</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {activeEntityTab === "trademarks" && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">Trademark Number:</label>
                      <input
                        type="text"
                        required
                        value={newTrademark.trademarkNumber}
                        onChange={(e) => setNewTrademark({ ...newTrademark, trademarkNumber: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">Mark Name:</label>
                      <input
                        type="text"
                        required
                        value={newTrademark.markName}
                        onChange={(e) => setNewTrademark({ ...newTrademark, markName: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white font-bold"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1 font-medium">Nice Classification (e.g. Class 42):</label>
                    <input
                      type="text"
                      required
                      value={newTrademark.class}
                      onChange={(e) => setNewTrademark({ ...newTrademark, class: e.target.value })}
                      className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">Filing Date:</label>
                      <input
                        type="date"
                        required
                        value={newTrademark.filingDate}
                        onChange={(e) => setNewTrademark({ ...newTrademark, filingDate: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">Renewal Due Date:</label>
                      <input
                        type="date"
                        required
                        value={newTrademark.renewalDueDate}
                        onChange={(e) => setNewTrademark({ ...newTrademark, renewalDueDate: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                      />
                    </div>
                  </div>
                </>
              )}

              {activeEntityTab === "copyrights" && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">Registration Number:</label>
                      <input
                        type="text"
                        required
                        value={newCopyright.registrationNumber}
                        onChange={(e) => setNewCopyright({ ...newCopyright, registrationNumber: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 mb-1 font-medium">Work Title:</label>
                      <input
                        type="text"
                        required
                        value={newCopyright.workTitle}
                        onChange={(e) => setNewCopyright({ ...newCopyright, workTitle: e.target.value })}
                        className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white font-bold"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1 font-medium">Author / Creator Guild:</label>
                    <input
                      type="text"
                      required
                      value={newCopyright.author}
                      onChange={(e) => setNewCopyright({ ...newCopyright, author: e.target.value })}
                      className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-[#3b152e]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#2e132e] text-gray-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#8B0000] hover:bg-[#a60505] text-white font-semibold shadow-md cursor-pointer"
                >
                  Save Record to Dataverse
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record History & Rollback Modal */}
      {historyModalTarget && (
        <DataverseRecordHistoryModal
          isOpen={!!historyModalTarget}
          onClose={() => setHistoryModalTarget(null)}
          recordIdentifier={historyModalTarget.recordIdentifier}
          recordTitle={historyModalTarget.recordTitle}
          entityType={historyModalTarget.entityType}
          historyList={getRecordHistory(historyModalTarget.recordId)}
          onRevert={handleRevertVersion}
        />
      )}

      {/* Record Edit Modal */}
      {editModalTarget && (
        <DataverseRecordEditModal
          isOpen={!!editModalTarget}
          onClose={() => setEditModalTarget(null)}
          entityType={editModalTarget.entityType}
          record={editModalTarget.record}
          onSave={handleSaveEdit}
        />
      )}

      {/* Bulk Status Update Reason Modal */}
      {showBulkStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md bg-[#190a19] border-2 border-[#8B0000] rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#3b152e] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-[#8B0000] text-white">
                  <FileCheck className="w-4 h-4 text-amber-200" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Bulk Status Update</h3>
                  <p className="text-[10px] text-rose-300">
                    Applying status change to {selectedRecordKeys.size} selected IP records
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#ffd2de] font-semibold mb-1">New Target Status:</label>
                <select
                  value={bulkTargetStatus}
                  onChange={(e) => setBulkTargetStatus(e.target.value)}
                  className="w-full bg-[#240e25] border border-[#521c40] rounded-lg p-2 text-white font-bold focus:outline-none focus:border-[#8B0000]"
                >
                  <option value="Approved">Approved / Granted</option>
                  <option value="Registered">Registered</option>
                  <option value="Pending">Pending</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Expired">Expired</option>
                  <option value="Renewed">Renewed</option>
                  <option value="Abandoned">Abandoned</option>
                  <option value="Restricted">Restricted</option>
                </select>
              </div>

              <div>
                <label className="block text-[#ffd2de] font-semibold mb-1">
                  Audit Reason / Legal Counsel Justification:
                </label>
                <textarea
                  rows={3}
                  value={bulkAuditComment}
                  onChange={(e) => setBulkAuditComment(e.target.value)}
                  placeholder="e.g. Approved en masse during Q3 portfolio audit and compliance verification."
                  className="w-full bg-[#160617] border border-[#48183a] rounded-lg p-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000] text-xs resize-none"
                />
              </div>

              <div className="p-2.5 rounded-lg bg-[#250b24] border border-[#521c40] text-[11px] text-rose-200">
                <span className="font-bold text-amber-300">Note:</span> This bulk operation will create {selectedRecordKeys.size} new immutable audit trail ledger entries and synchronize to Firestore instantly.
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#3b152e]">
              <button
                type="button"
                onClick={() => setShowBulkStatusModal(false)}
                className="px-3 py-1.5 rounded-lg bg-[#2e132e] text-gray-300 hover:text-white text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleExecuteBulkStatusUpdate(bulkTargetStatus, bulkAuditComment)}
                className="px-4 py-1.5 rounded-lg bg-[#8B0000] hover:bg-[#a60505] text-white text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                <span>Confirm & Apply to {selectedRecordKeys.size} Records</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {showBulkDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md bg-[#190a19] border-2 border-rose-800 rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center gap-3 border-b border-[#3b152e] pb-3">
              <div className="p-2.5 rounded-xl bg-rose-950 text-rose-300 border border-rose-700">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Purge {selectedRecordKeys.size} IP Records?</h3>
                <p className="text-[10px] text-rose-300">Permanent Dataverse deletion with tombstone audit logging</p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-gray-300">
              <p>
                Are you sure you want to permanently remove <span className="font-bold text-white">{selectedRecordKeys.size} selected IP records</span> from active Dataverse tables?
              </p>
              <div className="p-2.5 rounded-lg bg-rose-950/40 border border-rose-900/80 text-[11px] text-rose-200">
                A tombstone deletion entry will be preserved in the immutable Audit Trail for legal compliance and compliance auditing.
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#3b152e]">
              <button
                type="button"
                onClick={() => setShowBulkDeleteModal(false)}
                className="px-3 py-1.5 rounded-lg bg-[#2e132e] text-gray-300 hover:text-white text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteBulkDelete}
                className="px-4 py-1.5 rounded-lg bg-rose-800 hover:bg-rose-900 text-white text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-200" />
                <span>Permanently Purge {selectedRecordKeys.size} Records</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk CSV Portfolio Importer Modal */}
      {showCsvImportModal && (
        <CsvImportModal
          isOpen={showCsvImportModal}
          onClose={() => setShowCsvImportModal(false)}
          targetEntityType={activeEntityTab === "auditLedger" ? "patents" : activeEntityTab}
          onImportPatents={handleBulkImportPatents}
          onImportTrademarks={handleBulkImportTrademarks}
          onImportCopyrights={handleBulkImportCopyrights}
        />
      )}
    </div>
  );
};
