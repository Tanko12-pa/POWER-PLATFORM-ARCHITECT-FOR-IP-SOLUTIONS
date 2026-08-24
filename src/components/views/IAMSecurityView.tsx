import React, { useState } from "react";
import {
  Lock,
  Plus,
  Trash2,
  Download,
  Sparkles,
  RefreshCw,
  Shield,
  Key,
  CheckCircle2,
  Users,
} from "lucide-react";
import { IAM_Role, IAM_Assignment } from "../../types";
import {
  initialRoles,
  initialAssignments,
} from "../../data/initialData";
import { generateAgentArchitecture } from "../../services/api";
import { exportToCSV } from "../../utils/exportUtils";

export const IAMSecurityView: React.FC = () => {
  const [roles] = useState<IAM_Role[]>(initialRoles);
  const [assignments, setAssignments] = useState<IAM_Assignment[]>(initialAssignments);
  const [loading, setLoading] = useState(false);
  const [securitySpec, setSecuritySpec] = useState<string>("");
  const [showAddModal, setShowAddModal] = useState(false);

  const [newAssignment, setNewAssignment] = useState<Partial<IAM_Assignment>>({
    user: "sylvia.chen@contoso-legal.com",
    role: "IP_RegionalManager",
    aadGroupId: "aad-sec-grp-emea-patent-officers",
    rlsFilterExpression: "[Jurisdiction] IN {'European Patent Office (EPO)', 'USPTO'}",
    status: "Active",
    assignedDate: "2026-08-20",
  });

  const handleGenerateSecurityArchitecture = async () => {
    setLoading(true);
    setSecuritySpec("");

    try {
      const result = await generateAgentArchitecture({
        prompt:
          "Architect an enterprise Zero-Trust Dataverse Security model, Microsoft Entra ID Conditional Access policies, and Row-Level Security filters for a global IP management platform supporting outside legal counsel, internal patent engineers, and executive stakeholders.",
        systemInstruction:
          "You are the Principal IAM & Cyber Security Architect for Microsoft Power Platform solutions. Output Dataverse security roles, privilege matrices, column-level security profiles, and Entra ID group membership rules.",
        agentType: "iam_security",
        useHighThinking: true,
      });
      setSecuritySpec(result.text);
    } catch (err: any) {
      setSecuritySpec(`### Security Spec Error\n${err.message || "Failed to generate security model."}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const a: IAM_Assignment = {
      id: "iam-" + Date.now(),
      ...(newAssignment as IAM_Assignment),
    };
    setAssignments([a, ...assignments]);
    setShowAddModal(false);
  };

  const handleDeleteAssignment = (id: string) => {
    setAssignments(assignments.filter((a) => a.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#290d21] via-[#3a102b] to-[#1a0718] border border-[#521c40] rounded-xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#8B0000] text-white border border-[#ad2134] shadow-lg">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                IAM & Security Center
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#8B0000] text-white px-2 py-0.5 rounded border border-[#a82537]">
                Agent 05 • Entra ID & RLS
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Configures Dataverse Security Roles, Entra ID Security Groups, and Column-Level field security.
            </p>
          </div>
        </div>

        <button
          onClick={handleGenerateSecurityArchitecture}
          disabled={loading}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#722F37] hover:bg-[#8f3a47] text-white border border-[#9c3947] transition-all flex items-center gap-2 shadow-md disabled:opacity-50"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
              <span>Evaluating Zero-Trust Security Policies...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Generate Zero-Trust IAM & Security Matrix</span>
            </>
          )}
        </button>
      </div>

      {/* Security Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {roles.map((r) => (
          <div
            key={r.id}
            className="bg-[#190d1a] border border-[#441835] rounded-xl p-4 shadow-xl hover:border-[#8B0000] transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span className="text-xs font-bold font-mono text-rose-300">{r.roleName}</span>
                <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-white font-semibold">
                  {r.scope}
                </span>
              </div>
              <p className="text-xs text-[#c78297] mb-2 leading-relaxed">{r.description}</p>
            </div>

            <div className="space-y-1 pt-2 border-t border-[#341128] text-[10px] text-gray-300">
              <div className="flex justify-between">
                <span className="text-gray-400">Read Scope:</span>
                <span className="text-white font-semibold">{r.readAccess}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Write Scope:</span>
                <span className="text-white font-semibold">{r.writeAccess}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* IAM User Role Assignments Table with Add/Delete & Current Date */}
      <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3b152e] pb-3">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Entra ID Group Mappings & Dataverse Role Assignments
            </h3>
            <p className="text-xs text-[#b88c9e]">
              Enforces least-privilege access and dynamic Row-Level Security for regional counsel and internal inventors.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#8B0000] text-white hover:bg-[#a60505] transition-colors shadow-md"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Assign Role (Today's Date)</span>
            </button>
            <button
              onClick={() => exportToCSV("IAM_Security_Assignments", assignments)}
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
                <th className="p-3">User</th>
                <th className="p-3">Dataverse Role</th>
                <th className="p-3">Entra ID (AAD) Security Group</th>
                <th className="p-3">RLS Filter Expression</th>
                <th className="p-3">Status</th>
                <th className="p-3">Assigned Date</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#341128]">
              {assignments.map((asg) => (
                <tr key={asg.id} className="hover:bg-[#230d24] transition-colors">
                  <td className="p-3 font-mono font-semibold text-white">{asg.user}</td>
                  <td className="p-3 font-bold text-rose-300">{asg.role}</td>
                  <td className="p-3 font-mono text-[11px] text-[#c78297]">{asg.aadGroupId}</td>
                  <td className="p-3 font-mono text-[11px] text-gray-300 truncate max-w-xs" title={asg.rlsFilterExpression}>
                    {asg.rlsFilterExpression}
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-800">
                      {asg.status}
                    </span>
                  </td>
                  <td className="p-3 whitespace-nowrap text-gray-400">{asg.assignedDate}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleDeleteAssignment(asg.id)}
                      className="p-1 text-gray-400 hover:text-rose-400 transition-colors"
                      title="Revoke assignment"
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

      {/* Generated Security Architecture Output */}
      {securitySpec && (
        <div className="bg-[#190d1a] border border-[#521c40] rounded-xl p-5 shadow-xl space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#ffd2de] flex items-center gap-1.5 border-b border-[#3b152e] pb-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            Zero-Trust Dataverse Security Architecture & Entra ID Specs
          </div>
          <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed bg-[#100511] p-4 rounded-lg border border-[#341128] max-h-80 overflow-y-auto custom-scrollbar">
            {securitySpec}
          </div>
        </div>
      )}

      {/* Add Assignment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md bg-[#190a19] border border-[#521c40] rounded-2xl shadow-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white">Create New IAM User Assignment</h3>

            <form onSubmit={handleAddAssignment} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-300 mb-1">User Email:</label>
                <input
                  type="email"
                  required
                  value={newAssignment.user}
                  onChange={(e) => setNewAssignment({ ...newAssignment, user: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-300 mb-1">Dataverse Role:</label>
                  <select
                    value={newAssignment.role}
                    onChange={(e) => setNewAssignment({ ...newAssignment, role: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.roleName}>
                        {r.roleName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 mb-1">Entra ID (AAD) Group:</label>
                  <input
                    type="text"
                    required
                    value={newAssignment.aadGroupId}
                    onChange={(e) => setNewAssignment({ ...newAssignment, aadGroupId: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-300 mb-1">RLS DAX Filter Expression:</label>
                <input
                  type="text"
                  required
                  value={newAssignment.rlsFilterExpression}
                  onChange={(e) => setNewAssignment({ ...newAssignment, rlsFilterExpression: e.target.value })}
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
                  Grant Assignment (Current Date)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
