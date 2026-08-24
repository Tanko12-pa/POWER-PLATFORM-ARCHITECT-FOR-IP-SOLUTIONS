import React, { useState, useRef } from "react";
import {
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  X,
  FileText,
  HelpCircle,
  Database,
  ArrowRight,
} from "lucide-react";
import { IP_Patent, IP_Trademark, IP_Copyright } from "../../types";

export interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetEntityType: "patents" | "trademarks" | "copyrights";
  onImportPatents: (patents: IP_Patent[]) => void;
  onImportTrademarks: (trademarks: IP_Trademark[]) => void;
  onImportCopyrights: (copyrights: IP_Copyright[]) => void;
}

// Sample Templates
const PATENT_TEMPLATE_CSV = `Patent Number,Title,Jurisdiction,Status,Filing Date,Grant Date,Renewal Due Date,Owner Account,Confidentiality Level,Claims Count,Abstract
US-11928400-B2,Quantum-Resistant Ledger for IP Asset Provenance,USPTO,Granted,2024-03-15,2026-08-20,2027-08-20,Contoso Global Labs,Restricted,20,Cryptographic state machine ensuring tamper-proof ledger validation.
EP-3891044-A1,Asynchronous Consensus Protocol for Multi-Tenant Dataverse,EPO,Pending,2025-01-10,2026-08-20,2027-01-10,Contoso IP Holdings,Internal,15,Scalable distributed state synchronization across enterprise tenants.
JP-2024-501299-A,Zero-Knowledge Verification for Cross-Border IP Licensing,JPO,Granted,2023-11-05,2025-06-18,2026-11-05,Contoso Asia Pacific,Public,24,Privacy-preserving cryptographic proof for trade secrets and licensing terms.`;

const TRADEMARK_TEMPLATE_CSV = `Trademark Number,Mark Name,Class,Jurisdiction,Status,Filing Date,Registration Date,Renewal Due Date,Owner Account,Confidentiality Level,Goods & Services
TM-9988124,NEURAMARK,Class 42 (Software/SaaS),USPTO,Registered,2024-04-12,2025-02-10,2027-02-10,Contoso IP Holdings,Public,Cloud computing services and artificial intelligence software for IP lifecycle management.
TM-8874102,POWERVAULT IP,Class 9 (Computer Hardware),EUIPO,Registered,2023-09-18,2024-05-15,2026-09-18,Contoso Global Labs,Public,Cryptographic security modules and hardware tokens for IP document protection.
TM-7712093,SYNTELLECT,Class 35 (Legal & IP Management),UKIPO,Pending,2025-02-01,2026-08-20,2028-02-01,Contoso Enterprise Solutions,Internal,Business management advisory services relating to intellectual property portfolios.`;

const COPYRIGHT_TEMPLATE_CSV = `Registration Number,Work Title,Author,Jurisdiction,Status,Creation Date,Registration Date,Owner Account,Confidentiality Level,Work Type
TX000994821,Enterprise Power Platform IP Architectural Engine v2,Contoso Systems Architecture Guild,US Copyright Office,Registered,2024-01-15,2024-06-10,Contoso Enterprise Solutions,Restricted,Computer Software Source Code
TX000881903,Global Patent Portfolio Tokenization Specification,Dr. Elena Rostova,WIPO,Registered,2023-08-22,2024-01-18,Contoso Global Labs,Public,Technical Whitepaper & Specification
VA000219481,Autonomous IP Lifecycle Orchestration Topology Diagrams,Akindewum & Contoso Design,US Copyright Office,Pending,2025-02-10,2026-08-20,Contoso IP Holdings,Internal,Architectural Blueprint & Artwork`;

// Helper to parse CSV robustly taking quotes and commas into account
function parseCSV(text: string): string[][] {
  const lines: string[][] = [];
  const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const rawRows = normalized.split("\n");

  for (const rawRow of rawRows) {
    if (!rawRow.trim()) continue;
    const row: string[] = [];
    let insideQuote = false;
    let currentCell = "";

    for (let i = 0; i < rawRow.length; i++) {
      const char = rawRow[i];
      if (char === '"') {
        if (insideQuote && rawRow[i + 1] === '"') {
          currentCell += '"';
          i++; // skip escaped quote
        } else {
          insideQuote = !insideQuote;
        }
      } else if (char === "," && !insideQuote) {
        row.push(currentCell.trim());
        currentCell = "";
      } else {
        currentCell += char;
      }
    }
    row.push(currentCell.trim());
    lines.push(row);
  }
  return lines;
}

