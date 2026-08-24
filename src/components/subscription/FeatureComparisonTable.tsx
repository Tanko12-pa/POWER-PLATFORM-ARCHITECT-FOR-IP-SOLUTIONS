import React, { useState } from "react";
import {
  CheckCircle2,
  X,
  Sparkles,
  Shield,
  Layers,
  Bot,
  Zap,
  BarChart3,
  CreditCard,
  Search,
  Check,
  ArrowRight,
  Info,
  HelpCircle,
} from "lucide-react";
import { SubscriptionPlanType, UserAccount } from "../../types";

export interface FeatureItem {
  id: string;
  category: "platform" | "agents" | "flows" | "bi" | "security";
  categoryName: string;
  name: string;
  description: string;
  free: string | boolean;
  monthly: string | boolean;
  yearly: string | boolean;
  highlight?: boolean;
}

interface FeatureComparisonTableProps {
  currentUser: UserAccount;
  onSelectPlan: (plan: "monthly" | "yearly") => void;
  selectedBillingCycle: "monthly" | "yearly";
}

export const FeatureComparisonTable: React.FC<FeatureComparisonTableProps> = ({
  currentUser,
  onSelectPlan,
  selectedBillingCycle,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const features: FeatureItem[] = [
    // 1. Platform Architecture & Dataverse
    {
      id: "feat_entities",
      category: "platform",
      categoryName: "Platform Architecture & Dataverse",
      name: "100M+ Scale Dataverse Schema Modeling",
      description: "Entity-relationship diagrams, schema modeling, and primary key optimization.",
      free: "Up to 25 Entities",
      monthly: "Unlimited Entities",
      yearly: "Unlimited + Partitioning",
      highlight: true,
    },
    {
      id: "feat_ip_models",
      category: "platform",
      categoryName: "Platform Architecture & Dataverse",
      name: "Specialized IP Ontologies (Patents, Trademarks, Prior Art)",
      description: "Pre-built Microsoft Power Platform entity tables with 45+ legal and patent claims attributes.",
      free: "Standard 15 Fields",
      monthly: "Full 45+ Fields Suite",
      yearly: "Full Suite + Custom Ontologies",
    },
    {
      id: "feat_csharp_plugins",
      category: "platform",
      categoryName: "Platform Architecture & Dataverse",
      name: "Automated C# Plugin & Pre/Post Operation Generator",
      description: "Synthesizes strongly-typed C# assembly plugins for Dataverse synchronous and asynchronous pipelines.",
      free: "Preview Only",
      monthly: true,
      yearly: true,
    },
    {
      id: "feat_schema_export",
      category: "platform",
      categoryName: "Platform Architecture & Dataverse",
      name: "Multi-Format Schema Export (JSON, SQL DDL, XML)",
      description: "Direct code generation for Visual Studio, Power Platform CLI (pac), and Azure SQL synchronization.",
      free: "JSON only",
      monthly: true,
      yearly: true,
    },

    // 2. Multi-Agent Deliberation Network
    {
      id: "feat_agent_roster",
      category: "agents",
      categoryName: "Multi-Agent Deliberation Network",
      name: "Specialist Agents in Consensus Network",
      description: "Architect, Compliance & IP Legal, Automation, BI & Telemetry, IAM & Security, and Consensus Judge.",
      free: "3 Core Agents",
      monthly: "All 6 Specialist Agents",
      yearly: "All 6 Agents + Priority Execution",
      highlight: true,
    },
    {
      id: "feat_delib_rounds",
      category: "agents",
      categoryName: "Multi-Agent Deliberation Network",
      name: "Multi-Round Critique & Self-Correction Loops",
      description: "Agents challenge peer recommendations, verify patent claims validity, and calculate trade-off matrices.",
      free: "1 Round",
      monthly: "Up to 3 Rounds",
      yearly: "Unlimited Deep Critique",
    },
    {
      id: "feat_token_context",
      category: "agents",
      categoryName: "Multi-Agent Deliberation Network",
      name: "Context Window & Synthesis Depth",
      description: "Maximum prompt and reasoning token capacity for processing massive enterprise patent documents.",
      free: "32,000 Tokens",
      monthly: "128,000 Tokens",
      yearly: "1,000,000+ Tokens",
    },

    // 3. Workflow Synthesis & AI Builder
    {
      id: "feat_flow_gen",
      category: "flows",
      categoryName: "Workflow Synthesis & AI Builder",
      name: "Power Automate Instant Cloud Flow Generator",
      description: "Generates production-ready JSON flow definitions with concurrency controls and error handling scopes.",
      free: "3 Flows / Day",
      monthly: "Unlimited Flows",
      yearly: "Unlimited + Sub-Flows",
    },
    {
      id: "feat_zip_solution",
      category: "flows",
      categoryName: "Workflow Synthesis & AI Builder",
      name: "Exportable Solution ZIP Packaging (.zip)",
      description: "Bundles custom entities, sitemaps, and flows into official Power Platform unmanaged/managed solution packages.",
      free: false,
      monthly: true,
      yearly: true,
      highlight: true,
    },
    {
      id: "feat_ai_builder",
      category: "flows",
      categoryName: "Workflow Synthesis & AI Builder",
      name: "AI Builder Document Intelligence & Patent OCR",
      description: "Extracts prior art claims, patent specifications, and USPTO/WIPO application metadata automatically.",
      free: "10 Docs / Trial",
      monthly: "500 Docs / Month",
      yearly: "Unlimited Enterprise OCR",
    },
    {
      id: "feat_copilot_studio",
      category: "flows",
      categoryName: "Workflow Synthesis & AI Builder",
      name: "Copilot Studio Generative Answers & Adaptive Cards",
      description: "Pre-configured conversational topics and JSON Adaptive Cards for Microsoft Teams and Web chat integration.",
      free: false,
      monthly: "Standard Topics",
      yearly: "Full Generative Orchestration",
    },

    // 4. Power BI Analytics & Intelligence
    {
      id: "feat_bi_semantic",
      category: "bi",
      categoryName: "Power BI Analytics & Intelligence",
      name: "Power BI Semantic Models & DAX Measures",
      description: "Generates DAX formulas for patent grant velocity, litigation risk indexes, and portfolio ROI metrics.",
      free: "Basic DAX",
      monthly: "Full DAX Library (30+ Measures)",
      yearly: "Full Library + Custom Metrics",
    },
    {
      id: "feat_bi_rls",
      category: "bi",
      categoryName: "Power BI Analytics & Intelligence",
      name: "Row-Level Security (RLS) & Multi-Tenant Rules",
      description: "Generates DAX filtering tables to restrict patent data visibility by legal entity, practice group, or client.",
      free: false,
      monthly: "Standard RLS",
      yearly: "Dynamic Multi-Role RLS",
    },
    {
      id: "feat_diagrams_4k",
      category: "bi",
      categoryName: "Power BI Analytics & Intelligence",
      name: "4K Architectural Diagrams & SVG Flowcharts",
      description: "High-resolution downloadable system architecture topology visualizers for client presentations and USPTO filings.",
      free: "Standard 1080p",
      monthly: "4K Vector SVG/PNG",
      yearly: "4K Vector + Visio XML",
    },

    // 5. PayPal Enterprise Billing & Security
    {
      id: "feat_paypal_billing",
      category: "security",
      categoryName: "PayPal Enterprise Billing & Security",
      name: "PayPal Subscription Gateway & Auto-Renew Controls",
      description: "256-bit SSL encrypted vaulting, recurring billing synchronization, and user-controlled renewal toggles.",
      free: "No Credit Card Needed",
      monthly: "Monthly ($19.99/mo)",
      yearly: "Yearly ($199.99/yr - Save 17%)",
      highlight: true,
    },
    {
      id: "feat_invoices_pdf",
      category: "security",
      categoryName: "PayPal Enterprise Billing & Security",
      name: "Official PDF Tax Invoices & Receipt Generation",
      description: "Generate and download branded, compliant PDF summaries of every billing transaction with tax breakdowns.",
      free: "Trial Certificate PDF",
      monthly: "Official PDF Invoices",
      yearly: "Official Invoices + Tax Ledger",
    },
    {
      id: "feat_email_alerts",
      category: "security",
      categoryName: "PayPal Enterprise Billing & Security",
      name: "Configurable Email Billing & Renewal Notifications",
      description: "Automated alerts for trial expiration, renewal warnings (1/3/7 days), and payment confirmation receipts.",
      free: "Trial End Reminder",
      monthly: "Full Email Alerts Suite",
      yearly: "Full Suite + Accounting Inboxes",
    },
    {
      id: "feat_support_sla",
      category: "security",
      categoryName: "PayPal Enterprise Billing & Security",
      name: "Support SLA & Legal Solution Architecture Advisory",
      description: "Direct access to Microsoft Certified Power Platform Solution Architects and IP legal engineering support.",
      free: "Community & Docs",
      monthly: "24h Standard Email",
      yearly: "1h Priority 24/7 Dedicated SLA",
      highlight: true,
    },
  ];

  const categories = [
    { id: "all", label: "All Features (18)", count: features.length },
    { id: "platform", label: "Platform & Dataverse", count: features.filter((f) => f.category === "platform").length },
    { id: "agents", label: "Multi-Agent AI", count: features.filter((f) => f.category === "agents").length },
    { id: "flows", label: "Flows & AI Builder", count: features.filter((f) => f.category === "flows").length },
    { id: "bi", label: "Power BI & Analytics", count: features.filter((f) => f.category === "bi").length },
    { id: "security", label: "Security & Billing", count: features.filter((f) => f.category === "security").length },
  ];

  const filteredFeatures = features.filter((item) => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === "" ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.categoryName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const renderValue = (val: string | boolean, planType: "free" | "monthly" | "yearly") => {
    if (typeof val === "boolean") {
      return val ? (
        <div className="flex items-center justify-center gap-1 text-emerald-400 font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span className="text-[11px]">Included</span>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-1 text-gray-500 font-medium">
          <X className="w-4 h-4 text-gray-600" />
          <span className="text-[11px]">—</span>
        </div>
      );
    }

    const isFreeSpecial = planType === "free" && val.includes("No Credit Card");
    const isYearlyBest = planType === "yearly" && (val.includes("Unlimited") || val.includes("Save 17%"));

    return (
      <span
        className={`text-xs font-semibold ${
          isYearlyBest
            ? "text-amber-300 font-bold"
            : isFreeSpecial
            ? "text-emerald-300"
            : planType === "monthly"
            ? "text-white"
            : "text-gray-300"
        }`}
      >
        {val}
      </span>
    );
  };

  const isCurrentPlan = (plan: SubscriptionPlanType) => {
    return currentUser.subscriptionPlan === plan;
  };

  return (
    <div className="rounded-2xl bg-[#160d10] border border-[#722F37]/50 overflow-hidden shadow-2xl space-y-6 p-6 md:p-8">
      {/* Header & Description */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#722F37]/40 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-red-500/20 text-red-300 border border-red-500/30">
              <Layers className="w-5 h-5 text-amber-300" />
            </span>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <span>Subscription Tier Feature Comparison</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Detailed Matrix
              </span>
            </h3>
          </div>
          <p className="text-xs text-gray-300 max-w-2xl leading-relaxed">
            Compare features across the 7-Day Free Trial, Monthly Pro, and Yearly Enterprise tiers. All tiers
            operate on enterprise-grade Microsoft Power Platform architecture specifications.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search features (e.g. OCR, DAX)..."
              className="w-full bg-black/50 border border-white/15 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-2 text-gray-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer border ${
              selectedCategory === cat.id
                ? "bg-[#8B0000] text-white border-red-500/60 shadow-md"
                : "bg-black/40 text-gray-400 hover:text-white hover:bg-white/5 border-white/10"
            }`}
          >
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto rounded-xl border border-[#722F37]/40 bg-black/30">
        <table className="w-full text-left text-xs border-collapse">
          {/* Table Column Headers */}
          <thead>
            <tr className="border-b border-[#722F37]/50 bg-[#1f1014]">
              {/* Feature Description Column */}
              <th className="py-4 px-5 text-gray-300 font-bold uppercase tracking-wider text-[11px] w-[38%] min-w-[280px]">
                Architectural Capabilities & Features
              </th>

              {/* Free 7-Day Trial Column */}
              <th
                className={`py-4 px-4 text-center w-[20%] min-w-[170px] border-l border-[#722F37]/30 ${
                  isCurrentPlan("trial") ? "bg-amber-500/10" : ""
                }`}
              >
                <div className="space-y-1">
                  {isCurrentPlan("trial") && (
                    <span className="inline-block text-[9px] uppercase font-black tracking-widest px-2 py-0.5 rounded-full bg-amber-500/30 text-amber-300 border border-amber-500/50 mb-1">
                      Current Tier
                    </span>
                  )}
                  <div className="font-bold text-white text-sm">7-Day Free Trial</div>
                  <div className="text-base font-extrabold text-green-400">$0.00</div>
                  <div className="text-[10px] text-gray-400">Full 7 Days Access</div>
                </div>
              </th>

              {/* Monthly Pro Column */}
              <th
                className={`py-4 px-4 text-center w-[21%] min-w-[180px] border-l border-[#722F37]/30 ${
                  isCurrentPlan("monthly") ? "bg-red-500/15" : selectedBillingCycle === "monthly" ? "bg-white/5" : ""
                }`}
              >
                <div className="space-y-1">
                  {isCurrentPlan("monthly") ? (
                    <span className="inline-block text-[9px] uppercase font-black tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300 border border-emerald-500/50 mb-1">
                      Active Plan
                    </span>
                  ) : (
                    <span className="inline-block text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-gray-300 mb-1">
                      Flexible
                    </span>
                  )}
                  <div className="font-bold text-white text-sm">Monthly Pro</div>
                  <div className="text-base font-extrabold text-white">$19.99</div>
                  <div className="text-[10px] text-gray-400">per month (Auto-Renewable)</div>
                </div>
              </th>

              {/* Yearly Enterprise Column (Highlighted) */}
              <th
                className={`py-4 px-4 text-center w-[21%] min-w-[190px] border-l border-[#722F37]/50 bg-gradient-to-b from-[#3a141a] to-[#250d11] relative ${
                  isCurrentPlan("yearly") ? "ring-2 ring-amber-400" : ""
                }`}
              >
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1 text-[9px] uppercase font-extrabold tracking-widest px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow mb-1">
                    <Sparkles className="w-2.5 h-2.5 text-black" />
                    <span>Best Value • Save 17%</span>
                  </div>
                  <div className="font-bold text-amber-300 text-sm">Yearly Enterprise</div>
                  <div className="text-base font-extrabold text-amber-300">$199.99</div>
                  <div className="text-[10px] text-gray-300 font-medium">per year ($16.66/mo)</div>
                </div>
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-[#722F37]/20 text-gray-300">
            {filteredFeatures.map((item, idx) => {
              const isFirstOfCategory =
                selectedCategory === "all" &&
                (idx === 0 || filteredFeatures[idx - 1].category !== item.category);

              return (
                <React.Fragment key={item.id}>
                  {/* Category Sub-Header Separator */}
                  {isFirstOfCategory && (
                    <tr className="bg-[#241217] border-y border-[#722F37]/40">
                      <td colSpan={4} className="py-2.5 px-5">
                        <div className="flex items-center gap-2 text-amber-300 font-bold uppercase tracking-wider text-[10px]">
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                          <span>{item.categoryName}</span>
                        </div>
                      </td>
                    </tr>
                  )}

                  <tr
                    className={`transition-colors hover:bg-white/5 ${
                      item.highlight ? "bg-red-950/20" : ""
                    }`}
                  >
                    {/* Feature Name & Description */}
                    <td className="py-3.5 px-5 align-top">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-white text-xs">{item.name}</span>
                          {item.highlight && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              Core
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-400 leading-snug">{item.description}</p>
                      </div>
                    </td>

                    {/* Free 7-Day Trial Column */}
                    <td className="py-3.5 px-4 text-center align-middle border-l border-[#722F37]/20">
                      {renderValue(item.free, "free")}
                    </td>

                    {/* Monthly Pro Column */}
                    <td className="py-3.5 px-4 text-center align-middle border-l border-[#722F37]/20">
                      {renderValue(item.monthly, "monthly")}
                    </td>

                    {/* Yearly Enterprise Column */}
                    <td className="py-3.5 px-4 text-center align-middle border-l border-[#722F37]/40 bg-[#2b1116]/40 font-semibold">
                      {renderValue(item.yearly, "yearly")}
                    </td>
                  </tr>
                </React.Fragment>
              );
            })}

            {filteredFeatures.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-400">
                  <Info className="w-6 h-6 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">No features match your search query "{searchQuery}".</p>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("all");
                    }}
                    className="mt-2 text-[11px] text-amber-300 hover:underline font-semibold"
                  >
                    Reset filters
                  </button>
                </td>
              </tr>
            )}
          </tbody>

          {/* Action Row / Plan Selection Footer */}
          <tfoot>
            <tr className="border-t-2 border-[#722F37]/60 bg-[#1d0e12]">
              <td className="py-4 px-5 align-middle">
                <div className="font-bold text-white text-xs">Ready to elevate your IP architecture?</div>
                <div className="text-[10px] text-gray-400">Instant PayPal setup with 256-bit SSL encryption</div>
              </td>

              {/* Free Trial Button Column */}
              <td className="py-4 px-4 text-center border-l border-[#722F37]/30">
                <div className="text-center">
                  <span className="text-[10px] font-bold text-emerald-400">
                    {isCurrentPlan("trial") ? "Active 7-Day Trial" : "Included by Default"}
                  </span>
                </div>
              </td>

              {/* Monthly Action Button Column */}
              <td className="py-4 px-4 text-center border-l border-[#722F37]/30">
                <button
                  onClick={() => onSelectPlan("monthly")}
                  className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    isCurrentPlan("monthly")
                      ? "bg-emerald-600/30 text-emerald-300 border border-emerald-500/40"
                      : "bg-[#8B0000] hover:bg-[#a8131d] text-white shadow"
                  }`}
                >
                  <span>{isCurrentPlan("monthly") ? "Current Plan" : "Choose Monthly"}</span>
                  {!isCurrentPlan("monthly") && <ArrowRight className="w-3 h-3" />}
                </button>
              </td>

              {/* Yearly Action Button Column */}
              <td className="py-4 px-4 text-center border-l border-[#722F37]/50 bg-[#2d1217]">
                <button
                  onClick={() => onSelectPlan("yearly")}
                  className={`w-full py-2 px-3 rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-1 cursor-pointer shadow-lg ${
                    isCurrentPlan("yearly")
                      ? "bg-amber-500/30 text-amber-300 border border-amber-500/50"
                      : "bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black"
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-black" />
                  <span>{isCurrentPlan("yearly") ? "Active Enterprise" : "Upgrade Yearly"}</span>
                </button>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
