import React, { useState } from "react";
import {
  Bell,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Calendar,
  DollarSign,
  Send,
  Zap,
  Filter,
  RefreshCw,
  Sparkles,
  Download,
  Plus,
  ShieldAlert,
  ArrowUpRight,
  Eye,
  Check,
  FileText,
  Building2,
  Globe,
  SlidersHorizontal,
} from "lucide-react";
import { IP_Alert } from "../types";
import { exportToCSV } from "../utils/exportUtils";
import { generateAgentArchitecture } from "../services/api";

const initialAlerts: IP_Alert[] = [
  {
    id: "ALT-PAT-001",
    title: "WO-2025-081290 PCT 30-Month National Phase Deadline",
    category: "Patent Expiry",
    severity: "Critical",
    assetId: "WO-2025-081290",
    assetTitle: "Polymorphic Schema Mapping Engine for Intellectual Property Assets",
    jurisdiction: "WIPO (PCT) -> US/EPO/JPO",
    deadlineDate: "2026-09-01",
    daysRemaining: 11,
    estimatedCostUSD: 18500,
    assignee: "Northwind Legal Systems",
    status: "Active",
    recommendedAction: "Authorize foreign associate filing instructions for US, EP, and JP national phases before 30-month bar date.",
    flowTriggerName: "Trigger_PCT_NationalPhase_Dispatch",
  },
  {
    id: "ALT-PAT-002",
    title: "EP-3984112-A1 3rd Year Maintenance Annuity Fee Due",
    category: "Patent Expiry",
    severity: "High",
    assetId: "EP-3984112-A1",
    assetTitle: "Distributed Row-Level Security Optimization for Massive BI Cubes",
    jurisdiction: "European Patent Office (EPO)",
    deadlineDate: "2026-09-15",
    daysRemaining: 25,
    estimatedCostUSD: 2400,
    assignee: "Fabrikam Global Technologies",
    status: "Active",
    recommendedAction: "Execute electronic debit payment via EPO Online Account before 6-month surcharge penalty window.",
    flowTriggerName: "Trigger_EPO_Annuity_Payment",
  },
  {
    id: "ALT-TM-001",
    title: "FLOWMATRIX (TM-9041283) EUIPO Opposition & Renewal Window",
    category: "Trademark Renewal",
    severity: "High",
    assetId: "TM-9041283",
    assetTitle: "FLOWMATRIX (Class 09, 42 - Workflow Orchestration)",
    jurisdiction: "European Union (EUIPO)",
    deadlineDate: "2026-10-25",
    daysRemaining: 65,
    estimatedCostUSD: 1150,
    assignee: "Fabrikam Global Technologies",
    status: "Active",
    recommendedAction: "Confirm proof of genuine use in commerce across EU member states and remit renewal docketing fee.",
    flowTriggerName: "Trigger_EUIPO_Renewal_Docket",
  },
  {
    id: "ALT-LIC-001",
    title: "LIC-2025-001 Annual Minimum Guarantee (MAG) Settlement Due",
    category: "Licensing Milestone",
    severity: "Critical",
    assetId: "LIC-2025-001",
    assetTitle: "Contoso & Northwind Legal Systems Commercial License",
    jurisdiction: "North America & EMEA",
    deadlineDate: "2026-09-30",
    daysRemaining: 40,
    estimatedCostUSD: 150000,
    assignee: "Contoso Enterprise Solutions LLC",
    status: "Active",
    recommendedAction: "Request licensee gross receipts statement to reconcile $150,000 Minimum Annual Guarantee shortfall.",
    flowTriggerName: "Trigger_Licensing_MAG_Reconciliation",
  },
  {
    id: "ALT-LIC-002",
    title: "LIC-2025-002 Mid-Term Royalty Audit & Certified Report",
    category: "Licensing Milestone",
    severity: "Warning",
    assetId: "LIC-2025-002",
    assetTitle: "Fabrikam Global Technologies Non-Exclusive License",
    jurisdiction: "Worldwide",
    deadlineDate: "2026-11-15",
    daysRemaining: 86,
    estimatedCostUSD: 7500,
    assignee: "Contoso Enterprise Solutions LLC",
    status: "Active",
    recommendedAction: "Exercise Section 6.2 independent CPA inspection rights for Q3 net sales revenue calculations.",
    flowTriggerName: "Trigger_CPA_Audit_Notification",
  },
  {
    id: "ALT-PAT-003",
    title: "JP-7194032-B1 4th Year Patent Annuity Maintenance",
    category: "Patent Expiry",
    severity: "Warning",
    assetId: "JP-7194032-B1",
    assetTitle: "Real-Time Document Intelligence & OCR Classification",
    jurisdiction: "Japan Patent Office (JPO)",
    deadlineDate: "2026-11-04",
    daysRemaining: 75,
    estimatedCostUSD: 3100,
    assignee: "Contoso Enterprise Solutions LLC",
    status: "Active",
    recommendedAction: "Instruct Tokyo patent counsel (Nakamura & Partners) for timely annuity stamp processing.",
    flowTriggerName: "Trigger_JPO_Counsel_Instruction",
  },
  {
    id: "ALT-TM-002",
    title: "COGNIPORTAL (TM-9812457) Section 8 & 9 Renewal Preparation",
    category: "Trademark Renewal",
    severity: "Scheduled",
    assetId: "TM-9812457",
    assetTitle: "COGNIPORTAL (Class 42 SaaS AI Tracking)",
    jurisdiction: "USPTO",
    deadlineDate: "2028-08-10",
    daysRemaining: 719,
    estimatedCostUSD: 525,
    assignee: "Contoso Enterprise Solutions LLC",
    status: "Active",
    recommendedAction: "Archive active website marketing specimens and software login screenshots for future USPTO filing.",
    flowTriggerName: "Trigger_Specimen_Archival",
  },
];

