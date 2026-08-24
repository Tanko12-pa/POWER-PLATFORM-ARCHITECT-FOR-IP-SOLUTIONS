import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import {
  Boxes,
  Database,
  Zap,
  Bot,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Filter,
  Info,
  ArrowRight,
  Layers,
  Search,
  Activity,
  CheckCircle2,
} from "lucide-react";

export interface DependencyNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  category: "agent" | "table" | "flow";
  description: string;
  techDetails: string;
  endpointOrSchema: string;
  color: string;
  icon: string;
  tier: number; // 1: Agents, 2: Flows, 3: Tables
}

export interface DependencyLink extends d3.SimulationLinkDatum<DependencyNode> {
  source: string | DependencyNode;
  target: string | DependencyNode;
  relationship: string;
  protocol: string;
}

const initialNodes: DependencyNode[] = [
  // 1. Copilot Agents
  {
    id: "agent_orchestrator",
    name: "Module 1: IP Solutions Architect",
    category: "agent",
    description: "Lead Orchestrator agent coordinating portfolio analysis, strategy recommendation, and sub-agent dispatch.",
    techDetails: "Copilot Studio Autonomous Agent with Generative AI orchestration & System Prompt enforcement.",
    endpointOrSchema: "api.contoso.ip/agents/v1/orchestrator",
    color: "#e11d48", // Rose/Burgundy
    icon: "Bot",
    tier: 1,
  },
  {
    id: "agent_patent",
    name: "Module 2: Patent Intelligence Engine",
    category: "agent",
    description: "Drafts comprehensive patent specifications, WIPO/USPTO claims, and novel technical descriptions.",
    techDetails: "GPT-4o/Gemini Pro reasoning model with USPTO claim formatting rules.",
    endpointOrSchema: "api.contoso.ip/agents/v1/patent-engine",
    color: "#f43f5e",
    icon: "Bot",
    tier: 1,
  },
  {
    id: "agent_trademark",
    name: "Module 3: Trademark Clearance Specialist",
    category: "agent",
    description: "Evaluates mark availability, Nice classifications (01-45), phonetic/visual collision scores.",
    techDetails: "Multi-registry search algorithm across USPTO TESS, WIPO Madrid, and EUIPO eSearch.",
    endpointOrSchema: "api.contoso.ip/agents/v1/trademark-clearance",
    color: "#fb7185",
    icon: "Bot",
    tier: 1,
  },
  {
    id: "agent_licensing",
    name: "Module 5: Licensing Contract Architect",
    category: "agent",
    description: "Generates commercial licensing agreements, tiered royalty formulas, and automated redlines.",
    techDetails: "Contract lifecycle reasoning engine with dynamic Power Fx formula evaluation.",
    endpointOrSchema: "api.contoso.ip/agents/v1/licensing-architect",
    color: "#fda4af",
    icon: "Bot",
    tier: 1,
  },
  {
    id: "agent_prior_art",
    name: "Module 6: Prior Art & Novelty Analyzer",
    category: "agent",
    description: "Performs semantic vector searches over Google Patents and worldwide patent corpora.",
    techDetails: "Vector similarity engine with semantic embedding distance metrics (cosine similarity > 0.85).",
    endpointOrSchema: "api.contoso.ip/agents/v1/prior-art-search",
    color: "#e11d48",
    icon: "Bot",
    tier: 1,
  },

  // 2. Power Automate Cloud Flows
  {
    id: "flow_docket_sync",
    name: "Flow 1: USPTO/EPO Docket Ingestion Sync",
    category: "flow",
    description: "Automated recurring trigger fetching official office actions and updating prosecution status.",
    techDetails: "Power Automate Cloud Flow scheduled every 6 hours via custom OpenAPI connector.",
    endpointOrSchema: "Trigger: Recurrence (6h) -> HTTP USPTO API -> Dataverse Upsert",
    color: "#f59e0b", // Amber/Gold
    icon: "Zap",
    tier: 2,
  },
  {
    id: "flow_expiry_alert",
    name: "Flow 2: Annuity Expiry & Office Action Alert",
    category: "flow",
    description: "Monitors upcoming critical filing dates (30/60/90 days) and dispatches Teams/Email notifications.",
    techDetails: "Event-driven Flow querying cr_ip_matter_docket where deadline <= Today + 90.",
    endpointOrSchema: "Trigger: Daily 08:00 UTC -> Filter Dataverse -> Microsoft Graph Teams Webhook",
    color: "#d97706",
    icon: "Zap",
    tier: 2,
  },
  {
    id: "flow_tm_scraper",
    name: "Flow 3: AI Trademark Collision Webhook",
    category: "flow",
    description: "Submits clearance queries to external trademark registries and returns structured risk payloads.",
    techDetails: "Instant cloud flow invoked via Power Apps / Copilot Studio action call.",
    endpointOrSchema: "Trigger: When HTTP request received -> Azure AI Search -> Return Response",
    color: "#b45309",
    icon: "Zap",
    tier: 2,
  },
  {
    id: "flow_royalty_calc",
    name: "Flow 4: Royalty Billing & Compliance Engine",
    category: "flow",
    description: "Calculates quarterly royalties from licensee sales reports and updates licensing ledger.",
    techDetails: "Automated batch processing flow connected to ERP/Financial Dataverse tables.",
    endpointOrSchema: "Trigger: Monthly 1st -> Query Sales Logs -> Calculate Net Royalty -> Post Invoice",
    color: "#f59e0b",
    icon: "Zap",
    tier: 2,
  },
  {
    id: "flow_version_audit",
    name: "Flow 5: Dataverse Entity Change Audit Notifier",
    category: "flow",
    description: "Captures row modifications, generates immutable audit diff snapshots in version history ledger.",
    techDetails: "Automated Flow triggered on Dataverse 'When a row is modified or added' (Filtered).",
    endpointOrSchema: "Trigger: Dataverse OnModify -> Diff Engine -> Write cr_ip_version_audit_ledger",
    color: "#fbbf24",
    icon: "Zap",
    tier: 2,
  },

  // 3. Dataverse Tables
  {
    id: "table_patent",
    name: "cr_ip_patent",
    category: "table",
    description: "Primary Dataverse table for patent assets, claims, priority dates, and legal statuses.",
    techDetails: "Dataverse standard entity with 100M+ partition key support & row-level security.",
    endpointOrSchema: "Dataverse Entity: cr_ip_patent | Primary Key: cr_ippatentid (GUID)",
    color: "#06b6d4", // Cyan
    icon: "Database",
    tier: 3,
  },
  {
    id: "table_trademark",
    name: "cr_ip_trademark",
    category: "table",
    description: "Stores international trademark filings, Nice classification codes, and renewal cycles.",
    techDetails: "Dataverse entity with polymorphic relationship to cr_ip_matter_docket.",
    endpointOrSchema: "Dataverse Entity: cr_ip_trademark | Primary Key: cr_iptrademarkid",
    color: "#0891b2",
    icon: "Database",
    tier: 3,
  },
  {
    id: "table_copyright",
    name: "cr_ip_copyright",
    category: "table",
    description: "Records creative works, software code copyright registrations, and author provenance.",
    techDetails: "Dataverse entity with Azure Blob Storage reference links for media deposits.",
    endpointOrSchema: "Dataverse Entity: cr_ip_copyright | Primary Key: cr_ipcopyrightid",
    color: "#0284c7",
    icon: "Database",
    tier: 3,
  },
  {
    id: "table_licensing",
    name: "cr_ip_licensing_agreement",
    category: "table",
    description: "Commercial licensing terms, minimum guarantees, royalty tiers, and territory constraints.",
    techDetails: "Dataverse entity with 1:N relationship to cr_ip_patent and cr_ip_trademark.",
    endpointOrSchema: "Dataverse Entity: cr_ip_licensing_agreement | Primary Key: cr_iplicenseid",
    color: "#0ea5e9",
    icon: "Database",
    tier: 3,
  },
  {
    id: "table_docket",
    name: "cr_ip_matter_docket",
    category: "table",
    description: "Prosecution timeline tracking, statutory deadlines, office action responses, and fees.",
    techDetails: "Time-series optimized Dataverse entity indexed on deadline_date.",
    endpointOrSchema: "Dataverse Entity: cr_ip_matter_docket | Primary Key: cr_ipdocketid",
    color: "#38bdf8",
    icon: "Database",
    tier: 3,
  },
  {
    id: "table_audit_ledger",
    name: "cr_ip_version_audit_ledger",
    category: "table",
    description: "Immutable version history ledger recording field-level JSON diffs and rollbacks.",
    techDetails: "Append-only Dataverse ledger table with cryptographic hash verification.",
    endpointOrSchema: "Dataverse Entity: cr_ip_version_audit_ledger | Primary Key: cr_ipversionid",
    color: "#67e8f9",
    icon: "Database",
    tier: 3,
  },
];

