import React from "react";
import {
  Search,
  Filter,
  X,
  RotateCcw,
  Calendar,
  User,
  Shield,
  Globe,
  Tag,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";

export interface DataverseFilterState {
  searchQuery: string;
  status: string;
  owner: string;
  jurisdiction: string;
  filingYear: string;
  confidentiality: string;
}

interface DataverseGlobalSearchFilterBarProps {
  filters: DataverseFilterState;
  onFilterChange: (newFilters: DataverseFilterState) => void;
  onResetFilters: () => void;
  totalRecordsCount: number;
  filteredRecordsCount: number;
  activeEntityTab: "all" | "patents" | "trademarks" | "copyrights" | "auditLedger";
  onTabChange?: (tab: "all" | "patents" | "trademarks" | "copyrights" | "auditLedger") => void;
  availableOwners: string[];
  availableStatuses: string[];
  availableJurisdictions: string[];
  availableYears: string[];
  patentMatchCount?: number;
  trademarkMatchCount?: number;
  copyrightMatchCount?: number;
  totalAssetsMatchCount?: number;
}

export const DataverseGlobalSearchFilterBar: React.FC<DataverseGlobalSearchFilterBarProps> = ({
  filters,
  onFilterChange,
  onResetFilters,
  totalRecordsCount,
  filteredRecordsCount,
  activeEntityTab,
  onTabChange,
  availableOwners,
  availableStatuses,
  availableJurisdictions,
  availableYears,
  patentMatchCount = 0,
  trademarkMatchCount = 0,
  copyrightMatchCount = 0,
  totalAssetsMatchCount = 0,
}) => {
  const hasActiveFilters =
    filters.searchQuery.trim() !== "" ||
    filters.status !== "ALL" ||
    filters.owner !== "ALL" ||
    filters.jurisdiction !== "ALL" ||
    filters.filingYear !== "ALL" ||
    filters.confidentiality !== "ALL";

  const handleUpdate = (field: keyof DataverseFilterState, value: string) => {
    onFilterChange({
      ...filters,
      [field]: value,
    });
  };

  const handleClearField = (field: keyof DataverseFilterState) => {
    onFilterChange({
      ...filters,
      [field]: field === "searchQuery" ? "" : "ALL",
    });
  };

  return (
    <div className="bg-[#150616] border border-[#441835] rounded-xl p-4 shadow-xl space-y-3">
      {/* Top row: Primary Universal Search Input */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Universal Search Input with Live Simultaneous Scope */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#c78297] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder={
              activeEntityTab === "all"
                ? "Simultaneous Universal Query across all Patents, Trademarks & Copyrights (IDs, titles, marks, owners)..."
                : activeEntityTab === "patents"
                ? "Global query patents (e.g. 'Quantum', 'USPTO', 'US-11928400', 'Contoso', 'Granted')..."
                : activeEntityTab === "trademarks"
                ? "Global query trademarks (e.g. 'NEURAMARK', 'TM-9988124', 'Class 42', 'Registered')..."
                : activeEntityTab === "copyrights"
                ? "Global query copyrights (e.g. 'Architecture Engine', 'TX000994821', 'Guild')..."
                : "Search immutable audit ledger, action types, authors, timestamps..."
            }
            value={filters.searchQuery}
            onChange={(e) => handleUpdate("searchQuery", e.target.value)}
            className="w-full bg-[#200d23] border border-[#4d1a3b] rounded-lg pl-9 pr-8 py-2 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-[#8B0000] focus:ring-1 focus:ring-[#8B0000] transition-colors"
          />
          {filters.searchQuery && (
            <button
              onClick={() => handleClearField("searchQuery")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-0.5 cursor-pointer"
              title="Clear search text"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Results Counter & Reset Button */}
        <div className="flex items-center gap-2.5 shrink-0 justify-between lg:justify-end">
          <div className="text-xs text-gray-300 flex items-center gap-1.5 bg-[#220c24] px-3 py-1.5 rounded-lg border border-[#3f1535]">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              Showing <strong className="text-white font-mono">{filteredRecordsCount}</strong> of{" "}
              <strong className="text-[#ffd2de] font-mono">{totalRecordsCount}</strong> in view
            </span>
          </div>

          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#3b122f] hover:bg-[#8B0000] text-rose-200 hover:text-white border border-[#5a1c43] transition-colors cursor-pointer shadow-sm"
              title="Clear all active search and filter constraints"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Simultaneous Cross-Category Search Match Breakdown Bar */}
      <div className="bg-[#1f0920] border border-[#3b1430] rounded-lg p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-gray-300">
          <SlidersHorizontal className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="font-semibold text-rose-200">Global Match Breakdown:</span>
          <span className="text-gray-400">
            {totalAssetsMatchCount} total matches across all 3 IP categories
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {onTabChange && (
            <button
              onClick={() => onTabChange("all")}
              className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                activeEntityTab === "all"
                  ? "bg-[#8B0000] text-white border-white/40 shadow-sm"
                  : "bg-[#2d1029] text-gray-300 border-[#4a1939] hover:bg-[#3d1637] hover:text-white"
              }`}
            >
              <span>Unified All</span>
              <span className="bg-black/40 px-1.5 py-0.2 rounded font-mono text-[10px]">
                {totalAssetsMatchCount}
              </span>
            </button>
          )}

          {onTabChange && (
            <button
              onClick={() => onTabChange("patents")}
              className={`px-2 py-1 rounded text-[11px] font-semibold border transition-all cursor-pointer flex items-center gap-1 ${
                activeEntityTab === "patents"
                  ? "bg-[#8B0000] text-white border-white/40"
                  : "bg-[#2d1029] text-rose-300 border-[#4a1939] hover:bg-[#3d1637]"
              }`}
            >
              <span>Patents:</span>
              <strong className="font-mono text-white">{patentMatchCount}</strong>
            </button>
          )}

          {onTabChange && (
            <button
              onClick={() => onTabChange("trademarks")}
              className={`px-2 py-1 rounded text-[11px] font-semibold border transition-all cursor-pointer flex items-center gap-1 ${
                activeEntityTab === "trademarks"
                  ? "bg-[#8B0000] text-white border-white/40"
                  : "bg-[#2d1029] text-purple-300 border-[#4a1939] hover:bg-[#3d1637]"
              }`}
            >
              <span>Trademarks:</span>
              <strong className="font-mono text-white">{trademarkMatchCount}</strong>
            </button>
          )}

          {onTabChange && (
            <button
              onClick={() => onTabChange("copyrights")}
              className={`px-2 py-1 rounded text-[11px] font-semibold border transition-all cursor-pointer flex items-center gap-1 ${
                activeEntityTab === "copyrights"
                  ? "bg-[#8B0000] text-white border-white/40"
                  : "bg-[#2d1029] text-rose-300 border-[#4a1939] hover:bg-[#3d1637]"
              }`}
            >
              <span>Copyrights:</span>
              <strong className="font-mono text-white">{copyrightMatchCount}</strong>
            </button>
          )}
        </div>
      </div>

      {/* Multi-Dimensional Filter Dropdowns */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-1 text-xs">
        {/* 1. Status Filter */}
        <div>
          <label className="text-[10px] uppercase font-bold text-[#c78297] mb-1 flex items-center gap-1">
            <Tag className="w-3 h-3 text-rose-400" /> Status:
          </label>
          <select
            value={filters.status}
            onChange={(e) => handleUpdate("status", e.target.value)}
            className={`w-full bg-[#200d23] border rounded-lg p-1.5 text-xs text-white focus:outline-none focus:border-[#8B0000] ${
              filters.status !== "ALL"
                ? "border-rose-400 font-semibold bg-[#2a0e28]"
                : "border-[#48183a]"
            }`}
          >
            <option value="ALL">All Statuses</option>
            {availableStatuses.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* 2. Owner / Account Filter */}
        <div>
          <label className="text-[10px] uppercase font-bold text-[#c78297] mb-1 flex items-center gap-1">
            <User className="w-3 h-3 text-amber-400" /> Owner / Account:
          </label>
          <select
            value={filters.owner}
            onChange={(e) => handleUpdate("owner", e.target.value)}
            className={`w-full bg-[#200d23] border rounded-lg p-1.5 text-xs text-white focus:outline-none focus:border-[#8B0000] truncate ${
              filters.owner !== "ALL"
                ? "border-amber-400 font-semibold bg-[#2a0e28]"
                : "border-[#48183a]"
            }`}
          >
            <option value="ALL">All Owners / Accounts</option>
            {availableOwners.map((own) => (
              <option key={own} value={own}>
                {own}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Jurisdiction Filter */}
        <div>
          <label className="text-[10px] uppercase font-bold text-[#c78297] mb-1 flex items-center gap-1">
            <Globe className="w-3 h-3 text-cyan-400" /> Jurisdiction:
          </label>
          <select
            value={filters.jurisdiction}
            onChange={(e) => handleUpdate("jurisdiction", e.target.value)}
            className={`w-full bg-[#200d23] border rounded-lg p-1.5 text-xs text-white focus:outline-none focus:border-[#8B0000] ${
              filters.jurisdiction !== "ALL"
                ? "border-cyan-400 font-semibold bg-[#2a0e28]"
                : "border-[#48183a]"
            }`}
          >
            <option value="ALL">All Jurisdictions</option>
            {availableJurisdictions.map((jur) => (
              <option key={jur} value={jur}>
                {jur}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Application Date / Filing Year */}
        <div>
          <label className="text-[10px] uppercase font-bold text-[#c78297] mb-1 flex items-center gap-1">
            <Calendar className="w-3 h-3 text-purple-400" /> Application Year:
          </label>
          <select
            value={filters.filingYear}
            onChange={(e) => handleUpdate("filingYear", e.target.value)}
            className={`w-full bg-[#200d23] border rounded-lg p-1.5 text-xs text-white focus:outline-none focus:border-[#8B0000] ${
              filters.filingYear !== "ALL"
                ? "border-purple-400 font-semibold bg-[#2a0e28]"
                : "border-[#48183a]"
            }`}
          >
            <option value="ALL">All Filing Years</option>
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        {/* 5. Confidentiality Level */}
        <div>
          <label className="text-[10px] uppercase font-bold text-[#c78297] mb-1 flex items-center gap-1">
            <Shield className="w-3 h-3 text-emerald-400" /> Confidentiality:
          </label>
          <select
            value={filters.confidentiality}
            onChange={(e) => handleUpdate("confidentiality", e.target.value)}
            className={`w-full bg-[#200d23] border rounded-lg p-1.5 text-xs text-white focus:outline-none focus:border-[#8B0000] ${
              filters.confidentiality !== "ALL"
                ? "border-emerald-400 font-semibold bg-[#2a0e28]"
                : "border-[#48183a]"
            }`}
          >
            <option value="ALL">All Levels</option>
            <option value="Public">Public</option>
            <option value="Internal">Internal</option>
            <option value="Restricted">Restricted</option>
          </select>
        </div>
      </div>

      {/* Active Filter Chips / Badges */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#310f27] text-[11px]">
          <span className="text-gray-400 font-semibold flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3 text-amber-400" /> Active Filters:
          </span>

          {filters.searchQuery && (
            <span className="bg-[#2e1026] text-rose-200 border border-rose-700/60 px-2 py-0.5 rounded-md flex items-center gap-1 font-mono">
              Query: &quot;{filters.searchQuery}&quot;
              <button onClick={() => handleClearField("searchQuery")} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.status !== "ALL" && (
            <span className="bg-[#2e1026] text-rose-200 border border-rose-700/60 px-2 py-0.5 rounded-md flex items-center gap-1">
              Status: {filters.status}
              <button onClick={() => handleClearField("status")} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.owner !== "ALL" && (
            <span className="bg-[#2e1026] text-amber-200 border border-amber-700/60 px-2 py-0.5 rounded-md flex items-center gap-1">
              Owner: {filters.owner}
              <button onClick={() => handleClearField("owner")} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.jurisdiction !== "ALL" && (
            <span className="bg-[#2e1026] text-cyan-200 border border-cyan-700/60 px-2 py-0.5 rounded-md flex items-center gap-1">
              Jurisdiction: {filters.jurisdiction}
              <button onClick={() => handleClearField("jurisdiction")} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.filingYear !== "ALL" && (
            <span className="bg-[#2e1026] text-purple-200 border border-purple-700/60 px-2 py-0.5 rounded-md flex items-center gap-1">
              Year: {filters.filingYear}
              <button onClick={() => handleClearField("filingYear")} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.confidentiality !== "ALL" && (
            <span className="bg-[#2e1026] text-emerald-200 border border-emerald-700/60 px-2 py-0.5 rounded-md flex items-center gap-1">
              Level: {filters.confidentiality}
              <button onClick={() => handleClearField("confidentiality")} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