export const IPComplianceAlerts: React.FC = () => {
  const [alerts, setAlerts] = useState<IP_Alert[]>(initialAlerts);
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [filterSeverity, setFilterSeverity] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [dispatchedFlowId, setDispatchedFlowId] = useState<string | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newAlert, setNewAlert] = useState<Partial<IP_Alert>>({
    title: "USPTO Patent 3.5-Year Maintenance Window Opening",
    category: "Patent Expiry",
    severity: "High",
    assetId: "US-11482910-B2",
    assetTitle: "Multi-Agent Orchestration Architecture for Enterprise Knowledge Graphs",
    jurisdiction: "USPTO",
    deadlineDate: "2026-10-18",
    daysRemaining: 58,
    estimatedCostUSD: 2000,
    assignee: "Contoso Enterprise Solutions LLC",
    status: "Active",
    recommendedAction: "Submit USPTO 3.5 year maintenance fee payment via Financial Manager deposit account.",
    flowTriggerName: "Trigger_USPTO_MaintenanceFee_Payment",
  });

  const handleTriggerFlow = (alert: IP_Alert) => {
    setDispatchedFlowId(alert.id);
    setTimeout(() => {
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alert.id ? { ...a, status: "Acknowledged" as const } : a
        )
      );
      setDispatchedFlowId(null);
    }, 1500);
  };

  const handleStatusChange = (alertId: string, newStatus: IP_Alert["status"]) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: newStatus } : a))
    );
  };

  const handleRunAiRiskAnalysis = async () => {
    setLoadingAi(true);
    setAiAnalysis("");
    try {
      const prompt = `Analyze our real-time IP Compliance Alerts:
- ${alerts.length} total alerts across Patents, Trademarks, and Licensing milestones.
- Critical deadlines in <30 days: ${alerts.filter((a) => a.daysRemaining <= 30).map((a) => `${a.assetId} (${a.title}, Due ${a.deadlineDate})`).join("; ")}
- Total Financial Risk & Fee Exposure: $${alerts.reduce((acc, a) => acc + a.estimatedCostUSD, 0).toLocaleString()} USD

Provide a strategic executive briefing following our standard 4-part structure:
1. Executive Overview
2. Detailed Analysis (Critical Path & Legal Bar Dates)
3. Risk Assessment (Default Penalties, Territory Loss, Revenue Forfeiture)
4. Strategic Recommendation (Power Automate Dispatch Schedule & Counsel Briefing)`;

      const result = await generateAgentArchitecture({
        prompt,
        systemInstruction:
          "You are the IP Compliance & Governance Intelligence Engine. Deliver an airtight statutory deadline and milestone executive briefing.",
        agentType: "compliance_governance",
        useHighThinking: true,
      });
      setAiAnalysis(result.text);
    } catch (err: any) {
      setAiAnalysis(
        `### Alert Prioritization Notice\n${err.message || "Failed to generate assessment."}`
      );
    } finally {
      setLoadingAi(false);
    }
  };

  const handleAddAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const alert: IP_Alert = {
      id: "ALT-" + Math.floor(1000 + Math.random() * 9000),
      ...(newAlert as IP_Alert),
    };
    setAlerts([alert, ...alerts]);
    setShowAddModal(false);
  };

  const filteredAlerts = alerts.filter((a) => {
    const matchCategory = filterCategory === "All" || a.category === filterCategory;
    const matchSeverity = filterSeverity === "All" || a.severity === filterSeverity;
    const matchStatus = filterStatus === "All" || a.status === filterStatus;
    const matchSearch =
      searchQuery === "" ||
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.assetId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.jurisdiction.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.assignee.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSeverity && matchStatus && matchSearch;
  });

  const criticalCount = alerts.filter((a) => a.daysRemaining <= 30 && a.status === "Active").length;
  const totalFees = alerts.reduce((acc, a) => acc + a.estimatedCostUSD, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner & Quick Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#1c0c1d] border border-[#48183a] rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#c78297] uppercase tracking-wider">
              Total Active Alerts
            </span>
            <Bell className="w-4 h-4 text-rose-300" />
          </div>
          <div className="text-2xl font-bold text-white mt-1">{alerts.length}</div>
          <p className="text-[11px] text-[#ffd2de] mt-1">Patents, Trademarks & Licenses</p>
        </div>

        <div className="bg-[#1c0c1d] border border-red-900/60 rounded-xl p-4 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-600/10 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-rose-300 uppercase tracking-wider">
              Critical (&le;30 Days)
            </span>
            <AlertTriangle className="w-4 h-4 text-rose-400 animate-pulse" />
          </div>
          <div className="text-2xl font-bold text-rose-400 mt-1">{criticalCount} Matters</div>
          <p className="text-[11px] text-rose-200/80 mt-1">Immediate action required</p>
        </div>

        <div className="bg-[#1c0c1d] border border-[#48183a] rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
              Total Fee & MAG Exposure
            </span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-1">
            ${totalFees.toLocaleString()} USD
          </div>
          <p className="text-[11px] text-[#ffd2de] mt-1">Annuities & Guarantee milestones</p>
        </div>

        <div className="bg-[#1c0c1d] border border-[#48183a] rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
              Power Automate Dispatch
            </span>
            <Zap className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-300 mt-1">100% Ready</div>
          <p className="text-[11px] text-emerald-200/80 mt-1">Teams adaptive cards active</p>
        </div>
      </div>

      {/* Action Header & Filtering Bar */}
      <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-4 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-[#8B0000] text-white">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Real-Time Statutory & Commercial Alert Stream
              </h3>
              <p className="text-xs text-[#c78297]">
                Continuous monitoring of patent expiries, trademark renewal windows, and licensing compliance.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleRunAiRiskAnalysis}
              disabled={loadingAi}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#722F37] hover:bg-[#8f3a47] text-white border border-[#a84250] transition-all flex items-center gap-1.5 shadow-md disabled:opacity-50"
            >
              {loadingAi ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                  <span>Synthesizing Strategy...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>AI Strategic Priority Briefing</span>
                </>
              )}
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-colors shadow-md flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record New Milestone</span>
            </button>

            <button
              onClick={() => exportToCSV("IP_Realtime_Alerts", alerts)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#270d29] hover:bg-[#3d153f] text-white border border-[#4d1a3b] transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-[#341128] text-xs">
          <div>
            <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">
              Filter by Category:
            </label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white focus:outline-none focus:border-[#8B0000]"
            >
              <option value="All">All Categories ({alerts.length})</option>
              <option value="Patent Expiry">Patent Expiry & Annuities</option>
              <option value="Trademark Renewal">Trademark Renewals</option>
              <option value="Licensing Milestone">Licensing Milestones & MAG</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">
              Filter by Severity:
            </label>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white focus:outline-none focus:border-[#8B0000]"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical (&le;30 Days)</option>
              <option value="High">High (&le;60 Days)</option>
              <option value="Warning">Warning (&le;90 Days)</option>
              <option value="Scheduled">Scheduled (&gt;90 Days)</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">
              Filter by Status:
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white focus:outline-none focus:border-[#8B0000]"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active / Pending Action</option>
              <option value="Acknowledged">Acknowledged</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">
              Search Matter / Asset ID:
            </label>
            <input
              type="text"
              placeholder="Search US-11482, EUIPO, Contoso..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000]"
            />
          </div>
        </div>
      </div>

      {/* AI Analysis Card if present */}
      {aiAnalysis && (
        <div className="bg-[#190d1a] border border-[#521c40] rounded-xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-[#3b152e] pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#ffd2de] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-300" />
              Executive AI Statutory Deadlines & Risk Briefing
            </span>
            <button
              onClick={() => setAiAnalysis("")}
              className="text-xs text-gray-400 hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed bg-[#100511] p-4 rounded-lg border border-[#341128] max-h-72 overflow-y-auto custom-scrollbar">
            {aiAnalysis}
          </div>
        </div>
      )}

      {/* Real-time Alerts List Cards */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-12 bg-[#190d1a] border border-[#441835] rounded-xl text-gray-400">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400 mb-2" />
            <p className="text-sm font-semibold">No alerts matching current filters.</p>
            <p className="text-xs text-gray-500 mt-1">All statutory deadlines are in compliance.</p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const isDispatched = dispatchedFlowId === alert.id;
            const severityColor =
              alert.severity === "Critical"
                ? "bg-rose-950/80 text-rose-300 border-rose-700"
                : alert.severity === "High"
                ? "bg-amber-950/80 text-amber-300 border-amber-700"
                : alert.severity === "Warning"
                ? "bg-yellow-950/80 text-yellow-300 border-yellow-700"
                : "bg-emerald-950/80 text-emerald-300 border-emerald-700";

            const categoryBadgeColor =
              alert.category === "Patent Expiry"
                ? "bg-[#4a1226] text-rose-200 border-rose-800"
                : alert.category === "Trademark Renewal"
                ? "bg-[#18364b] text-cyan-200 border-cyan-800"
                : "bg-[#143e2a] text-emerald-200 border-emerald-800";

            return (
              <div
                key={alert.id}
                className={`bg-[#190d1a] border rounded-xl p-4.5 shadow-lg transition-all ${
                  alert.severity === "Critical"
                    ? "border-rose-800/80 hover:border-rose-600 bg-gradient-to-r from-[#200a18] to-[#190d1a]"
                    : "border-[#441835] hover:border-[#8B0000]"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Info */}
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${severityColor}`}
                      >
                        {alert.severity}: {alert.daysRemaining} Days Left
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${categoryBadgeColor}`}
                      >
                        {alert.category}
                      </span>
                      <span className="text-xs font-mono font-bold text-rose-300 bg-[#270d29] px-2 py-0.5 rounded border border-[#4d1a3b]">
                        {alert.assetId}
                      </span>
                      <span className="text-[11px] text-gray-400 flex items-center gap-1">
                        <Globe className="w-3 h-3 text-[#c78297]" />
                        {alert.jurisdiction}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white leading-snug">
                      {alert.title}
                    </h4>
                    <p className="text-xs text-[#d69fb2]">{alert.assetTitle}</p>

                    <div className="p-2.5 rounded-lg bg-[#100511] border border-[#341128] text-xs text-gray-300 space-y-1">
                      <div className="flex items-start gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-amber-200">Recommended Action: </strong>
                          <span>{alert.recommendedAction}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Deadline & Action triggers */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 border-[#341128] pt-3 lg:pt-0">
                    <div className="text-left lg:text-right">
                      <div className="text-xs text-gray-400 flex items-center lg:justify-end gap-1">
                        <Calendar className="w-3.5 h-3.5 text-rose-300" />
                        <span>Deadline: <strong className="text-white">{alert.deadlineDate}</strong></span>
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        Financial Impact: <strong className="text-amber-300 font-mono">${alert.estimatedCostUSD.toLocaleString()} USD</strong>
                      </div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        Owner: <span className="text-gray-300">{alert.assignee}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => handleTriggerFlow(alert)}
                        disabled={isDispatched || alert.status === "Resolved"}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-all flex items-center gap-1.5 shadow-md disabled:opacity-50"
                        title="Dispatches automated Power Automate Teams card and email alert"
                      >
                        {isDispatched ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                            <span>Dispatching Teams Card...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5 text-amber-300" />
                            <span>Dispatch Power Automate Alert</span>
                          </>
                        )}
                      </button>

                      {alert.status !== "Resolved" ? (
                        <button
                          onClick={() => handleStatusChange(alert.id, "Resolved")}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#200d23] hover:bg-emerald-950/60 text-emerald-300 border border-[#431737] hover:border-emerald-700 transition-colors flex items-center gap-1"
                          title="Mark milestone as settled"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Resolve</span>
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 bg-emerald-950/60 px-2 py-1 rounded border border-emerald-800">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Custom Milestone Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-[#190a19] border border-[#521c40] rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#3b152e] pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-rose-400" />
                <span>Schedule New IP Milestone / Expiry Alert</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-xs text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddAlertSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-300 mb-1">Alert Title & Description:</label>
                <input
                  type="text"
                  required
                  value={newAlert.title}
                  onChange={(e) => setNewAlert({ ...newAlert, title: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 mb-1">Category:</label>
                  <select
                    value={newAlert.category}
                    onChange={(e) => setNewAlert({ ...newAlert, category: e.target.value as any })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  >
                    <option value="Patent Expiry">Patent Expiry & Annuities</option>
                    <option value="Trademark Renewal">Trademark Renewal</option>
                    <option value="Licensing Milestone">Licensing Milestone</option>
                    <option value="Statutory Bar">Statutory Bar Date</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 mb-1">Severity Tier:</label>
                  <select
                    value={newAlert.severity}
                    onChange={(e) => setNewAlert({ ...newAlert, severity: e.target.value as any })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  >
                    <option value="Critical">Critical (&le;30 Days)</option>
                    <option value="High">High (&le;60 Days)</option>
                    <option value="Warning">Warning (&le;90 Days)</option>
                    <option value="Scheduled">Scheduled (&gt;90 Days)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 mb-1">Asset ID (e.g. US-11482910):</label>
                  <input
                    type="text"
                    required
                    value={newAlert.assetId}
                    onChange={(e) => setNewAlert({ ...newAlert, assetId: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-1">Jurisdiction / Office:</label>
                  <input
                    type="text"
                    required
                    value={newAlert.jurisdiction}
                    onChange={(e) => setNewAlert({ ...newAlert, jurisdiction: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 mb-1">Statutory Deadline Date:</label>
                  <input
                    type="date"
                    required
                    value={newAlert.deadlineDate}
                    onChange={(e) => setNewAlert({ ...newAlert, deadlineDate: e.target.value })}
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-1">Estimated Cost (USD):</label>
                  <input
                    type="number"
                    value={newAlert.estimatedCostUSD}
                    onChange={(e) =>
                      setNewAlert({ ...newAlert, estimatedCostUSD: Number(e.target.value) })
                    }
                    className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Recommended Action & Mitigation:</label>
                <textarea
                  rows={2}
                  value={newAlert.recommendedAction}
                  onChange={(e) => setNewAlert({ ...newAlert, recommendedAction: e.target.value })}
                  className="w-full bg-[#240e25] border border-[#48183a] rounded-lg p-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#341128]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#2e132e] text-gray-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#8B0000] hover:bg-[#a60505] text-white font-bold shadow-md"
                >
                  Save Milestone Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