// Normalizer for header lookup
function normalizeKey(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export const CsvImportModal: React.FC<CsvImportModalProps> = ({
  isOpen,
  onClose,
  targetEntityType: initialEntityType,
  onImportPatents,
  onImportTrademarks,
  onImportCopyrights,
}) => {
  const [selectedEntity, setSelectedEntity] = useState<"patents" | "trademarks" | "copyrights">(
    initialEntityType
  );
  const [csvText, setCsvText] = useState<string>("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [validationWarnings, setValidationWarnings] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleDownloadTemplate = () => {
    let templateData = PATENT_TEMPLATE_CSV;
    let defaultFilename = "Patent_Portfolio_Template.csv";

    if (selectedEntity === "trademarks") {
      templateData = TRADEMARK_TEMPLATE_CSV;
      defaultFilename = "Trademark_Portfolio_Template.csv";
    } else if (selectedEntity === "copyrights") {
      templateData = COPYRIGHT_TEMPLATE_CSV;
      defaultFilename = "Copyright_Portfolio_Template.csv";
    }

    const blob = new Blob([templateData], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = defaultFilename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      setCsvText(text);
      processCsvData(text, selectedEntity);
    };
    reader.readAsText(file);
  };

  const processCsvData = (text: string, entityType: "patents" | "trademarks" | "copyrights") => {
    setParseError(null);
    setValidationWarnings([]);
    if (!text.trim()) {
      setPreviewRows([]);
      return;
    }

    try {
      const parsed = parseCSV(text);
      if (parsed.length < 2) {
        setParseError("CSV must contain a header row and at least one data record.");
        setPreviewRows([]);
        return;
      }

      const headers = parsed[0].map(normalizeKey);
      const dataRows = parsed.slice(1);
      const warnings: string[] = [];

      if (entityType === "patents") {
        const patentsList: IP_Patent[] = [];
        dataRows.forEach((row, idx) => {
          if (row.length === 0 || (row.length === 1 && !row[0])) return;
          const getVal = (...keys: string[]) => {
            for (const k of keys) {
              const pos = headers.indexOf(normalizeKey(k));
              if (pos !== -1 && row[pos]) return row[pos];
            }
            return "";
          };

          const patentNumber = getVal("patentnumber", "number", "id", "patent") || `US-TEMP-${Date.now() + idx}`;
          const title = getVal("title", "inventiontitle", "name") || "Untitled Invention";
          const jurisdiction = getVal("jurisdiction", "country", "office") || "USPTO";
          const rawStatus = getVal("status") || "Granted";
          const validStatuses = ["Filed", "Pending", "Granted", "Expired"];
          const status = validStatuses.includes(rawStatus)
            ? (rawStatus as IP_Patent["status"])
            : "Granted";

          const filingDate = getVal("filingdate", "filing") || new Date().toISOString().split("T")[0];
          const grantDate = getVal("grantdate", "grant") || filingDate;
          const renewalDueDate = getVal("renewalduedate", "renewal", "expiry") || "2027-12-31";
          const ownerAccount = getVal("owneraccount", "owner", "assignee") || "Contoso Enterprise Solutions";
          const rawConf = getVal("confidentialitylevel", "confidentiality", "security") || "Restricted";
          const confidentialityLevel = ["Public", "Internal", "Restricted"].includes(rawConf)
            ? (rawConf as IP_Patent["confidentialityLevel"])
            : "Restricted";
          const claimsCount = parseInt(getVal("claimscount", "claims") || "10", 10) || 10;
          const abstract = getVal("abstract", "description", "summary") || "";

          patentsList.push({
            id: `pt-${Date.now()}-${idx}`,
            patentNumber,
            title,
            jurisdiction,
            status,
            filingDate,
            grantDate,
            renewalDueDate,
            ownerAccount,
            ipType: "Patent",
            confidentialityLevel,
            claimsCount,
            abstract,
          });
        });

        if (patentsList.length === 0) {
          warnings.push("No valid patent records could be extracted. Please check header columns.");
        }
        setValidationWarnings(warnings);
        setPreviewRows(patentsList);
      } else if (entityType === "trademarks") {
        const trademarksList: IP_Trademark[] = [];
        dataRows.forEach((row, idx) => {
          if (row.length === 0 || (row.length === 1 && !row[0])) return;
          const getVal = (...keys: string[]) => {
            for (const k of keys) {
              const pos = headers.indexOf(normalizeKey(k));
              if (pos !== -1 && row[pos]) return row[pos];
            }
            return "";
          };

          const trademarkNumber = getVal("trademarknumber", "number", "serial", "id") || `TM-${Date.now() + idx}`;
          const markName = getVal("markname", "name", "mark", "title") || "Untitled Brand";
          const trademarkClass = getVal("class", "niceclass", "classification") || "Class 42 (Software/SaaS)";
          const jurisdiction = getVal("jurisdiction", "country", "office") || "USPTO";
          const rawStatus = getVal("status") || "Registered";
          const validStatuses = ["Pending", "Registered", "Renewed", "Opposed", "Expired"];
          const status = validStatuses.includes(rawStatus)
            ? (rawStatus as IP_Trademark["status"])
            : "Registered";

          const filingDate = getVal("filingdate", "filing") || new Date().toISOString().split("T")[0];
          const registrationDate = getVal("registrationdate", "registration") || filingDate;
          const renewalDueDate = getVal("renewalduedate", "renewal", "expiry") || "2027-12-31";
          const ownerAccount = getVal("owneraccount", "owner", "assignee") || "Contoso IP Holdings";
          const rawConf = getVal("confidentialitylevel", "confidentiality") || "Public";
          const confidentialityLevel = ["Public", "Internal", "Restricted"].includes(rawConf)
            ? (rawConf as IP_Trademark["confidentialityLevel"])
            : "Public";
          const goodsServicesDesc = getVal("goodsservices", "goods", "services", "description") || "";

          trademarksList.push({
            id: `tm-${Date.now()}-${idx}`,
            trademarkNumber,
            markName,
            class: trademarkClass,
            jurisdiction,
            status,
            filingDate,
            registrationDate,
            renewalDueDate,
            ownerAccount,
            ipType: "Trademark",
            confidentialityLevel,
            goodsServicesDesc,
          });
        });

        if (trademarksList.length === 0) {
          warnings.push("No valid trademark records could be extracted. Please check header columns.");
        }
        setValidationWarnings(warnings);
        setPreviewRows(trademarksList);
      } else {
        const copyrightsList: IP_Copyright[] = [];
        dataRows.forEach((row, idx) => {
          if (row.length === 0 || (row.length === 1 && !row[0])) return;
          const getVal = (...keys: string[]) => {
            for (const k of keys) {
              const pos = headers.indexOf(normalizeKey(k));
              if (pos !== -1 && row[pos]) return row[pos];
            }
            return "";
          };

          const registrationNumber = getVal("registrationnumber", "number", "id") || `TX000${Date.now() + idx}`;
          const workTitle = getVal("worktitle", "title", "name") || "Untitled Literary/Software Work";
          const author = getVal("author", "creator") || "Contoso Architecture Guild";
          const jurisdiction = getVal("jurisdiction", "country", "office") || "US Copyright Office";
          const rawStatus = getVal("status") || "Registered";
          const validStatuses = ["Registered", "Pending", "Renewed", "Expired"];
          const status = validStatuses.includes(rawStatus)
            ? (rawStatus as IP_Copyright["status"])
            : "Registered";

          const creationDate = getVal("creationdate", "creation") || new Date().toISOString().split("T")[0];
          const registrationDate = getVal("registrationdate", "registration") || creationDate;
          const ownerAccount = getVal("owneraccount", "owner", "assignee") || "Contoso Enterprise Solutions";
          const rawConf = getVal("confidentialitylevel", "confidentiality") || "Restricted";
          const confidentialityLevel = ["Public", "Internal", "Restricted"].includes(rawConf)
            ? (rawConf as IP_Copyright["confidentialityLevel"])
            : "Restricted";
          const workType = getVal("worktype", "category", "type") || "Computer Software / Source Code";

          copyrightsList.push({
            id: `cr-${Date.now()}-${idx}`,
            registrationNumber,
            workTitle,
            author,
            jurisdiction,
            status,
            creationDate,
            registrationDate,
            ownerAccount,
            ipType: "Copyright",
            confidentialityLevel,
            workType,
          });
        });

        if (copyrightsList.length === 0) {
          warnings.push("No valid copyright records could be extracted. Please check header columns.");
        }
        setValidationWarnings(warnings);
        setPreviewRows(copyrightsList);
      }
    } catch (err: any) {
      setParseError(`Failed to parse CSV file: ${err.message || "Invalid formatting"}`);
      setPreviewRows([]);
    }
  };

  const handleEntityTabChange = (newEntity: "patents" | "trademarks" | "copyrights") => {
    setSelectedEntity(newEntity);
    if (csvText) {
      processCsvData(csvText, newEntity);
    }
  };

  const handleExecuteImport = () => {
    if (previewRows.length === 0) return;

    if (selectedEntity === "patents") {
      onImportPatents(previewRows as IP_Patent[]);
    } else if (selectedEntity === "trademarks") {
      onImportTrademarks(previewRows as IP_Trademark[]);
    } else {
      onImportCopyrights(previewRows as IP_Copyright[]);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-2xl bg-[#180918] border border-[#541e42] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="p-4 bg-[#230d24] border-b border-[#3d1530] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#8B0000] text-white shadow-md">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                Bulk CSV Portfolio Importer
                <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-amber-950 text-amber-200 border border-amber-800">
                  Dataverse Schema v1.4
                </span>
              </h2>
              <p className="text-[11px] text-gray-300">
                Upload existing patent, trademark, or copyright portfolios with automatic column mapping.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#38143a] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 overflow-y-auto custom-scrollbar flex-1 text-xs">
          {/* Step 1: Select Target Entity Table & Template Download */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#200c22] border border-[#441837]">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-rose-300">Target Table:</span>
              <div className="flex items-center gap-1 bg-[#140615] p-1 rounded-lg border border-[#3b152e]">
                <button
                  type="button"
                  onClick={() => handleEntityTabChange("patents")}
                  className={`px-2.5 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                    selectedEntity === "patents"
                      ? "bg-[#8B0000] text-white shadow-sm"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  IP_Patent
                </button>
                <button
                  type="button"
                  onClick={() => handleEntityTabChange("trademarks")}
                  className={`px-2.5 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                    selectedEntity === "trademarks"
                      ? "bg-[#8B0000] text-white shadow-sm"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  IP_Trademark
                </button>
                <button
                  type="button"
                  onClick={() => handleEntityTabChange("copyrights")}
                  className={`px-2.5 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                    selectedEntity === "copyrights"
                      ? "bg-[#8B0000] text-white shadow-sm"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  IP_Copyright
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#301332] hover:bg-[#8B0000] text-rose-200 hover:text-white border border-[#521c40] transition-colors cursor-pointer text-xs font-semibold shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download {selectedEntity === "patents" ? "Patent" : selectedEntity === "trademarks" ? "Trademark" : "Copyright"} Template (.CSV)</span>
            </button>
          </div>

          {/* Step 2: Upload or Paste CSV */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-200 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-rose-400" />
                Upload CSV File or Paste Raw Content:
              </label>
              {fileName && (
                <span className="text-[11px] font-mono text-emerald-400">
                  Loaded: {fileName}
                </span>
              )}
            </div>

            {/* Drag and drop / file selector area */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#521c40] hover:border-[#8B0000] rounded-xl p-4 text-center bg-[#150716] hover:bg-[#200c22] transition-all cursor-pointer group"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
              <FileSpreadsheet className="w-8 h-8 mx-auto text-rose-400/80 group-hover:scale-110 transition-transform mb-2" />
              <p className="text-xs font-semibold text-white">
                Click to browse or drag & drop CSV portfolio file here
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">
                Supports standard comma-separated values matching Dataverse attribute headers
              </p>
            </div>

            {/* Textarea for direct paste */}
            <div>
              <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1">
                <span>Or paste raw CSV text directly:</span>
                {csvText && (
                  <button
                    type="button"
                    onClick={() => {
                      setCsvText("");
                      setFileName(null);
                      setPreviewRows([]);
                      setParseError(null);
                    }}
                    className="text-rose-400 hover:underline cursor-pointer"
                  >
                    Clear Text
                  </button>
                )}
              </div>
              <textarea
                rows={4}
                value={csvText}
                onChange={(e) => {
                  setCsvText(e.target.value);
                  processCsvData(e.target.value, selectedEntity);
                }}
                placeholder={`Paste comma-separated rows here (e.g. Patent Number,Title,Jurisdiction...)...`}
                className="w-full bg-[#130514] border border-[#3b152e] rounded-lg p-2.5 text-xs text-gray-100 font-mono focus:outline-none focus:border-[#8B0000] resize-none"
              />
            </div>
          </div>

          {/* Validation & Errors */}
          {parseError && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{parseError}</span>
            </div>
          )}

          {validationWarnings.length > 0 && (
            <div className="p-3 rounded-lg bg-amber-950/60 border border-amber-800 text-amber-200 text-xs space-y-1">
              {validationWarnings.map((w, i) => (
                <div key={i} className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {/* Parsed Preview Table */}
          {previewRows.length > 0 && (
            <div className="space-y-2 border border-[#441837] rounded-xl p-3 bg-[#160717]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Ready for Ingestion: {previewRows.length} records parsed
                </span>
                <span className="text-[10px] text-gray-400">
                  Previewing first {Math.min(previewRows.length, 5)} rows
                </span>
              </div>

              <div className="overflow-x-auto max-h-48 custom-scrollbar border border-[#34122d] rounded-lg">
                <table className="w-full text-left text-[11px] text-gray-300">
                  <thead className="bg-[#240e25] text-rose-200 font-mono text-[10px] sticky top-0">
                    <tr>
                      <th className="p-2">#</th>
                      <th className="p-2">Identifier</th>
                      <th className="p-2">Title / Mark</th>
                      <th className="p-2">Jurisdiction</th>
                      <th className="p-2">Status</th>
                      <th className="p-2">Filing / Reg Date</th>
                      <th className="p-2">Owner Account</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2a0e27]">
                    {previewRows.slice(0, 5).map((row, idx) => (
                      <tr key={idx} className="hover:bg-[#200b21]">
                        <td className="p-2 text-gray-400 font-mono">{idx + 1}</td>
                        <td className="p-2 font-mono font-bold text-white">
                          {row.patentNumber || row.trademarkNumber || row.registrationNumber}
                        </td>
                        <td className="p-2 truncate max-w-xs text-gray-200 font-medium">
                          {row.title || row.markName || row.workTitle}
                        </td>
                        <td className="p-2 font-mono text-gray-400">{row.jurisdiction}</td>
                        <td className="p-2">
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800">
                            {row.status}
                          </span>
                        </td>
                        <td className="p-2 font-mono text-gray-400">
                          {row.filingDate || row.creationDate}
                        </td>
                        <td className="p-2 truncate max-w-xs text-gray-300">
                          {row.ownerAccount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#230d24] border-t border-[#3d1530] flex items-center justify-between">
          <div className="text-[11px] text-gray-400 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-rose-400" />
            <span>Records will sync to Firestore with IndexedDB offline backing & audit commits.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg bg-[#2e132e] text-gray-300 hover:text-white transition-colors cursor-pointer text-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={previewRows.length === 0}
              onClick={handleExecuteImport}
              className="px-4 py-1.5 rounded-lg bg-[#8B0000] hover:bg-[#a80505] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold transition-all shadow-md cursor-pointer text-xs flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import {previewRows.length} {selectedEntity === "patents" ? "Patents" : selectedEntity === "trademarks" ? "Trademarks" : "Copyrights"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
