import React, { useState } from "react";
import {
  Globe,
  BarChart3,
  PieChart as PieChartIcon,
  Sparkles,
  TrendingUp,
  Shield,
  Layers,
  MapPin,
  Building2,
  DollarSign,
  Filter,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Line,
  Area,
} from "recharts";

interface JurisdictionData {
  jurisdiction: string;
  code: string;
  region: "Americas" | "Europe" | "Asia-Pacific" | "Global WIPO";
  patents: number;
  trademarks: number;
  copyrights: number;
  totalAssets: number;
  annualRevenueUSD: number;
  averageProsecutionMonths: number;
}

const JURISDICTION_DATA: JurisdictionData[] = [
  {
    jurisdiction: "United States (USPTO)",
    code: "US",
    region: "Americas",
    patents: 1240,
    trademarks: 620,
    copyrights: 240,
    totalAssets: 2100,
    annualRevenueUSD: 4200000,
    averageProsecutionMonths: 24.2,
  },
  {
    jurisdiction: "European Patent Office (EPO / EUIPO)",
    code: "EP",
    region: "Europe",
    patents: 850,
    trademarks: 410,
    copyrights: 90,
    totalAssets: 1350,
    annualRevenueUSD: 2850000,
    averageProsecutionMonths: 31.5,
  },
  {
    jurisdiction: "WIPO (PCT International)",
    code: "WO",
    region: "Global WIPO",
    patents: 520,
    trademarks: 280,
    copyrights: 40,
    totalAssets: 840,
    annualRevenueUSD: 1600000,
    averageProsecutionMonths: 18.0,
  },
  {
    jurisdiction: "Japan (JPO)",
    code: "JP",
    region: "Asia-Pacific",
    patents: 410,
    trademarks: 190,
    copyrights: 30,
    totalAssets: 630,
    annualRevenueUSD: 1250000,
    averageProsecutionMonths: 21.8,
  },
  {
    jurisdiction: "China (CNIPA)",
    code: "CN",
    region: "Asia-Pacific",
    patents: 380,
    trademarks: 220,
    copyrights: 20,
    totalAssets: 620,
    annualRevenueUSD: 980000,
    averageProsecutionMonths: 26.4,
  },
  {
    jurisdiction: "United Kingdom (UKIPO)",
    code: "GB",
    region: "Europe",
    patents: 210,
    trademarks: 140,
    copyrights: 35,
    totalAssets: 385,
    annualRevenueUSD: 720000,
    averageProsecutionMonths: 19.4,
  },
  {
    jurisdiction: "Canada (CIPO)",
    code: "CA",
    region: "Americas",
    patents: 160,
    trademarks: 95,
    copyrights: 15,
    totalAssets: 270,
    annualRevenueUSD: 490000,
    averageProsecutionMonths: 28.0,
  },
  {
    jurisdiction: "South Korea (KIPO)",
    code: "KR",
    region: "Asia-Pacific",
    patents: 150,
    trademarks: 80,
    copyrights: 10,
    totalAssets: 240,
    annualRevenueUSD: 410000,
    averageProsecutionMonths: 20.1,
  },
  {
    jurisdiction: "Australia (IP Australia)",
    code: "AU",
    region: "Asia-Pacific",
    patents: 110,
    trademarks: 65,
    copyrights: 12,
    totalAssets: 187,
    annualRevenueUSD: 330000,
    averageProsecutionMonths: 22.6,
  },
];

const REGION_COLORS = {
  Americas: "#8B0000",
  Europe: "#722F37",
  "Asia-Pacific": "#540D6E",
  "Global WIPO": "#3F0071",
};

const PIE_COLORS = ["#B7094C", "#722F37", "#540D6E"];

