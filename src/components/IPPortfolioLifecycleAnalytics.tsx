import React, { useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Area,
} from "recharts";
import {
  BarChart3,
  PieChart as PieChartIcon,
  TrendingUp,
  Layers,
  Sparkles,
  Filter,
  DollarSign,
  Clock,
  ShieldCheck,
  Calendar,
  Download,
  Info,
  ChevronRight,
  Target,
} from "lucide-react";
import { exportToCSV } from "../utils/exportUtils";

// Patent Lifecycle Stages Dataset
interface LifecycleStageData {
  stageId: string;
  stageName: string;
  shortName: string;
  activeMatters: number;
  avgDurationMonths: number;
  budgetAllocatedKUSD: number;
  allowanceProbability: number;
  officeActionsCount: number;
  stageDescription: string;
}

const LIFECYCLE_STAGES: LifecycleStageData[] = [
  {
    stageId: "st-1",
    stageName: "1. Invention Disclosure & Prior Art Search",
    shortName: "Disclosure & Prior Art",
    activeMatters: 184,
    avgDurationMonths: 2.8,
    budgetAllocatedKUSD: 145,
    allowanceProbability: 94,
    officeActionsCount: 0,
    stageDescription: "Initial disclosure review, automated Gemini prior art similarity indexing & clearance.",
  },
  {
    stageId: "st-2",
    stageName: "2. Provisional & International Filing (PCT)",
    shortName: "Provisional & PCT",
    activeMatters: 242,
    avgDurationMonths: 11.4,
    budgetAllocatedKUSD: 420,
    allowanceProbability: 89,
    officeActionsCount: 12,
    stageDescription: "Filing of priority applications and PCT international stage entries.",
  },
  {
    stageId: "st-3",
    stageName: "3. Non-Provisional Examination Docketing",
    shortName: "Examination Docket",
    activeMatters: 318,
    avgDurationMonths: 18.2,
    budgetAllocatedKUSD: 860,
    allowanceProbability: 82,
    officeActionsCount: 68,
    stageDescription: "Substantive examination by patent examiners at USPTO, EPO, and WIPO.",
  },
  {
    stageId: "st-4",
    stageName: "4. Office Action Response & Prosecution",
    shortName: "Office Action Response",
    activeMatters: 196,
    avgDurationMonths: 8.6,
    budgetAllocatedKUSD: 680,
    allowanceProbability: 76,
    officeActionsCount: 196,
    stageDescription: "Responding to 102/103 rejections with AI-assisted claim amendments.",
  },
  {
    stageId: "st-5",
    stageName: "5. Notice of Allowance & Grant Issuance",
    shortName: "Allowance & Grant",
    activeMatters: 412,
    avgDurationMonths: 3.4,
    budgetAllocatedKUSD: 310,
    allowanceProbability: 99,
    officeActionsCount: 0,
    stageDescription: "Issue fee payment, formal grant publication, and certificate issuance.",
  },
  {
    stageId: "st-6",
    stageName: "6. Post-Grant Annuities & Maintenance",
    shortName: "Maintenance & Annuities",
    activeMatters: 680,
    avgDurationMonths: 48.0,
    budgetAllocatedKUSD: 1420,
    allowanceProbability: 100,
    officeActionsCount: 0,
    stageDescription: "3.5, 7.5, and 11.5-year maintenance fee tracking, licensing, and portfolio defense.",
  },
];

// Multi-Year IP Portfolio Growth & Trends Dataset
interface PortfolioTrendPoint {
  year: string;
  patentFilings: number;
  patentsGranted: number;
  trademarkRegistrations: number;
  copyrightsRegistered: number;
  licensingRevenueMUSD: number;
  costSavingsMUSD: number;
}