const initialLinks: DependencyLink[] = [
  // Agent to Flows & Tables
  { source: "agent_orchestrator", target: "agent_patent", relationship: "Orchestrates & Dispatches", protocol: "Copilot Studio Plugin Direct Call" },
  { source: "agent_orchestrator", target: "agent_trademark", relationship: "Orchestrates & Dispatches", protocol: "Copilot Studio Plugin Direct Call" },
  { source: "agent_orchestrator", target: "agent_licensing", relationship: "Dispatches Contract Tasks", protocol: "Copilot Studio Plugin Direct Call" },
  { source: "agent_patent", target: "agent_prior_art", relationship: "Requests Prior Art Vectors", protocol: "Semantic Vector API" },
  { source: "agent_patent", target: "table_patent", relationship: "Reads & Writes Patent Claims", protocol: "Dataverse OData Web API v9.2" },
  { source: "agent_patent", target: "flow_version_audit", relationship: "Triggers Audit Commit", protocol: "Dataverse Entity Change Pipeline" },

  { source: "agent_trademark", target: "flow_tm_scraper", relationship: "Invokes Global Search Flow", protocol: "Power Automate Instant Cloud Flow" },
  { source: "agent_trademark", target: "table_trademark", relationship: "Reads & Writes Brand Records", protocol: "Dataverse OData Web API v9.2" },

  { source: "agent_licensing", target: "table_licensing", relationship: "Creates & Evaluates Contracts", protocol: "Dataverse OData Web API v9.2" },
  { source: "agent_licensing", target: "flow_royalty_calc", relationship: "Triggers Royalty Modeling", protocol: "Power Automate Cloud Flow Trigger" },

  { source: "agent_prior_art", target: "table_patent", relationship: "Cross-references Registered Prior Art", protocol: "Dataverse OData v9.2 Filter Query" },

  // Flows to Tables
  { source: "flow_docket_sync", target: "table_docket", relationship: "Ingests USPTO/EPO Deadlines", protocol: "Dataverse Batch Upsert" },
  { source: "flow_docket_sync", target: "table_patent", relationship: "Updates Patent Grant/Filing State", protocol: "Dataverse Patch Record" },
  { source: "flow_expiry_alert", target: "table_docket", relationship: "Queries Expiring Deadlines", protocol: "Dataverse FetchXML Query" },
  { source: "flow_tm_scraper", target: "table_trademark", relationship: "Writes Collision Risk Score", protocol: "Dataverse Patch Record" },
  { source: "flow_royalty_calc", target: "table_licensing", relationship: "Updates Royalty Accruals", protocol: "Dataverse Transactional Update" },
  { source: "flow_version_audit", target: "table_audit_ledger", relationship: "Appends Immutable Diffs", protocol: "Dataverse Append-Only Insert" },
  { source: "table_audit_ledger", target: "table_patent", relationship: "Validates Rollback State", protocol: "Dataverse Row-level Rollback" },
  { source: "table_audit_ledger", target: "table_trademark", relationship: "Validates Rollback State", protocol: "Dataverse Row-level Rollback" },
  { source: "table_audit_ledger", target: "table_copyright", relationship: "Validates Rollback State", protocol: "Dataverse Row-level Rollback" },
  { source: "table_licensing", target: "table_patent", relationship: "1:N Asset Association", protocol: "Dataverse Lookup Relation" },
  { source: "table_licensing", target: "table_trademark", relationship: "1:N Brand Licensing", protocol: "Dataverse Lookup Relation" },
  { source: "table_docket", target: "table_patent", relationship: "Parent Matter Link", protocol: "Dataverse N:1 Relationship" },
];