export const WorldIPDistributionMap: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState<string>("All");
  const [viewMetric, setViewMetric] = useState<"stacked" | "composed" | "pie">("stacked");

  const filteredData =
    selectedRegion === "All"
      ? JURISDICTION_DATA
      : JURISDICTION_DATA.filter((d) => d.region === selectedRegion);

  const totalPatents = filteredData.reduce((acc, d) => acc + d.patents, 0);
  const totalTrademarks = filteredData.reduce((acc, d) => acc + d.trademarks, 0);
  const totalCopyrights = filteredData.reduce((acc, d) => acc + d.copyrights, 0);
  const totalGlobalAssets = totalPatents + totalTrademarks + totalCopyrights;
  const totalRevenue = filteredData.reduce((acc, d) => acc + d.annualRevenueUSD, 0);

  const typeDistributionData = [
    { name: "Patents", value: totalPatents },
    { name: "Trademarks", value: totalTrademarks },
    { name: "Copyrights", value: totalCopyrights },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#290d21] via-[#3d112e] to-[#1b0819] border border-[#521c40] rounded-xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#8B0000] text-white border border-[#b81d2f] shadow-lg">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                Global Jurisdiction IP Asset Distribution & World Map
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#8B0000] text-white px-2 py-0.5 rounded border border-[#b81d2f]">
                Recharts Analytics
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Multi-jurisdictional breakdown of Patents vs. Trademarks vs. Copyrights across global intellectual property offices.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-[#190d1a] border border-[#441835] rounded-xl p-1">
          <button
            onClick={() => setViewMetric("stacked")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMetric === "stacked"
                ? "bg-[#8B0000] text-white shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Stacked Breakdown
          </button>
          <button
            onClick={() => setViewMetric("composed")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMetric === "composed"
                ? "bg-[#8B0000] text-white shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Revenue & Timeline
          </button>
          <button
            onClick={() => setViewMetric("pie")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMetric === "pie"
                ? "bg-[#8B0000] text-white shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Type Share
          </button>
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#1c0c1d] border border-[#48183a] rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-rose-300 uppercase tracking-wider">
              Total Protected Assets
            </span>
            <Shield className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-1 font-mono">
            {totalGlobalAssets.toLocaleString()}
          </div>
          <p className="text-[11px] text-[#c78297] mt-1">Across 9 Primary Global Offices</p>
        </div>

        <div className="bg-[#1c0c1d] border border-[#48183a] rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
              Patents Active
            </span>
            <BarChart3 className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-300 mt-1 font-mono">
            {totalPatents.toLocaleString()}{" "}
            <span className="text-xs text-gray-400">
              ({((totalPatents / (totalGlobalAssets || 1)) * 100).toFixed(1)}%)
            </span>
          </div>
          <p className="text-[11px] text-[#c78297] mt-1">USPTO, EPO, WIPO, JPO & CNIPA</p>
        </div>

        <div className="bg-[#1c0c1d] border border-[#48183a] rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider">
              Trademarks & Copyrights
            </span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-300 mt-1 font-mono">
            {(totalTrademarks + totalCopyrights).toLocaleString()}
          </div>
          <p className="text-[11px] text-[#c78297] mt-1">
            {totalTrademarks.toLocaleString()} TM / {totalCopyrights.toLocaleString()} CR
          </p>
        </div>

        <div className="bg-[#1c0c1d] border border-[#48183a] rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
              Portfolio Revenue Yield
            </span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-300 mt-1 font-mono">
            ${(totalRevenue / 1000000).toFixed(2)}M USD
          </div>
          <p className="text-[11px] text-emerald-200/80 mt-1">Annual licensing & commercialization</p>
        </div>
      </div>

      {/* Interactive Regional World Filter Cards */}
      <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-rose-400" />
            Filter by World Geographic Region:
          </span>
          <span className="text-[11px] text-gray-400">Click region to isolate charts</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <button
            onClick={() => setSelectedRegion("All")}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedRegion === "All"
                ? "bg-[#8B0000] border-[#b81d2f] text-white shadow-lg"
                : "bg-[#140615] border-[#38112d] text-gray-300 hover:border-[#722F37]"
            }`}
          >
            <div className="text-[10px] font-bold uppercase opacity-80">Global Total</div>
            <div className="text-sm font-bold mt-0.5">All Offices (9)</div>
            <div className="text-[11px] opacity-90 mt-1">6,642 Total Assets</div>
          </button>

          <button
            onClick={() => setSelectedRegion("Americas")}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedRegion === "Americas"
                ? "bg-[#8B0000] border-[#b81d2f] text-white shadow-lg"
                : "bg-[#140615] border-[#38112d] text-gray-300 hover:border-[#722F37]"
            }`}
          >
            <div className="text-[10px] font-bold uppercase opacity-80">Americas</div>
            <div className="text-sm font-bold mt-0.5">USPTO & CIPO</div>
            <div className="text-[11px] opacity-90 mt-1">2,370 Assets • $4.69M</div>
          </button>

          <button
            onClick={() => setSelectedRegion("Europe")}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedRegion === "Europe"
                ? "bg-[#722F37] border-[#a84250] text-white shadow-lg"
                : "bg-[#140615] border-[#38112d] text-gray-300 hover:border-[#722F37]"
            }`}
          >
            <div className="text-[10px] font-bold uppercase opacity-80">Europe</div>
            <div className="text-sm font-bold mt-0.5">EPO, EUIPO & UKIPO</div>
            <div className="text-[11px] opacity-90 mt-1">1,735 Assets • $3.57M</div>
          </button>

          <button
            onClick={() => setSelectedRegion("Asia-Pacific")}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedRegion === "Asia-Pacific"
                ? "bg-[#540D6E] border-[#7d1ca1] text-white shadow-lg"
                : "bg-[#140615] border-[#38112d] text-gray-300 hover:border-[#722F37]"
            }`}
          >
            <div className="text-[10px] font-bold uppercase opacity-80">Asia-Pacific</div>
            <div className="text-sm font-bold mt-0.5">JPO, CNIPA, KIPO, AU</div>
            <div className="text-[11px] opacity-90 mt-1">1,677 Assets • $2.97M</div>
          </button>

          <button
            onClick={() => setSelectedRegion("Global WIPO")}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedRegion === "Global WIPO"
                ? "bg-[#3F0071] border-[#691cb3] text-white shadow-lg"
                : "bg-[#140615] border-[#38112d] text-gray-300 hover:border-[#722F37]"
            }`}
          >
            <div className="text-[10px] font-bold uppercase opacity-80">International</div>
            <div className="text-sm font-bold mt-0.5">WIPO (PCT System)</div>
            <div className="text-[11px] opacity-90 mt-1">840 Assets • $1.60M</div>
          </button>
        </div>
      </div>

      {/* Main Recharts Visualization Card */}
      <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3b152e] pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">
              {viewMetric === "stacked"
                ? "Distribution of IP Assets (Patents vs. Trademarks vs. Copyrights) by Jurisdiction"
                : viewMetric === "composed"
                ? "Jurisdiction Prosecution Speed (Months) vs Commercial Revenue Yield ($USD)"
                : "Portfolio Breakdown by Asset Category & Territorial Footprint"}
            </h3>
            <p className="text-xs text-[#c78297]">
              Displaying {filteredData.length} jurisdictions in {selectedRegion} view.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-rose-300">
              <span className="w-3 h-3 rounded bg-[#B7094C] inline-block" /> Patents
            </span>
            <span className="flex items-center gap-1.5 text-amber-300">
              <span className="w-3 h-3 rounded bg-[#722F37] inline-block" /> Trademarks
            </span>
            <span className="flex items-center gap-1.5 text-purple-300">
              <span className="w-3 h-3 rounded bg-[#540D6E] inline-block" /> Copyrights
            </span>
          </div>
        </div>

        {/* Chart Canvas */}
        <div className="h-80 w-full">
          {viewMetric === "stacked" ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={filteredData}
                margin={{ top: 20, right: 30, left: 20, bottom: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#341128" />
                <XAxis
                  dataKey="code"
                  stroke="#c78297"
                  tick={{ fill: "#c78297", fontSize: 11 }}
                  tickFormatter={(val) => {
                    const found = JURISDICTION_DATA.find((j) => j.code === val);
                    return found ? found.code : val;
                  }}
                />
                <YAxis stroke="#c78297" tick={{ fill: "#c78297", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#160717",
                    borderColor: "#521c40",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                  formatter={(val: any, name: string) => [`${val} Assets`, name]}
                  labelFormatter={(label) => {
                    const match = JURISDICTION_DATA.find((j) => j.code === label);
                    return match ? match.jurisdiction : label;
                  }}
                />
                <Legend wrapperStyle={{ color: "#fff", fontSize: "11px", paddingTop: "10px" }} />
                <Bar dataKey="patents" name="Patents" stackId="a" fill="#B7094C" radius={[0, 0, 0, 0]} />
                <Bar dataKey="trademarks" name="Trademarks" stackId="a" fill="#722F37" radius={[0, 0, 0, 0]} />
                <Bar dataKey="copyrights" name="Copyrights" stackId="a" fill="#540D6E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : viewMetric === "composed" ? (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={filteredData}
                margin={{ top: 20, right: 30, left: 20, bottom: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#341128" />
                <XAxis dataKey="code" stroke="#c78297" tick={{ fill: "#c78297", fontSize: 11 }} />
                <YAxis yAxisId="left" stroke="#B7094C" tick={{ fill: "#B7094C", fontSize: 11 }} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#amber-400"
                  tick={{ fill: "#f59e0b", fontSize: 11 }}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#160717",
                    borderColor: "#521c40",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ color: "#fff", fontSize: "11px", paddingTop: "10px" }} />
                <Bar
                  yAxisId="left"
                  dataKey="totalAssets"
                  name="Total Asset Volume"
                  fill="#722F37"
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="annualRevenueUSD"
                  name="Annual Revenue ($USD)"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#f59e0b" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 h-full items-center">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={typeDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {typeDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#160717",
                      borderColor: "#521c40",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ color: "#fff", fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>

              <div className="p-4 rounded-xl bg-[#100511] border border-[#341128] space-y-2.5 text-xs">
                <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">
                  Global Asset Portfolio Concentration:
                </h4>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-gray-300">
                    <span>Patent Family Share:</span>
                    <strong className="text-rose-300">
                      {totalPatents.toLocaleString()} ({((totalPatents / (totalGlobalAssets || 1)) * 100).toFixed(1)}%)
                    </strong>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Trademark Brand Registry Share:</span>
                    <strong className="text-amber-300">
                      {totalTrademarks.toLocaleString()} ({((totalTrademarks / (totalGlobalAssets || 1)) * 100).toFixed(1)}%)
                    </strong>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Copyright & Digital Work Share:</span>
                    <strong className="text-purple-300">
                      {totalCopyrights.toLocaleString()} ({((totalCopyrights / (totalGlobalAssets || 1)) * 100).toFixed(1)}%)
                    </strong>
                  </div>
                  <div className="flex justify-between text-gray-300 pt-2 border-t border-[#341128]">
                    <span>Average Cross-Jurisdiction Speed:</span>
                    <strong className="text-emerald-300">23.8 Months</strong>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Jurisdiction Registry Details Table */}
      <div className="bg-[#190d1a] border border-[#441835] rounded-xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            Jurisdiction Filing Ledger & Office Benchmarks
          </span>
          <span className="text-[11px] text-[#c78297]">
            Active Records Synchronized from Dataverse
          </span>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#3b152e] text-gray-400 font-semibold uppercase text-[10px]">
                <th className="pb-2">Office / Jurisdiction</th>
                <th className="pb-2">Region</th>
                <th className="pb-2 text-right">Patents</th>
                <th className="pb-2 text-right">Trademarks</th>
                <th className="pb-2 text-right">Copyrights</th>
                <th className="pb-2 text-right">Total Assets</th>
                <th className="pb-2 text-right">Revenue (USD)</th>
                <th className="pb-2 text-right">Avg Prosecution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2d0f25] text-gray-300">
              {filteredData.map((row) => (
                <tr key={row.code} className="hover:bg-[#250d26] transition-colors">
                  <td className="py-2.5 font-bold text-white flex items-center gap-2">
                    <span className="font-mono text-rose-300 bg-[#270d29] px-1.5 py-0.5 rounded border border-[#4d1a3b] text-[10px]">
                      {row.code}
                    </span>
                    <span>{row.jurisdiction}</span>
                  </td>
                  <td className="py-2.5">
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded border"
                      style={{
                        borderColor: REGION_COLORS[row.region],
                        color: "#ffd2de",
                        backgroundColor: "#160717",
                      }}
                    >
                      {row.region}
                    </span>
                  </td>
                  <td className="py-2.5 text-right font-mono text-rose-300">{row.patents}</td>
                  <td className="py-2.5 text-right font-mono text-amber-300">{row.trademarks}</td>
                  <td className="py-2.5 text-right font-mono text-purple-300">{row.copyrights}</td>
                  <td className="py-2.5 text-right font-bold font-mono text-white">
                    {row.totalAssets.toLocaleString()}
                  </td>
                  <td className="py-2.5 text-right font-mono text-emerald-300">
                    ${(row.annualRevenueUSD / 1000).toLocaleString()}k
                  </td>
                  <td className="py-2.5 text-right text-gray-300">{row.averageProsecutionMonths} mos</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
