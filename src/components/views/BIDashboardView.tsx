import React, { useState } from "react";
import {
  BarChart3,
  Plus,
  Trash2,
  Download,
  Sparkles,
  RefreshCw,
  TrendingUp,
  Layers,
  FileSpreadsheet,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { BI_Dataset, BI_ReportDefinition } from "../../types";
import {
  initialDatasets,
  initialReportDefinitions,
} from "../../data/initialData";
import { generateAgentArchitecture } from "../../services/api";
import { exportToCSV } from "../../utils/exportUtils";
import { PredictiveProsecutionTimeline } from "../PredictiveProsecutionTimeline";
import { WorldIPDistributionMap } from "../WorldIPDistributionMap";
import { IPPortfolioLifecycleAnalytics } from "../IPPortfolioLifecycleAnalytics";
import { IPPredictiveInsightsModule } from "../IPPredictiveInsightsModule";

export const BIDashboardView: React.FC = () => {
  const [datasets] = useState<BI_Dataset[]>(initialDatasets);
  const [reports, setReports] = useState<BI_ReportDefinition[]>(initialReportDefinitions);
  const [loading, setLoading] = useState(false);
  const [daxSpec, setDaxSpec] = useState<string>("");
  const [showAddModal, setShowAddModal] = useState(false);

  const [newReport, setNewReport] = useState<Partial<BI_ReportDefinition>>({
    reportName: "Global IP Litigation & Opposition Risk Matrix",
    description: "Enterprise portfolio monitoring for oppositions and litigation risks.",
    primaryDataset: "IP_Inventory",
    kpiList: "Opposition Frequency, Risk Value USD, Litigation Win Rate",
    kriList: "High Risk Jurisdiction Index, Unrepresented Matters",
    owner: "General Counsel & C-Suite",
    distributionChannel: "Teams",
    refreshSchedule: "Daily @ 06:00 UTC",
    rlsConfigured: true,
  });

  const handleGenerateDaxAndModels = async () => {
    setLoading(true);
    setDaxSpec("");

    try {
      const result = await generateAgentArchitecture({
        prompt:
          "Architect an enterprise Power BI Tabular Model and DAX calculation measures for a 100M+ row Dataverse dataset. Include: ActiveIPCount, ExpiringIn90Days, PortfolioValuationUSD, RenewalCostProjection, and Dynamic Row-Level Security (RLS) using USERPRINCIPALNAME() and Entra ID Security Groups.",
        systemInstruction:
          "You are the Principal Power BI & Data Architect for Enterprise IP Solutions. Output production DAX measures, star schema relationships, DirectQuery aggregations, and RLS role scripts.",
        agentType: "bi_architect",
        useHighThinking: true,
      });
      setDaxSpec(result.text);
    } catch (err: any) {
      setDaxSpec(`### BI Architecture Error\n${err.message || "Failed to generate DAX architecture."}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddReport = (e: React.FormEvent) => {
    e.preventDefault();
    const rep: BI_ReportDefinition = {
      id: "rep-" + Date.now(),
      ...(newReport as BI_ReportDefinition),
    };
    setReports([rep, ...reports]);
    setShowAddModal(false);
  };

  const handleDeleteReport = (id: string) => {
    setReports(reports.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#290d21] via-[#3a102b] to-[#1a0718] border border-[#521c40] rounded-xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#722F37] text-white border border-[#963b49] shadow-lg">
            <BarChart3 className="w-6 h-6 text-purple-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                BI Dashboard Architect & Semantic Models
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#722F37] text-white px-2 py-0.5 rounded border border-[#913543]">
                Agent 04 • Power BI
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Designs scalable Power BI data models, DAX measures, automated report distributions, and Row-Level Security.
            </p>
          </div>
        </div>

        <button
          onClick={handleGenerateDaxAndModels}
          disabled={loading}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-all flex items-center gap-2 shadow-md disabled:opacity-50"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
              <span>Architecting DAX Measures & Tabular Model...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Generate DAX Measures & RLS Filter Spec</span>
            </>
          )}
        </button>
      </div>

      {/* Semantic Datasets Overview (100M+ Scale) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {datasets.map((ds) => (
          <div
            key={ds.id}
            className="bg-[#190d1a] border border-[#441835] rounded-xl p-4.5 shadow-xl hover:border-[#8B0000] transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold font-mono text-purple-300">{ds.datasetName}</span>
                <span className="text-[10px] bg-[#3a132c] text-white px-2 py-0.5 rounded border border-[#5a1e45] font-semibold">
                  {ds.sourceType}
                </span>
              </div>
              <p className="text-xs text-[#c78297] mb-3 leading-relaxed">
                Tables: {ds.tablesIncluded.join(", ")}
              </p>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#341128] text-[11px]">
              <div className="flex justify-between text-gray-300">
                <span className="text-gray-400">Scale / Volume:</span>
                <span className="font-bold text-amber-300">
                  {ds.recordCountEstimate.toLocaleString()} Records
                </span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span className="text-gray-400">Partition Scheme:</span>
                <span className="font-semibold text-emerald-400 truncate max-w-[150px]">
                  {ds.partitionScheme || "Partitioned"}
                </span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span className="text-gray-400">Refresh Cadence:</span>
                <span className="text-white">{ds.refreshFrequency}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive IP Portfolio Lifecycle & Trends Recharts Integration */}
      <IPPortfolioLifecycleAnalytics />

      {/* AI-Driven Predictive Insights Module: Regression Forecasting & Renewal Costs */}
      <IPPredictiveInsightsModule />

      {/* Global IP Asset Distribution World Map & Recharts Analytics */}
      <WorldIPDistributionMap />

      {/* Predictive Prosecution Timeline & Allowance Trendline Engine */}
      <PredictiveProsecutionTimeline />

      {/* Power BI Reports Management Table with Add/Delete & Current Date */}
      <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3b152e] pb-3">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Power BI Report Definitions & Automated Distribution
            </h3>
            <p className="text-xs text-[#b88c9e]">
              Managed reports published to Power BI Service with Microsoft Entra ID permission boundaries.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#8B0000] text-white hover:bg-[#a60505] transition-colors shadow-md"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Report Definition (Today's Date)</span>
            </button>
            <button
              onClick={() => exportToCSV("Power_BI_Reports_Inventory", reports)}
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
                <th className="p-3">Report Name</th>
                <th className="p-3">Primary Dataset</th>
                <th className="p-3">Owner / Audience</th>
                <th className="p-3">Distribution Channel</th>
                <th className="p-3">RLS Protected</th>
                <th className="p-3">Refresh Schedule</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#341128]">
              {reports.map((rep) => (
                <tr key={rep.id} className="hover:bg-[#230d24] transition-colors">
                  <td className="p-3 font-bold text-white">{rep.reportName}</td>
                  <td className="p-3 font-mono text-[11px] text-gray-300">{rep.primaryDataset}</td>
                  <td className="p-3 text-[#c78297]">{rep.owner}</td>
                  <td className="p-3 text-rose-300 font-semibold">{rep.distributionChannel}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-800">
                      {rep.rlsConfigured ? "Enforced" : "Open"}
                    </span>
                  </td>
                  <td className="p-3 whitespace-nowrap text-gray-400">{rep.refreshSchedule}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleDeleteReport(rep.id)}
                      className="p-1 text-gray-400 hover:text-rose-400 transition-colors"
                      title="Delete report entry"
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

      {/* Generated DAX Spec */}
      {daxSpec && (
        <div className="bg-[#190d1a] border border-[#521c40] rounded-xl p-5 shadow-xl space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#ffd2de] flex items-center gap-1.5 border-b border-[#3b152e] pb-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            Production DAX Measures & Power BI RLS Matrix
          </div>
          <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed bg-[#100511] p-4 rounded-lg border border-[#341128] max-h-80 overflow-y-auto custom-scrollbar">
            {daxSpec}
          </div>
        </div>
      )}

      {/* Add Report Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md bg-[#190a19] border border-[#521c40] rounded-2xl shadow-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white">Create New Power BI Report Definition</h3>

            <form onSubmit={handleAddReport} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-300 mb-1">Report Name:</label>
                <input
                  type="text"
                  required
                  value={newReport.reportName}
                  onChange={(e) => setNewReport({ ...newReport, reportName: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-300 mb-1">Primary Dataset:</label>
                  <input
                    type="text"
                    required
                    value={newReport.primaryDataset}
                    onChange={(e) => setNewReport({ ...newReport, primaryDataset: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-1">Distribution Channel:</label>
                  <select
                    value={newReport.distributionChannel}
                    onChange={(e) =>
                      setNewReport({
                        ...newReport,
                        distributionChannel: e.target.value as any,
                      })
                    }
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  >
                    <option value="Email">Email</option>
                    <option value="Teams">Teams</option>
                    <option value="Portal">Portal</option>
                    <option value="Power BI App">Power BI App</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-gray-300 mb-1">Owner / Lead Analyst:</label>
                <input
                  type="text"
                  required
                  value={newReport.owner}
                  onChange={(e) => setNewReport({ ...newReport, owner: e.target.value })}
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
                  Save Report Entry (Today's Date)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