export const IPDependencyMapD3: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [selectedNode, setSelectedNode] = useState<DependencyNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<DependencyNode | null>(null);
  const [filterCategory, setFilterCategory] = useState<"all" | "agent" | "flow" | "table">("all");
  const [layoutMode, setLayoutMode] = useState<"force" | "tiered">("force");
  const [searchQuery, setSearchQuery] = useState("");
  const [zoomLevel, setZoomLevel] = useState(1);

  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 900;
    const height = 540;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous render

    // Define Arrowhead Markers for link directions
    const defs = svg.append("defs");

    // Standard arrow marker
    defs
      .append("marker")
      .attr("id", "arrow-standard")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 26) // Distance from node center
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#9c27b0");

    // Highlighted arrow marker
    defs
      .append("marker")
      .attr("id", "arrow-highlight")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 26)
      .attr("refY", 0)
      .attr("markerWidth", 7)
      .attr("markerHeight", 7)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#f43f5e");

    // Main Graph Container with Zoom Support
    const g = svg.append("g").attr("class", "graph-content");

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.4, 2.5])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
        setZoomLevel(Math.round(event.transform.k * 100) / 100);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // Filter nodes based on active category
    const activeNodes = initialNodes.filter((n) => {
      if (filterCategory !== "all" && n.category !== filterCategory) return false;
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const matchesName = n.name.toLowerCase().includes(q);
        const matchesDesc = n.description.toLowerCase().includes(q);
        const matchesTech = n.techDetails.toLowerCase().includes(q);
        return matchesName || matchesDesc || matchesTech;
      }
      return true;
    });

    const activeNodeIds = new Set(activeNodes.map((n) => n.id));

    // Filter links connecting only active nodes
    const activeLinks = initialLinks
      .filter((l) => {
        const sourceId = typeof l.source === "string" ? l.source : l.source.id;
        const targetId = typeof l.target === "string" ? l.target : l.target.id;
        return activeNodeIds.has(sourceId) && activeNodeIds.has(targetId);
      })
      .map((d) => ({ ...d })); // Clone to avoid mutation bugs

    const nodesData = activeNodes.map((d) => ({ ...d }));

    // Set initial positions if in 'tiered' layout
    if (layoutMode === "tiered") {
      const tierAgents = nodesData.filter((n) => n.tier === 1);
      const tierFlows = nodesData.filter((n) => n.tier === 2);
      const tierTables = nodesData.filter((n) => n.tier === 3);

      tierAgents.forEach((n, i) => {
        n.x = (width / (tierAgents.length + 1)) * (i + 1);
        n.y = height * 0.2;
      });
      tierFlows.forEach((n, i) => {
        n.x = (width / (tierFlows.length + 1)) * (i + 1);
        n.y = height * 0.52;
      });
      tierTables.forEach((n, i) => {
        n.x = (width / (tierTables.length + 1)) * (i + 1);
        n.y = height * 0.82;
      });
    }

    // Force Simulation Setup
    const simulation = d3
      .forceSimulation<DependencyNode>(nodesData)
      .force(
        "link",
        d3
          .forceLink<DependencyNode, DependencyLink>(activeLinks)
          .id((d) => d.id)
          .distance(layoutMode === "tiered" ? 110 : 130)
      )
      .force("charge", d3.forceManyBody().strength(layoutMode === "tiered" ? -280 : -450))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(40));

    if (layoutMode === "tiered") {
      simulation.force(
        "y",
        d3.forceY<DependencyNode>((d) => (d.tier === 1 ? height * 0.2 : d.tier === 2 ? height * 0.52 : height * 0.82)).strength(0.6)
      );
    }

    // Render Links
    const link = g
      .append("g")
      .attr("class", "links")
      .selectAll("line")
      .data(activeLinks)
      .enter()
      .append("line")
      .attr("stroke", "#5e234c")
      .attr("stroke-width", 1.5)
      .attr("stroke-opacity", 0.7)
      .attr("stroke-dasharray", (d) => (d.protocol.includes("Async") || d.protocol.includes("Batch") ? "4,4" : "none"))
      .attr("marker-end", "url(#arrow-standard)");

    // Render Nodes Group
    const node = g
      .append("g")
      .attr("class", "nodes")
      .selectAll("g")
      .data(nodesData)
      .enter()
      .append("g")
      .attr("class", "node-item cursor-pointer")
      .call(
        d3
          .drag<SVGGElement, DependencyNode>()
          .on("start", (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on("drag", (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on("end", (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            if (layoutMode === "force") {
              d.fx = null;
              d.fy = null;
            }
          })
      );

    // Node Outer Glow / Halo
    node
      .append("circle")
      .attr("r", 24)
      .attr("fill", (d) => d.color)
      .attr("fill-opacity", 0.15)
      .attr("stroke", (d) => d.color)
      .attr("stroke-width", 1.5)
      .attr("class", "node-halo");

    // Node Inner Body
    node
      .append("circle")
      .attr("r", 17)
      .attr("fill", "#18081a")
      .attr("stroke", (d) => d.color)
      .attr("stroke-width", 2.2);

    // Node Category Symbol / Initial
    node
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .attr("fill", (d) => d.color)
      .attr("font-size", "11px")
      .attr("font-weight", "bold")
      .attr("font-family", "monospace")
      .text((d) => (d.category === "agent" ? "AI" : d.category === "flow" ? "FX" : "DV"));

    // Node Name Label
    node
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", 34)
      .attr("fill", "#f3e8f0")
      .attr("font-size", "10px")
      .attr("font-weight", "600")
      .attr("font-family", "sans-serif")
      .text((d) => {
        const short = d.name.split(":")[0].replace("cr_ip_", "");
        return short.length > 20 ? short.slice(0, 18) + "…" : short;
      });

    // Node Interactivity: Click & Hover
    node
      .on("click", (event, d) => {
        event.stopPropagation();
        setSelectedNode(d);
      })
      .on("mouseenter", (event, d) => {
        setHoveredNode(d);

        // Highlight connected links
        link
          .attr("stroke", (l: any) => (l.source.id === d.id || l.target.id === d.id ? "#f43f5e" : "#3b152e"))
          .attr("stroke-width", (l: any) => (l.source.id === d.id || l.target.id === d.id ? 2.5 : 1))
          .attr("stroke-opacity", (l: any) => (l.source.id === d.id || l.target.id === d.id ? 1 : 0.2))
          .attr("marker-end", (l: any) =>
            l.source.id === d.id || l.target.id === d.id ? "url(#arrow-highlight)" : "url(#arrow-standard)"
          );

        // Highlight connected nodes
        node.attr("opacity", (n) => {
          if (n.id === d.id) return 1;
          const isConnected = activeLinks.some(
            (l: any) =>
              (l.source.id === d.id && l.target.id === n.id) ||
              (l.target.id === d.id && l.source.id === n.id)
          );
          return isConnected ? 1 : 0.35;
        });
      })
      .on("mouseleave", () => {
        setHoveredNode(null);
        link
          .attr("stroke", "#5e234c")
          .attr("stroke-width", 1.5)
          .attr("stroke-opacity", 0.7)
          .attr("marker-end", "url(#arrow-standard)");
        node.attr("opacity", 1);
      });

    // Background click resets selected node
    svg.on("click", () => {
      setSelectedNode(null);
    });

    // Simulation Tick handler
    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node.attr("transform", (d) => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [filterCategory, layoutMode, searchQuery]);

  // Zoom Controls
  const handleZoom = (delta: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.transition().duration(300).call(zoomBehaviorRef.current.scaleBy, delta);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.transition().duration(400).call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  // Connected links for the selected/hovered node
  const activeFocusNode = selectedNode || hoveredNode;
  const connectedLinks = activeFocusNode
    ? initialLinks.filter(
        (l) =>
          (typeof l.source === "string" ? l.source : l.source.id) === activeFocusNode.id ||
          (typeof l.target === "string" ? l.target : l.target.id) === activeFocusNode.id
      )
    : [];

  return (
    <div className="bg-[#180919] border border-[#48183a] rounded-xl p-5 shadow-2xl space-y-4">
      {/* Header & Controls Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#38132e] pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#8B0000] text-white border border-[#b81d2f] shadow-md">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-wide">
                  Power Platform & Copilot Agent Visual Dependency Map
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-950 text-rose-300 px-2 py-0.5 rounded border border-rose-800">
                  D3.js Directed Graph
                </span>
              </div>
              <p className="text-xs text-[#d69fb2]">
                Interactive visual topological relationships linking Copilot Agents, Power Automate Cloud Flows, and Dataverse Entities.
              </p>
            </div>
          </div>
        </div>

        {/* Toolbar: Category Filter, Layout Mode, Search, Zoom */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search components..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#240e25] border border-[#48183a] rounded-lg pl-8 pr-2.5 py-1 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000] w-36 sm:w-44"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center bg-[#240e25] rounded-lg p-0.5 border border-[#48183a]">
            <button
              onClick={() => setFilterCategory("all")}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-all ${
                filterCategory === "all" ? "bg-[#8B0000] text-white shadow" : "text-gray-400 hover:text-white"
              }`}
            >
              All (16)
            </button>
            <button
              onClick={() => setFilterCategory("agent")}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-all flex items-center gap-1 ${
                filterCategory === "agent" ? "bg-rose-900 text-rose-100 shadow" : "text-gray-400 hover:text-rose-300"
              }`}
            >
              <Bot className="w-3 h-3" /> Agents
            </button>
            <button
              onClick={() => setFilterCategory("flow")}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-all flex items-center gap-1 ${
                filterCategory === "flow" ? "bg-amber-900 text-amber-100 shadow" : "text-gray-400 hover:text-amber-300"
              }`}
            >
              <Zap className="w-3 h-3" /> Flows
            </button>
            <button
              onClick={() => setFilterCategory("table")}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition-all flex items-center gap-1 ${
                filterCategory === "table" ? "bg-cyan-900 text-cyan-100 shadow" : "text-gray-400 hover:text-cyan-300"
              }`}
            >
              <Database className="w-3 h-3" /> Tables
            </button>
          </div>

          {/* Layout Mode Toggle */}
          <button
            onClick={() => setLayoutMode(layoutMode === "force" ? "tiered" : "force")}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border flex items-center gap-1 transition-colors ${
              layoutMode === "tiered"
                ? "bg-[#38112d] text-rose-300 border-rose-700"
                : "bg-[#240e25] text-gray-300 border-[#48183a] hover:text-white"
            }`}
            title="Toggle between Force-Directed and 3-Tier Layered Architecture"
          >
            <Layers className="w-3 h-3" />
            <span>{layoutMode === "force" ? "Force Layout" : "3-Tier View"}</span>
          </button>

          {/* Zoom Buttons */}
          <div className="flex items-center gap-1 bg-[#240e25] rounded-lg p-0.5 border border-[#48183a]">
            <button
              onClick={() => handleZoom(1.2)}
              className="p-1 text-gray-300 hover:text-white rounded hover:bg-[#341236]"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleZoom(0.8)}
              className="p-1 text-gray-300 hover:text-white rounded hover:bg-[#341236]"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetZoom}
              className="p-1 text-gray-300 hover:text-white rounded hover:bg-[#341236]"
              title="Reset View"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas & Details Drawer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* D3 SVG Canvas */}
        <div
          ref={containerRef}
          className="lg:col-span-8 bg-[#0f0410] border border-[#3b122f] rounded-xl overflow-hidden relative shadow-inner h-[540px] flex items-center justify-center"
        >
          <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

          {/* Map Legend Floating Tag */}
          <div className="absolute bottom-3 left-3 bg-[#1c081e]/90 border border-[#4c193e] rounded-lg p-2.5 text-[11px] space-y-1.5 shadow-lg backdrop-blur-sm pointer-events-none">
            <div className="font-bold text-gray-300 text-[10px] uppercase tracking-wider mb-1">
              Architecture Legend
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
              <span className="text-gray-300">Copilot AI Agents (Tier 1)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
              <span className="text-gray-300">Power Automate Flows (Tier 2)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 inline-block" />
              <span className="text-gray-300">Dataverse Tables (Tier 3)</span>
            </div>
            <div className="text-[10px] text-gray-400 pt-1 border-t border-[#3b122f]">
              Tip: Click or hover nodes to inspect relationships & protocols
            </div>
          </div>

          {/* Zoom Indicator */}
          <div className="absolute top-3 right-3 bg-[#1c081e]/80 border border-[#48183a] rounded px-2 py-0.5 text-[10px] font-mono text-gray-400">
            Zoom: {Math.round(zoomLevel * 100)}%
          </div>
        </div>

        {/* Node Inspection & Relationship Detail Panel */}
        <div className="lg:col-span-4 space-y-3 h-[540px] flex flex-col">
          {activeFocusNode ? (
            <div className="bg-[#150616] border border-[#4c193e] rounded-xl p-4.5 space-y-3.5 shadow-xl flex-1 overflow-y-auto custom-scrollbar text-xs">
              <div className="flex items-center justify-between border-b border-[#3b152e] pb-3">
                <div className="flex items-center gap-2">
                  <div
                    className="p-1.5 rounded-lg text-white"
                    style={{ backgroundColor: activeFocusNode.color }}
                  >
                    {activeFocusNode.category === "agent" ? (
                      <Bot className="w-4 h-4" />
                    ) : activeFocusNode.category === "flow" ? (
                      <Zap className="w-4 h-4" />
                    ) : (
                      <Database className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-gray-400">
                      {activeFocusNode.category === "agent"
                        ? "Copilot Studio Agent"
                        : activeFocusNode.category === "flow"
                        ? "Power Automate Cloud Flow"
                        : "Dataverse Table"}
                    </div>
                    <div className="font-bold text-white text-sm leading-tight">
                      {activeFocusNode.name}
                    </div>
                  </div>
                </div>
              </div>

              {/* Functional Purpose */}
              <div>
                <div className="text-[10px] uppercase font-bold text-[#d69fb2] mb-1">
                  Description & Purpose:
                </div>
                <p className="text-gray-200 leading-relaxed bg-[#200d23] p-2.5 rounded-lg border border-[#3b152e]">
                  {activeFocusNode.description}
                </p>
              </div>

              {/* Technical Specifications */}
              <div>
                <div className="text-[10px] uppercase font-bold text-[#d69fb2] mb-1">
                  Technical Architecture:
                </div>
                <div className="text-gray-300 font-mono text-[11px] bg-[#1a071c] p-2.5 rounded-lg border border-[#3b152e] leading-relaxed">
                  {activeFocusNode.techDetails}
                </div>
              </div>

              {/* Endpoint / Schema Binding */}
              <div>
                <div className="text-[10px] uppercase font-bold text-[#d69fb2] mb-1">
                  Binding Endpoint / Schema:
                </div>
                <div className="text-amber-300 font-mono text-[10px] bg-[#120414] p-2 rounded-lg border border-[#35102a] break-all">
                  {activeFocusNode.endpointOrSchema}
                </div>
              </div>

              {/* Connected Relationships List */}
              <div>
                <div className="text-[10px] uppercase font-bold text-[#d69fb2] mb-1.5 flex items-center justify-between">
                  <span>Connected Dependencies ({connectedLinks.length}):</span>
                  <Activity className="w-3 h-3 text-emerald-400" />
                </div>
                <div className="space-y-1.5">
                  {connectedLinks.map((link, idx) => {
                    const src = typeof link.source === "string" ? link.source : link.source.id;
                    const tgt = typeof link.target === "string" ? link.target : link.target.id;
                    const isOutgoing = src === activeFocusNode.id;
                    const counterpartId = isOutgoing ? tgt : src;
                    const counterpart = initialNodes.find((n) => n.id === counterpartId);

                    return (
                      <div
                        key={idx}
                        className="bg-[#200d23] border border-[#3f1535] rounded-lg p-2 text-[11px] flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-white flex items-center gap-1">
                            {isOutgoing ? (
                              <ArrowRight className="w-3 h-3 text-rose-400 shrink-0" />
                            ) : (
                              <ArrowRight className="w-3 h-3 text-cyan-400 rotate-180 shrink-0" />
                            )}
                            {counterpart?.name.split(":")[0] || counterpartId}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-black/40 text-gray-300 font-mono">
                            {isOutgoing ? "Outgoing" : "Incoming"}
                          </span>
                        </div>
                        <div className="text-[10px] text-amber-200">{link.relationship}</div>
                        <div className="text-[9px] text-gray-400 font-mono">{link.protocol}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#150616] border border-[#4c193e] rounded-xl p-5 shadow-xl flex-1 flex flex-col items-center justify-center text-center space-y-3">
              <div className="p-3 rounded-full bg-[#2a0e28] text-[#c78297]">
                <Info className="w-8 h-8" />
              </div>
              <div className="font-bold text-white text-sm">Interactive Dependency Inspector</div>
              <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
                Click any agent, flow, or table node in the visual graph to inspect its architectural specifications, endpoints, and connected data pipelines.
              </p>
              <div className="grid grid-cols-3 gap-2 w-full pt-3 text-[10px]">
                <div className="bg-[#220c24] p-2 rounded border border-[#3b152e] text-rose-300 font-bold">
                  5 AI Agents
                </div>
                <div className="bg-[#220c24] p-2 rounded border border-[#3b152e] text-amber-300 font-bold">
                  5 Cloud Flows
                </div>
                <div className="bg-[#220c24] p-2 rounded border border-[#3b152e] text-cyan-300 font-bold">
                  6 Dataverse Tables
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