const PORTFOLIO_TRENDS: PortfolioTrendPoint[] = [
  {
    year: "2021",
    patentFilings: 84,
    patentsGranted: 48,
    trademarkRegistrations: 36,
    copyrightsRegistered: 18,
    licensingRevenueMUSD: 2.4,
    costSavingsMUSD: 0.6,
  },
  {
    year: "2022",
    patentFilings: 128,
    patentsGranted: 76,
    trademarkRegistrations: 52,
    copyrightsRegistered: 28,
    licensingRevenueMUSD: 4.1,
    costSavingsMUSD: 1.2,
  },
  {
    year: "2023",
    patentFilings: 192,
    patentsGranted: 114,
    trademarkRegistrations: 78,
    copyrightsRegistered: 44,
    licensingRevenueMUSD: 7.8,
    costSavingsMUSD: 2.1,
  },
  {
    year: "2024",
    patentFilings: 275,
    patentsGranted: 168,
    trademarkRegistrations: 110,
    copyrightsRegistered: 65,
    licensingRevenueMUSD: 12.6,
    costSavingsMUSD: 3.8,
  },
  {
    year: "2025",
    patentFilings: 380,
    patentsGranted: 245,
    trademarkRegistrations: 154,
    copyrightsRegistered: 92,
    licensingRevenueMUSD: 19.4,
    costSavingsMUSD: 6.2,
  },
  {
    year: "2026 (YTD)",
    patentFilings: 460,
    patentsGranted: 320,
    trademarkRegistrations: 195,
    copyrightsRegistered: 124,
    licensingRevenueMUSD: 28.5,
    costSavingsMUSD: 9.4,
  },
  {
    year: "2027 (Proj)",
    patentFilings: 590,
    patentsGranted: 410,
    trademarkRegistrations: 250,
    copyrightsRegistered: 160,
    licensingRevenueMUSD: 38.0,
    costSavingsMUSD: 14.2,
  },
];

// Asset Mix Distribution Data
const ASSET_MIX_DATA = [
  { name: "Utility Patents", value: 1240, color: "#8B0000", percentage: "48%" },
  { name: "Design Patents", value: 380, color: "#a82537", percentage: "15%" },
  { name: "Registered Trademarks", value: 580, color: "#722F37", percentage: "22%" },
  { name: "Software Copyrights", value: 260, color: "#a855f7", percentage: "10%" },
  { name: "Trade Secrets & Datasets", value: 120, color: "#f59e0b", percentage: "5%" },
];

// Legal Status Distribution Data
const STATUS_DISTRIBUTION_DATA = [
  { name: "Granted / Active", value: 1420, color: "#10b981", percentage: "55%" },
  { name: "Pending Examination", value: 560, color: "#3b82f6", percentage: "22%" },
  { name: "Under Office Action", value: 320, color: "#f59e0b", percentage: "12%" },
  { name: "Notice of Allowance", value: 180, color: "#8b5cf6", percentage: "7%" },
  { name: "Expiring Soon (<180d)", value: 100, color: "#ef4444", percentage: "4%" },
];

// Technology Sector Distribution Data
const TECH_SECTOR_DATA = [
  { name: "AI & Multi-Agent Architecture", value: 940, color: "#8B0000", percentage: "36%" },
  { name: "Quantum Cryptography & Ledger", value: 620, color: "#9333ea", percentage: "24%" },
  { name: "Enterprise Cloud & Dataverse", value: 510, color: "#2563eb", percentage: "20%" },
  { name: "Cybersecurity & IAM Tokens", value: 320, color: "#059669", percentage: "12%" },
  { name: "CleanTech & Green Energy", value: 190, color: "#d97706", percentage: "8%" },
];

