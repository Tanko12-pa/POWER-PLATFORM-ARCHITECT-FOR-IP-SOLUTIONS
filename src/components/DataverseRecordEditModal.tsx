import React, { useState } from "react";
import {
  Edit3,
  Save,
  X,
  Sparkles,
  Layers,
  Building2,
  Calendar,
  Shield,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { IP_Patent, IP_Trademark, IP_Copyright } from "../types";

interface DataverseRecordEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: "patents" | "trademarks" | "copyrights";
  record: IP_Patent | IP_Trademark | IP_Copyright;
  onSave: (
    updatedRecord: IP_Patent | IP_Trademark | IP_Copyright,
    changeSummary: string
  ) => void;
}

export const DataverseRecordEditModal: React.FC<DataverseRecordEditModalProps> = ({
  isOpen,
  onClose,
  entityType,
  record,
  onSave,
}) => {
  const [formData, setFormData] = useState<any>({ ...record });
  const [changeSummary, setChangeSummary] = useState<string>("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const summary =
      changeSummary.trim() ||
      `Updated ${entityType === "patents" ? "patent attributes" : entityType === "trademarks" ? "trademark specifications" : "copyright registration"}`;
    onSave(formData, summary);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
      <div className="w-full max-w-xl bg-gradient-to-b from-[#1f0a1c] via-[#150616] to-[#0c030d] border border-[#521c40] rounded-2xl shadow-2xl p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#3b152e] pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#8B0000] text-white border border-[#b81d2f] shadow-lg">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-wide">
                  Edit Dataverse Entity Record & Commit Revision
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#722F37] text-white px-2 py-0.5 rounded border border-[#a84250]">
                  {entityType.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-[#d69fb2]">
                Changes will automatically generate an immutable version entry in the local history ledger.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#2e132e] text-gray-400 hover:text-white hover:bg-[#4d1a3b] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {entityType === "patents" && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Patent Number:</label>
                  <input
                    type="text"
                    required
                    value={formData.patentNumber || ""}
                    onChange={(e) => setFormData({ ...formData, patentNumber: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Jurisdiction:</label>
                  <input
                    type="text"
                    required
                    value={formData.jurisdiction || ""}
                    onChange={(e) => setFormData({ ...formData, jurisdiction: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Invention Title:</label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Status:</label>
                  <select
                    value={formData.status || "Granted"}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                  >
                    <option value="Filed">Filed</option>
                    <option value="Pending">Pending</option>
                    <option value="Granted">Granted</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Claims Count:</label>
                  <input
                    type="number"
                    value={formData.claimsCount || 10}
                    onChange={(e) => setFormData({ ...formData, claimsCount: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Confidentiality:</label>
                  <select
                    value={formData.confidentialityLevel || "Public"}
                    onChange={(e) => setFormData({ ...formData, confidentialityLevel: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                  >
                    <option value="Public">Public</option>
                    <option value="Internal">Internal</option>
                    <option value="Restricted">Restricted</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Filing Date:</label>
                  <input
                    type="date"
                    required
                    value={formData.filingDate || ""}
                    onChange={(e) => setFormData({ ...formData, filingDate: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Renewal Due Date:</label>
                  <input
                    type="date"
                    required
                    value={formData.renewalDueDate || ""}
                    onChange={(e) => setFormData({ ...formData, renewalDueDate: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Owner Account / Organization:</label>
                <input
                  type="text"
                  required
                  value={formData.ownerAccount || ""}
                  onChange={(e) => setFormData({ ...formData, ownerAccount: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                />
              </div>
            </>
          )}

          {entityType === "trademarks" && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Trademark Number:</label>
                  <input
                    type="text"
                    required
                    value={formData.trademarkNumber || ""}
                    onChange={(e) => setFormData({ ...formData, trademarkNumber: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Mark Name:</label>
                  <input
                    type="text"
                    required
                    value={formData.markName || ""}
                    onChange={(e) => setFormData({ ...formData, markName: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Nice Classification & Goods/Services:</label>
                <input
                  type="text"
                  required
                  value={formData.class || ""}
                  onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Status:</label>
                  <select
                    value={formData.status || "Registered"}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Registered">Registered</option>
                    <option value="Renewed">Renewed</option>
                    <option value="Opposed">Opposed</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Jurisdiction:</label>
                  <input
                    type="text"
                    required
                    value={formData.jurisdiction || ""}
                    onChange={(e) => setFormData({ ...formData, jurisdiction: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Filing Date:</label>
                  <input
                    type="date"
                    required
                    value={formData.filingDate || ""}
                    onChange={(e) => setFormData({ ...formData, filingDate: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Renewal Due Date:</label>
                  <input
                    type="date"
                    required
                    value={formData.renewalDueDate || ""}
                    onChange={(e) => setFormData({ ...formData, renewalDueDate: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Owner Account:</label>
                <input
                  type="text"
                  required
                  value={formData.ownerAccount || ""}
                  onChange={(e) => setFormData({ ...formData, ownerAccount: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                />
              </div>
            </>
          )}

          {entityType === "copyrights" && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Registration Number:</label>
                  <input
                    type="text"
                    required
                    value={formData.registrationNumber || ""}
                    onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Work Title:</label>
                  <input
                    type="text"
                    required
                    value={formData.workTitle || ""}
                    onChange={(e) => setFormData({ ...formData, workTitle: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Author / Creator Guild:</label>
                <input
                  type="text"
                  required
                  value={formData.author || ""}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Status:</label>
                  <select
                    value={formData.status || "Registered"}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                  >
                    <option value="Registered">Registered</option>
                    <option value="Pending">Pending</option>
                    <option value="Renewed">Renewed</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Owner Account:</label>
                  <input
                    type="text"
                    required
                    value={formData.ownerAccount || ""}
                    onChange={(e) => setFormData({ ...formData, ownerAccount: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>
            </>
          )}

          {/* Reason for change / Change Summary */}
          <div className="pt-2 border-t border-[#341128]">
            <label className="block text-rose-300 font-semibold mb-1 flex items-center justify-between">
              <span>Change Summary / Audit Note (Required for History):</span>
              <span className="text-[10px] text-gray-400 font-normal">Version Commit Log</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Updated renewal window & claims classification after USPTO notice"
              value={changeSummary}
              onChange={(e) => setChangeSummary(e.target.value)}
              className="w-full bg-[#240e25] border border-[#48183a] focus:border-[#8B0000] rounded-lg p-2.5 text-white text-xs placeholder-gray-500"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#3b152e]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#2e132e] text-gray-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#8B0000] hover:bg-[#a60505] text-white font-bold shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save & Commit Version</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
