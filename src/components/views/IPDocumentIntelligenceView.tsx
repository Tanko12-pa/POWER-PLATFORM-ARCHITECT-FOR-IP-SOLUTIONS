import React, { useState } from "react";
import {
  FileText,
  Plus,
  Trash2,
  Download,
  Sparkles,
  RefreshCw,
  Search,
  CheckCircle2,
  Eye,
  FileCheck,
  Tag,
} from "lucide-react";
import { IP_Document } from "../../types";
import { initialDocuments } from "../../data/initialData";
import { exportToCSV } from "../../utils/exportUtils";
import { DiagramPatentSearch } from "../DiagramPatentSearch";
import { Camera, FileCode } from "lucide-react";

export const IPDocumentIntelligenceView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"diagram_search" | "documents">("diagram_search");
  const [documents, setDocuments] = useState<IP_Document[]>(initialDocuments);
  const [selectedDoc, setSelectedDoc] = useState<IP_Document>(initialDocuments[0]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [newDoc, setNewDoc] = useState<Partial<IP_Document>>({
    documentId: "DOC-US11482-AMEND",
    ipRecord: "US-11482910-B2 (Patent)",
    documentType: "Office Action",
    storageLocation: "https://contoso.sharepoint.com/sites/Legal/IP/Patents/US11482910_Amendment.pdf",
    aiClassificationLabel: "USPTO Office Action - Claims Amendment Response",
    processedByFlow: true,
    confidenceScore: 0.99,
    uploadDate: "2026-08-20",
    extractedMetadata: {
      inventors: "Dr. A. Chen, M. Thorne",
      statutoryDeadline: "2026-10-30",
      status: "Amended Claims 1-14",
    },
  });

  const handleAddDocument = (e: React.FormEvent) => {
    e.preventDefault();
    const doc: IP_Document = {
      id: "doc-" + Date.now(),
      ...(newDoc as IP_Document),
    };
    setDocuments([doc, ...documents]);
    setSelectedDoc(doc);
    setShowAddModal(false);
  };

  const handleDeleteDocument = (id: string) => {
    const updated = documents.filter((d) => d.id !== id);
    setDocuments(updated);
    if (selectedDoc.id === id && updated.length > 0) {
      setSelectedDoc(updated[0]);
    }
  };

  const filteredDocs = documents.filter(
    (d) =>
      d.documentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.documentType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.ipRecord.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.aiClassificationLabel.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#290d21] via-[#3a102b] to-[#1a0718] border border-[#521c40] rounded-xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#8B0000] text-white border border-[#b81d2f] shadow-lg">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                IP Document Intelligence & OCR Extraction
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#8B0000] text-white px-2 py-0.5 rounded border border-[#a82537]">
                AI Builder OCR
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Automates legal intake, classification, and OCR extraction for patents, trademark specimens, and office actions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#8B0000] text-white hover:bg-[#a60505] transition-colors shadow-md"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Upload Document Record (Today's Date)</span>
          </button>
          <button
            onClick={() => exportToCSV("IP_Documents_Metadata", documents)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#2a102a] text-white hover:bg-[#3d163d] border border-[#521c40] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-[#441835] gap-3 pb-1">
        <button
          onClick={() => setActiveTab("diagram_search")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === "diagram_search"
              ? "bg-[#290d21] text-white border-[#8B0000] shadow-md"
              : "text-[#c78297] hover:text-white border-transparent hover:bg-[#1a0818]"
          }`}
        >
          <Camera className="w-4 h-4 text-amber-300" />
          <span>Visual Diagram Patent Search (Camera & Schematics)</span>
          <span className="text-[10px] bg-[#8B0000] text-white px-1.5 py-0.5 rounded-full font-mono">
            LIVE AI
          </span>
        </button>

        <button
          onClick={() => setActiveTab("documents")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === "documents"
              ? "bg-[#290d21] text-white border-[#8B0000] shadow-md"
              : "text-[#c78297] hover:text-white border-transparent hover:bg-[#1a0818]"
          }`}
        >
          <FileCode className="w-4 h-4 text-rose-400" />
          <span>Dataverse IP_Document Records & OCR Inspector ({documents.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "diagram_search" ? (
        <DiagramPatentSearch />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Document List */}
          <div className="lg:col-span-6 bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#3b152e] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Dataverse IP_Document Records ({documents.length})
              </span>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#c78297] absolute left-2.5 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-[#240e25] border border-[#48183a] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000]"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredDocs.map((doc) => {
                const isSelected = selectedDoc?.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDoc(doc)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? "bg-[#270d29] border-white text-white shadow-lg"
                        : "bg-[#200d22] border-[#46183a] text-gray-300 hover:border-[#722F37]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded bg-[#722F37] text-white shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-white truncate max-w-xs">
                          {doc.documentId}
                        </div>
                        <div className="text-[11px] text-[#c78297] flex items-center gap-2 mt-0.5">
                          <span>{doc.documentType}</span>
                          <span>•</span>
                          <span className="font-mono text-rose-300">{doc.ipRecord}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold bg-emerald-950/60 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                        {doc.confidenceScore ? Math.round(doc.confidenceScore * 100) : 98}% Acc
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDocument(doc.id);
                        }}
                        className="p-1 text-gray-400 hover:text-rose-400"
                        title="Delete document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Document Details & OCR Content */}
          <div className="lg:col-span-6 bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-4 flex flex-col justify-between">
            {selectedDoc ? (
              <div className="space-y-3">
                <div className="border-b border-[#3b152e] pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-white">{selectedDoc.documentId}</h3>
                    <p className="text-[11px] text-[#c78297]">
                      Upload Date: {selectedDoc.uploadDate} • Attached to: {selectedDoc.ipRecord}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded bg-emerald-950/40 text-emerald-300 border border-emerald-800">
                    {selectedDoc.processedByFlow ? "Flow Processed" : "Pending"}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="p-3 rounded-lg bg-[#220d23] border border-[#4d1a3b]">
                    <span className="text-[10px] text-gray-400 uppercase font-semibold block">
                      AI Builder Classification Label:
                    </span>
                    <span className="text-xs font-bold text-rose-300 mt-0.5 block">
                      {selectedDoc.aiClassificationLabel}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-[#1a081b] border border-[#3b152e]">
                    <span className="text-[10px] text-gray-400 uppercase font-semibold block mb-1">
                      Extracted Metadata & Key-Value Pairs:
                    </span>
                    {selectedDoc.extractedMetadata ? (
                      <div className="space-y-1 text-xs font-mono">
                        {Object.entries(selectedDoc.extractedMetadata).map(([k, v]) => (
                          <div key={k} className="flex justify-between text-gray-300">
                            <span className="text-[#c78297]">{k}:</span>
                            <span className="text-white">{v}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">Standard metadata indexed.</span>
                    )}
                  </div>

                  <div className="p-3 rounded-lg bg-[#140615] border border-[#331128] text-[11px]">
                    <span className="text-gray-400 block mb-0.5">Storage Location:</span>
                    <span className="font-mono text-purple-300 break-all">{selectedDoc.storageLocation}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-gray-500 text-xs">
                Select a document record to inspect AI Builder OCR text and extracted clauses.
              </div>
            )}

            <div className="pt-3 border-t border-[#341128] flex items-center justify-between text-xs text-[#d69fb2]">
              <span>Storage: Azure Blob Storage via Dataverse File Column</span>
              <span>Security: AES-256</span>
            </div>
          </div>
        </div>
      )}

      {/* Add Document Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-[#190a19] border border-[#521c40] rounded-2xl shadow-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white">Upload New IP Document Metadata</h3>

            <form onSubmit={handleAddDocument} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-300 mb-1">Document ID / Code:</label>
                <input
                  type="text"
                  required
                  value={newDoc.documentId}
                  onChange={(e) => setNewDoc({ ...newDoc, documentId: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-300 mb-1">Document Type:</label>
                  <select
                    value={newDoc.documentType}
                    onChange={(e) => setNewDoc({ ...newDoc, documentType: e.target.value as any })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  >
                    <option value="Application">Application</option>
                    <option value="Office Action">Office Action</option>
                    <option value="Contract">Contract</option>
                    <option value="Evidence">Evidence</option>
                    <option value="Prior Art">Prior Art</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 mb-1">Related IP Asset:</label>
                  <input
                    type="text"
                    required
                    value={newDoc.ipRecord}
                    onChange={(e) => setNewDoc({ ...newDoc, ipRecord: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-300 mb-1">AI Classification Label:</label>
                <input
                  type="text"
                  required
                  value={newDoc.aiClassificationLabel}
                  onChange={(e) => setNewDoc({ ...newDoc, aiClassificationLabel: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">SharePoint / Azure Storage Pointer:</label>
                <input
                  type="text"
                  required
                  value={newDoc.storageLocation}
                  onChange={(e) => setNewDoc({ ...newDoc, storageLocation: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white font-mono"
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
                  Save & Ingest Document (Today's Date)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