export const IPPortfolioLifecycleAnalytics: React.FC = () => {
  const [lifecycleMetric, setLifecycleMetric] = useState<
    "activeMatters" | "budgetAllocatedKUSD" | "avgDurationMonths" | "allowanceProbability"
  >("activeMatters");

  const [trendChartType, setTrendChartType] = useState<"composed" | "stackedBar" | "pureBar">("composed");
  const [activePieTab, setActivePieTab] = useState<"assetMix" | "legalStatus" | "techSector">("assetMix");
  const [hoveredStage, setHoveredStage] = useState<LifecycleStageData | null>(null);

  const getMetricLabel = () => {
    switch (lifecycleMetric) {
      case "activeMatters":
        return "Active Patent Matters (Count)";
      case "budgetAllocatedKUSD":
        return "Budget Allocated ($k USD)";
      case "avgDurationMonths":
        return "Average Stage Duration (Months)";
      case "allowanceProbability":
        return "Stage Allowance Probability (%)";
    }
  };

  const getMetricColor = () => {
    switch (lifecycleMetric) {
      case "activeMatters":
        return "#8B0000";
      case "budgetAllocatedKUSD":
        return "#f59e0b";
      case "avgDurationMonths":
        return "#3b82f6";
      case "allowanceProbability":
        return "#10b981";
    }
  };

  const currentPieData =
    activePieTab === "assetMix"
      ? ASSET_MIX_DATA
      : activePieTab === "legalStatus"
      ? STATUS_DISTRIBUTION_DATA
      : TECH_SECTOR_DATA;

  const totalPieAssets = currentPieData.reduce((acc, curr) => acc + curr.value, 0);

  const handleExportData = () => {
    exportToCSV("Patent_Lifecycle_Stages_Analytics", LIFECYCLE_STAGES);
  };

  return (
    <div className="space-y-6">
      {/* Analytics Section Header */}
      <div className="bg-gradient-to-r from-[#290d21] via-[#3a102b] to-[#1a0718] border border-[#521c40] rounded-2xl p-5 shadow-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#8B0000] text-white border border-[#b81d2f] shadow-lg">
            <BarChart3 className="w-6 h-6 text-amber-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                Interactive IP Portfolio & Patent Lifecycle Analytics
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#722F37] text-white px-2.5 py-0.5 rounded border border-[#9c3947]">
                Recharts Integration
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Live visualization of patent prosecution lifecycle funnels, multi-year asset growth, and portfolio distribution.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportData}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2a102a] text-white hover:bg-[#3d163d] border border-[#521c40] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Analytics CSV</span>
          </button>
        </div>
      </div>

      {/* Row 1: Patent Lifecycle Stages Interactive Bar Chart */}
      <div className="bg-[#190d1a] border border-[#441835] rounded-2xl p-5 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3b152e] pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-bold text-white tracking-wide">
                Patent Lifecycle Stages & Prosecution Pipeline (Stages 1–6)
              </h3>
            </div>
            <p className="text-xs text-[#b88c9e]">
              Visualizes asset distribution and execution metrics across every phase of the patent prosecution workflow.
            </p>
          </div>

          {/* Metric Switcher Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setLifecycleMetric("activeMatters")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                lifecycleMetric === "activeMatters"
                  ? "bg-[#8B0000] text-white border-[#b81d2f] shadow-md"
                  : "bg-[#250d27] text-[#c78297] border-[#441738] hover:bg-[#341236]"
              }`}
            >
              Active Matters (Count)
            </button>
            <button
              onClick={() => setLifecycleMetric("budgetAllocatedKUSD")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                lifecycleMetric === "budgetAllocatedKUSD"
                  ? "bg-[#8B0000] text-white border-[#b81d2f] shadow-md"
                  : "bg-[#250d27] text-[#c78297] border-[#441738] hover:bg-[#341236]"
              }`}
            >
              Budget ($k USD)
            </button>
            <button
              onClick={() => setLifecycleMetric("avgDurationMonths")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                lifecycleMetric === "avgDurationMonths"
                  ? "bg-[#8B0000] text-white border-[#b81d2f] shadow-md"
                  : "bg-[#250d27] text-[#c78297] border-[#441738] hover:bg-[#341236]"
              }`}
            >
              Avg Duration (Months)
            </button>
            <button
              onClick={() => setLifecycleMetric("allowanceProbability")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                lifecycleMetric === "allowanceProbability"
                  ? "bg-[#8B0000] text-white border-[#b81d2f] shadow-md"
                  : "bg-[#250d27] text-[#c78297] border-[#441738] hover:bg-[#341236]"
              }`}
            >
              Allowance Rate (%)
            </button>
          </div>
        </div>

        {/* Recharts Bar Chart */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={LIFECYCLE_STAGES}
              margin={{ top: 20, right: 30, left: 10, bottom: 25 }}
              onMouseMove={(state: any) => {
                if (state && state.activePayload && state.activePayload.length > 0) {
                  setHoveredStage(state.activePayload[0].payload as LifecycleStageData);
                }
              }}
              onMouseLeave={() => setHoveredStage(null)}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#3b152e" vertical={false} />
              <XAxis
                dataKey="shortName"
                stroke="#c78297"
                fontSize={11}
                tickLine={false}
                interval={0}
                angle={-10}
                textAnchor="end"
              />
              <YAxis
                stroke="#c78297"
                fontSize={11}
                tickLine={false}
                tickFormatter={(val) =>
                  lifecycleMetric === "budgetAllocatedKUSD"
                    ? `$${val}k`
                    : lifecycleMetric === "allowanceProbability"
                    ? `${val}%`
                    : lifecycleMetric === "avgDurationMonths"
                    ? `${val}m`
                    : String(val)
                }
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as LifecycleStageData;
                    return (
                      <div className="bg-[#1f0a20] border border-[#8B0000] p-3 rounded-xl shadow-2xl text-xs text-white space-y-1.5 max-w-xs">
                        <div className="font-bold text-amber-200 border-b border-[#4d1a3b] pb-1">
                          {data.stageName}
                        </div>
                        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-gray-300">
                          <div>Active Matters: <span className="font-bold text-white">{data.activeMatters}</span></div>
                          <div>Avg Duration: <span className="font-bold text-amber-300">{data.avgDurationMonths} mo</span></div>
                          <div>Budget: <span className="font-bold text-emerald-300">${data.budgetAllocatedKUSD}k</span></div>
                          <div>Allowance Rate: <span className="font-bold text-purple-300">{data.allowanceProbability}%</span></div>
                        </div>
                        <p className="text-[10px] text-[#d69fb2] italic pt-1 border-t border-[#341128]">
                          {data.stageDescription}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey={lifecycleMetric}
                name={getMetricLabel()}
                fill={getMetricColor()}
                radius={[6, 6, 0, 0]}
              >
                {LIFECYCLE_STAGES.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      hoveredStage?.stageId === entry.stageId
                        ? "#e11d48"
                        : index === 4 || index === 5
                        ? "#722F37"
                        : "#8B0000"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Dynamic Summary Cards for Lifecycle Stages */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2 border-t border-[#3b152e]">
          {LIFECYCLE_STAGES.map((stage) => (
            <div
              key={stage.stageId}
              onMouseEnter={() => setHoveredStage(stage)}
              onMouseLeave={() => setHoveredStage(null)}
              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                hoveredStage?.stageId === stage.stageId
                  ? "bg-[#2c0e27] border-[#8B0000] shadow-lg scale-102"
                  : "bg-[#200b21] border-[#411636] hover:bg-[#280d29]"
              }`}
            >
              <div className="text-[10px] font-bold text-rose-300 truncate mb-1">
                {stage.shortName}
              </div>
              <div className="text-base font-extrabold text-white font-mono">
                {stage.activeMatters}
                <span className="text-[10px] text-gray-400 font-normal ml-1">matters</span>
              </div>
              <div className="text-[10px] text-amber-300 mt-0.5">
                ${stage.budgetAllocatedKUSD}k • {stage.avgDurationMonths}mo
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Row 2: Two Columns - Multi-Year Trends (Left) & Portfolio Distribution Donut/Pie Charts (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Multi-Year IP Portfolio Trends */}
        <div className="lg:col-span-7 bg-[#190d1a] border border-[#441835] rounded-2xl p-5 shadow-2xl space-y-4 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3b152e] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white tracking-wide">
                  IP Portfolio Growth & Multi-Year Trends (2021–2027)
                </h3>
              </div>
              <p className="text-xs text-[#b88c9e]">
                Comparative volumes of filings, grants, and annual licensing revenue inflow ($M).
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setTrendChartType("composed")}
                className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                  trendChartType === "composed"
                    ? "bg-[#8B0000] text-white border-[#b81d2f]"
                    : "bg-[#250d27] text-gray-400 border-[#441738]"
                }`}
              >
                Composed Line & Bar
              </button>
              <button
                onClick={() => setTrendChartType("stackedBar")}
                className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                  trendChartType === "stackedBar"
                    ? "bg-[#8B0000] text-white border-[#b81d2f]"
                    : "bg-[#250d27] text-gray-400 border-[#441738]"
                }`}
              >
                Stacked Bars
              </button>
            </div>
          </div>

          {/* Composed Chart */}
          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              {trendChartType === "composed" ? (
                <ComposedChart
                  data={PORTFOLIO_TRENDS}
                  margin={{ top: 15, right: 20, left: 0, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#3b152e" vertical={false} />
                  <XAxis dataKey="year" stroke="#c78297" fontSize={11} tickLine={false} />
                  <YAxis
                    yAxisId="left"
                    stroke="#c78297"
                    fontSize={11}
                    tickLine={false}
                    label={{ value: "Asset Volume", angle: -90, position: "insideLeft", fill: "#c78297", fontSize: 10 }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#10b981"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(val) => `$${val}M`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f0a20",
                      borderColor: "#8B0000",
                      borderRadius: "12px",
                      fontSize: "12px",
                      color: "#fff",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                  <Bar yAxisId="left" dataKey="patentFilings" name="Patent Filings" fill="#8B0000" radius={[4, 4, 0, 0]} />
                  <Bar yAxisId="left" dataKey="patentsGranted" name="Patents Granted" fill="#722F37" radius={[4, 4, 0, 0]} />
                  <Bar yAxisId="left" dataKey="trademarkRegistrations" name="Trademarks Reg." fill="#a855f7" radius={[4, 4, 0, 0]} />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="licensingRevenueMUSD"
                    name="Licensing Revenue ($M)"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#10b981" }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="costSavingsMUSD"
                    name="AI Cost Savings ($M)"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={{ r: 3, fill: "#f59e0b" }}
                  />
                </ComposedChart>
              ) : (
                <BarChart
                  data={PORTFOLIO_TRENDS}
                  margin={{ top: 15, right: 20, left: 0, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#3b152e" vertical={false} />
                  <XAxis dataKey="year" stroke="#c78297" fontSize={11} tickLine={false} />
                  <YAxis stroke="#c78297" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f0a20",
                      borderColor: "#8B0000",
                      borderRadius: "12px",
                      fontSize: "12px",
                      color: "#fff",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                  <Bar dataKey="patentFilings" name="Patent Filings" stackId="a" fill="#8B0000" />
                  <Bar dataKey="patentsGranted" name="Patents Granted" stackId="a" fill="#722F37" />
                  <Bar dataKey="trademarkRegistrations" name="Trademarks" stackId="a" fill="#a855f7" />
                  <Bar dataKey="copyrightsRegistered" name="Copyrights" stackId="a" fill="#3b82f6" />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#d69fb2] bg-[#120513] p-3 rounded-xl border border-[#3b152e]">
            <span>CAGR (2021–2026): <strong className="text-emerald-400 font-bold">+38.4% YoY</strong></span>
            <span>2026 Total Portfolio Valuation: <strong className="text-amber-300 font-bold">$184.2M USD</strong></span>
          </div>
        </div>

        {/* Right 5 cols: Interactive Donut & Pie Charts */}
        <div className="lg:col-span-5 bg-[#190d1a] border border-[#441835] rounded-2xl p-5 shadow-2xl space-y-4 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3b152e] pb-3">
            <div className="flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white tracking-wide">
                Portfolio Breakdown (Pie / Donut)
              </h3>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setActivePieTab("assetMix")}
                className={`px-2 py-1 rounded text-[11px] font-bold border ${
                  activePieTab === "assetMix"
                    ? "bg-[#8B0000] text-white border-[#b81d2f]"
                    : "bg-[#250d27] text-gray-400 border-[#441738]"
                }`}
              >
                Asset Mix
              </button>
              <button
                onClick={() => setActivePieTab("legalStatus")}
                className={`px-2 py-1 rounded text-[11px] font-bold border ${
                  activePieTab === "legalStatus"
                    ? "bg-[#8B0000] text-white border-[#b81d2f]"
                    : "bg-[#250d27] text-gray-400 border-[#441738]"
                }`}
              >
                Status
              </button>
              <button
                onClick={() => setActivePieTab("techSector")}
                className={`px-2 py-1 rounded text-[11px] font-bold border ${
                  activePieTab === "techSector"
                    ? "bg-[#8B0000] text-white border-[#b81d2f]"
                    : "bg-[#250d27] text-gray-400 border-[#441738]"
                }`}
              >
                Sector
              </button>
            </div>
          </div>

          {/* Recharts Pie Chart with Inner Donut Hole */}
          <div className="h-64 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={currentPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {currentPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#190d1a" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-[#1f0a20] border border-[#8B0000] p-2.5 rounded-xl shadow-xl text-xs text-white">
                          <div className="font-bold">{data.name}</div>
                          <div className="text-amber-300 font-mono">
                            {data.value.toLocaleString()} assets ({data.percentage})
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Centered Donut Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-lg font-extrabold text-white font-mono">
                {totalPieAssets.toLocaleString()}
              </span>
              <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider">
                Total Assets
              </span>
            </div>
          </div>

          {/* Custom Visual Legend with Percentages */}
          <div className="space-y-1.5 pt-2 border-t border-[#3b152e]">
            {currentPieData.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs text-gray-300 bg-[#120413] px-2.5 py-1.5 rounded-lg border border-[#341128]"
              >
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="truncate max-w-[170px] text-gray-200">{item.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white font-mono">{item.value.toLocaleString()}</span>
                  <span className="text-[10px] text-rose-300 font-semibold bg-[#2a0e26] px-1.5 py-0.5 rounded border border-[#48183a]">
                    {item.percentage}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
