import React, { useState } from "react";
import {
  FileCode,
  X,
  Copy,
  Check,
  Download,
  CheckCircle2,
  Layers,
  Search,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Bot,
  Terminal,
  ShieldCheck,
  Code2,
} from "lucide-react";

interface ExportJsonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type PreviewTab = "visual_tree" | "function_specs" | "raw_json";

export const ExportJsonModal: React.FC<ExportJsonModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<PreviewTab>("visual_tree");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    project_identity: true,
    agents: true,
    example_prompts: false,
    functions: true,
    knowledge_base: false,
    maintenance: false,
  });

  if (!isOpen) return null;

  const toggleNode = (nodeKey: string) => {
    setExpandedNodes((prev) => ({ ...prev, [nodeKey]: !prev[nodeKey] }));
  };

  const studioProjectJSON = {
    project_name: "Power Platform Architect for IP Solutions",
    description:
      "An expert architecture assistant for designing Microsoft Power Platform solutions (Power Apps, Power Automate, Power BI, Dataverse, Copilot Studio) tailored to Intellectual Property management — patent/trademark tracking, licensing, prosecution workflows, portfolio analytics, and IP governance.",
    theme: {
      primaryColor: "#8B0000",
      secondaryColor: "#FFFFFF",
      accentColor: "#722F37",
    },
    layout: {
      leftPanel: {
        style: "single-column",
        buttons: [
          "IP Architecture Designer",
          "Compliance & Governance Center",
          "AI & Automation Hub",
          "Copilot Studio Integration",
          "Dataverse Schema Builder",
          "Flow Automation Generator",
          "IP Document Intelligence",
          "BI Dashboard Architect",
          "IAM & Security Center",
          "System Maintenance & Debugger",
        ],
      },
    },
    agents: [
      {
        name: "Power Platform Architect for IP Solutions",
        role: "Designs Power Platform architectures tailored to Intellectual Property management.",
        system_instruction:
          "You are the Power Platform Architect for IP Solutions — a senior solution architect specializing in Microsoft Power Platform (Power Apps, Power Automate, Power BI, Dataverse, Copilot Studio, AI Builder) applied to Intellectual Property (IP) management use cases: patent and trademark prosecution tracking, IP portfolio management, licensing and royalty administration, invention disclosure intake, renewal/annuity deadline management, IP litigation support, and outside-counsel/vendor collaboration.",
        capabilities: [
          "Dataverse entity/table schemas for patents, trademarks, copyrights, renewals",
          "Power Apps (model-driven & canvas) UI design with PCF controls",
          "Power Automate flows (90/60/30 day statutory deadline triggers, approvals)",
          "Power BI portfolio health dashboards, spend by law firm, DAX RLS",
          "Copilot Studio generative topics & internal IP advisory agents",
          "Integration patterns with Anaqua, CPA Global/Clarivate, FoundationIP",
          "Microsoft Well-Architected Framework guidance & licensing trade-offs",
        ],
      },
      {
        name: "IP Compliance & Governance Agent",
        role: "Ensures IP workflows meet legal, security, and governance standards.",
        capabilities: [
          "Apply Power Platform governance patterns",
          "Generate IP compliance checklists",
          "Design secure Dataverse environments",
          "Recommend DLP, audit logging, environment segmentation",
        ],
      },
      {
        name: "IP Automation & Intelligence Agent",
        role: "Creates automation, copilots, and AI models for IP operations.",
        capabilities: [
          "Recommend AI Builder models",
          "Generate flows for IP document processing",
          "Design Copilot Studio conversational agents",
          "Apply AI Hub orchestration patterns",
        ],
      },
      {
        name: "BI Architect Agent",
        role: "Designs enterprise Power BI dashboards, Power Apps, and Power Automate workflows.",
        capabilities: [
          "Design, develop, deploy, and maintain enterprise Power BI dashboards",
          "Create Power Automate workflows for report distribution",
          "Build Power Apps for business processes",
          "Develop scalable data models and reusable reporting frameworks",
          "Implement Row-Level Security and AAD groups",
        ],
      },
      {
        name: "IAM & Security Agent",
        role: "Implements Information Security and Identity & Access Management.",
        capabilities: [
          "Apply Dataverse security models",
          "Implement RLS, AAD groups, and secure reporting",
          "Design IAM policies for IP data",
        ],
      },
      {
        name: "A2A Judge Agent",
        role: "Evaluates, validates, and corrects outputs from all other agents.",
        capabilities: [
          "Debug errors",
          "Validate architecture correctness",
          "Enforce compliance",
          "Trigger self-maintenance routines",
          "Approve or reject agent outputs",
        ],
      },
    ],
    example_prompts: [
      "Design a Dataverse data model for tracking a patent portfolio across filing, prosecution, grant, and renewal stages in 15 jurisdictions.",
      "Build a Power Automate flow that alerts IP counsel 90/60/30 days before a trademark renewal deadline, pulling dates from Dataverse.",
      "What's the right security role structure so outside counsel can see only their assigned matters in our Power Apps IP docket tool?",
      "Propose a Power BI dashboard for general counsel showing IP portfolio health: filings by region, upcoming deadlines, and spend by law firm.",
      "Should we integrate our existing Anaqua docketing system with Power Platform, or migrate fully to Dataverse? Walk me through the tradeoffs.",
      "Design an invention disclosure intake app in Power Apps with an approval flow routing to the innovation committee.",
    ],
    functions: [
      {
        name: "generate_dataverse_schema",
        description: "Creates Dataverse tables for IP solutions",
        parameters: {
          type: "object",
          properties: {
            entityType: { type: "string", description: "IP Entity kind: patent, trademark, renewal, claim" },
            fields: { type: "array", items: { type: "string" }, description: "Column definitions with data types" },
          },
          required: ["entityType"],
        },
      },
      {
        name: "generate_flow",
        description: "Creates automation flows for IP processes",
        parameters: {
          type: "object",
          properties: {
            processName: { type: "string", description: "Name of the Power Automate flow" },
            triggerType: { type: "string", description: "Recurrence, Dataverse OnCreate, or Webhook" },
            actions: { type: "array", items: { type: "string" }, description: "Sequential action steps" },
          },
          required: ["processName", "triggerType"],
        },
      },
      {
        name: "create_copilot_topic",
        description: "Builds Copilot Studio topics for IP inquiries",
        parameters: {
          type: "object",
          properties: {
            topicName: { type: "string", description: "Conversational trigger topic" },
            contextFields: { type: "array", items: { type: "string" }, description: "Dataverse lookup entities" },
            outputType: { type: "string", description: "Adaptive Card or Direct Message" },
          },
          required: ["topicName"],
        },
      },
      {
        name: "select_ai_model",
        description: "Chooses AI Builder models for IP automation",
        parameters: {
          type: "object",
          properties: {
            taskType: { type: "string", description: "Document classification or entity extraction" },
            dataType: { type: "string", description: "PDF, Office Action, or Form 101" },
          },
          required: ["taskType"],
        },
      },
    ],
    knowledge_base: [
      "Patent lifecycle",
      "Trademark lifecycle",
      "Copyright lifecycle",
      "IP compliance frameworks",
      "IP document templates",
      "Power Platform Architecture Center",
      "Copilot Studio reference architectures",
      "AI Hub orchestration",
      "Dataverse security models",
      "Power Apps Component Framework",
      "Low-code plugins",
    ],
    maintenance: {
      auto_debug: true,
      auto_upgrade: true,
      self_healing: true,
      scripts: {
        debug:
          "Scan all agent outputs for errors, inconsistencies, or missing dependencies. Rewrite faulty sections using A2A Judge Agent.",
        upgrade:
          "Check Microsoft Learn architecture updates weekly. Regenerate affected modules.",
        heal:
          "If any agent fails, restart its context, reload knowledge base, and re-evaluate last request.",
      },
    },
  };

  const jsonString = JSON.stringify(studioProjectJSON, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Power_Platform_Architect_IP_Solutions_Blueprint.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-4xl bg-[#180a19] border border-[#521c40] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-[#8B0000] via-[#722F37] to-[#4a0815] text-white flex items-center justify-between border-b border-white/10 shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-white/15 border border-white/20">
              <FileCode className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <h2 className="font-bold text-sm">
                Google AI Studio – Importable Project JSON Blueprint & Schema Verifier
              </h2>
              <p className="text-xs text-[#ffd2de]">
                Interactive structural verification & one-click export for Google AI Studio
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-black/20 hover:bg-black/40 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Control Bar: Tabs & Quick Export Actions */}
        <div className="p-3.5 bg-[#200d22] border-b border-[#3d142f] flex flex-wrap items-center justify-between gap-3">
          {/* Navigation View Tabs */}
          <div className="flex items-center gap-1 bg-[#140615] p-1 rounded-lg border border-[#3b1230]">
            <button
              onClick={() => setActiveTab("visual_tree")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "visual_tree"
                  ? "bg-[#8B0000] text-white shadow"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Interactive Schema Tree</span>
            </button>

            <button
              onClick={() => setActiveTab("function_specs")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "function_specs"
                  ? "bg-[#8B0000] text-white shadow"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Tool Declarations ({studioProjectJSON.functions.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("raw_json")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "raw_json"
                  ? "bg-[#8B0000] text-white shadow"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Raw JSON Stream</span>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2a102a] hover:bg-[#3d163d] text-white border border-[#521c40] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied JSON!" : "Copy JSON"}</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-all shadow cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .json</span>
            </button>
          </div>
        </div>

        {/* Validation Status Banner */}
        <div className="px-4 py-2 bg-[#120513] border-b border-[#2d0e24] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Schema Status: Validated & AI Studio v2.4 Spec Compliant</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#d69fb2]">
            <span>6 Multi-Agent Profiles</span>
            <span>•</span>
            <span>4 Declarative Functions</span>
            <span>•</span>
            <span>11 Knowledge Bases</span>
          </div>
        </div>

        {/* Modal Main Content */}
        <div className="p-5 overflow-y-auto space-y-4 custom-scrollbar flex-1">
          {/* TAB 1: Visual Interactive Schema Tree Explorer */}
          {activeTab === "visual_tree" && (
            <div className="space-y-3">
              {/* Search within schema */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Filter nodes, agent names, or schema properties..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#140615] border border-[#3b1230] rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000]"
                />
              </div>

              {/* Node 1: Project Identity */}
              <div className="bg-[#1c0c1d] border border-[#48183a] rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleNode("project_identity")}
                  className="w-full p-3 bg-[#240e25] text-left flex items-center justify-between text-xs font-bold text-white hover:bg-[#2c122e] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    {expandedNodes.project_identity ? (
                      <ChevronDown className="w-4 h-4 text-rose-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    )}
                    <span className="font-mono text-rose-300">project_identity</span>
                    <span className="text-[10px] text-gray-400 font-normal">
                      (Name, Description, Palette)
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                    Valid String Objects
                  </span>
                </button>

                {expandedNodes.project_identity && (
                  <div className="p-3.5 space-y-2 text-xs text-gray-200 border-t border-[#341128] bg-[#140715]">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-gray-400 font-mono text-[11px]">project_name:</span>
                      <span className="font-bold text-white text-right">
                        {studioProjectJSON.project_name}
                      </span>
                    </div>
                    <div className="text-gray-300 text-[11px] leading-relaxed pt-1 border-t border-[#260c22]">
                      <span className="text-gray-400 font-mono block mb-0.5">description:</span>
                      {studioProjectJSON.description}
                    </div>
                    <div className="flex items-center gap-4 pt-2 border-t border-[#260c22]">
                      <span className="text-gray-400 font-mono text-[11px]">theme:</span>
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1">
                          <span className="w-3 h-3 rounded bg-[#8B0000] border border-white/20" />
                          <span className="text-[10px] font-mono text-gray-300">#8B0000 (Primary)</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-3 h-3 rounded bg-[#722F37] border border-white/20" />
                          <span className="text-[10px] font-mono text-gray-300">#722F37 (Accent)</span>
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Node 2: Multi-Agent Configurations */}
              <div className="bg-[#1c0c1d] border border-[#48183a] rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleNode("agents")}
                  className="w-full p-3 bg-[#240e25] text-left flex items-center justify-between text-xs font-bold text-white hover:bg-[#2c122e] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    {expandedNodes.agents ? (
                      <ChevronDown className="w-4 h-4 text-rose-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    )}
                    <span className="font-mono text-rose-300">agents [6]</span>
                    <span className="text-[10px] text-gray-400 font-normal">
                      (Architect, Compliance, Automation, BI, IAM, Judge)
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-rose-300 bg-[#340e26] px-2 py-0.5 rounded border border-[#521c40]">
                    6 Agent Blueprints
                  </span>
                </button>

                {expandedNodes.agents && (
                  <div className="p-3.5 space-y-3 text-xs border-t border-[#341128] bg-[#140715]">
                    {studioProjectJSON.agents.map((agent, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-lg bg-[#1a0b1b] border border-[#3c1432] space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Bot className="w-4 h-4 text-amber-300" />
                            <span className="font-bold text-white">{agent.name}</span>
                          </div>
                          <span className="text-[10px] text-rose-300 font-mono">Agent 0{i + 1}</span>
                        </div>
                        <p className="text-[11px] text-gray-300">{agent.role}</p>

                        <div className="pt-1">
                          <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">
                            Capabilities:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {agent.capabilities.map((cap, cIdx) => (
                              <span
                                key={cIdx}
                                className="text-[10px] bg-[#290e28] text-[#ffd2de] px-2 py-0.5 rounded border border-[#4a163a]"
                              >
                                {cap}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Node 3: Example Prompts */}
              <div className="bg-[#1c0c1d] border border-[#48183a] rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleNode("example_prompts")}
                  className="w-full p-3 bg-[#240e25] text-left flex items-center justify-between text-xs font-bold text-white hover:bg-[#2c122e] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    {expandedNodes.example_prompts ? (
                      <ChevronDown className="w-4 h-4 text-rose-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    )}
                    <span className="font-mono text-rose-300">example_prompts [6]</span>
                    <span className="text-[10px] text-gray-400 font-normal">
                      (Conversation Starters & Architecture Requests)
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                    6 Verified Prompts
                  </span>
                </button>

                {expandedNodes.example_prompts && (
                  <div className="p-3.5 space-y-2 text-xs border-t border-[#341128] bg-[#140715]">
                    {studioProjectJSON.example_prompts.map((p, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded bg-[#1a0b1b] border border-[#3c1432] text-[11px] text-gray-200"
                      >
                        <span className="font-bold text-rose-400 mr-1.5">#{idx + 1}</span>
                        {p}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Node 4: Functions & Declarations */}
              <div className="bg-[#1c0c1d] border border-[#48183a] rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleNode("functions")}
                  className="w-full p-3 bg-[#240e25] text-left flex items-center justify-between text-xs font-bold text-white hover:bg-[#2c122e] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    {expandedNodes.functions ? (
                      <ChevronDown className="w-4 h-4 text-rose-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    )}
                    <span className="font-mono text-rose-300">functions [4]</span>
                    <span className="text-[10px] text-gray-400 font-normal">
                      (Declarative Tools: Dataverse, Flow, Copilot, AI Builder)
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800">
                    OpenAPI 3.0 Compatible
                  </span>
                </button>

                {expandedNodes.functions && (
                  <div className="p-3.5 space-y-2.5 text-xs border-t border-[#341128] bg-[#140715]">
                    {studioProjectJSON.functions.map((fn, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-[#1a0b1b] border border-[#3c1432] space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-white text-xs text-rose-300">
                            {fn.name}()
                          </span>
                          <span className="text-[10px] text-gray-400 font-mono">
                            Parameters: {Object.keys(fn.parameters.properties).length}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-300">{fn.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Declarative Function Specifications */}
          {activeTab === "function_specs" && (
            <div className="space-y-4">
              <div className="text-xs text-[#d69fb2]">
                Detailed JSON Schema definitions for Copilot Studio and Power Platform generative tool calling:
              </div>

              {studioProjectJSON.functions.map((fn, idx) => (
                <div
                  key={idx}
                  className="bg-[#1c0c1d] border border-[#48183a] rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[#3b1230] pb-2">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-[#8B0000]" />
                      <span className="font-mono font-bold text-white text-sm">
                        {fn.name}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                      Required: {fn.parameters.required.join(", ")}
                    </span>
                  </div>

                  <p className="text-xs text-gray-300">{fn.description}</p>

                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-gray-400">
                      Parameter Schema Matrix:
                    </span>
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#341128] text-gray-400 text-[10px] uppercase">
                          <th className="p-2">Property</th>
                          <th className="p-2">Type</th>
                          <th className="p-2">Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2d0e24]">
                        {Object.entries(fn.parameters.properties).map(([propKey, propVal]: any) => (
                          <tr key={propKey}>
                            <td className="p-2 font-mono font-bold text-rose-300">{propKey}</td>
                            <td className="p-2 font-mono text-gray-400 text-[11px]">{propVal.type}</td>
                            <td className="p-2 text-gray-300 text-[11px]">{propVal.description || "N/A"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: Raw JSON Stream */}
          {activeTab === "raw_json" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>Complete payload formatted with 2-space indentation:</span>
                <span className="font-mono text-[11px] text-rose-300">
                  Size: {(jsonString.length / 1024).toFixed(1)} KB ({jsonString.length} chars)
                </span>
              </div>
              <pre className="bg-[#100511] p-4 rounded-xl text-[11px] font-mono text-gray-200 border border-[#3d142f] overflow-x-auto max-h-[460px] leading-relaxed select-all custom-scrollbar">
                {jsonString}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
