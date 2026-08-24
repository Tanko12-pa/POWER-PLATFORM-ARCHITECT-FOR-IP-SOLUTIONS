import React, { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3";
import {
  Network,
  Shield,
  KeyRound,
  Sparkles,
  Code,
  Scale,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RefreshCw,
  Search,
  Layers,
  ArrowRight,
  Info,
  ExternalLink,
  Lock,
  FileText,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Filter,
} from "lucide-react";

export type AssetCategory =
  | "patent"
  | "trade_secret"
  | "trademark"
  | "copyright"
  | "license";

export interface IPAssetNode extends d3.SimulationNodeDatum {
  id: string;
  assetId: string;
  name: string;
  category: AssetCategory;
  description: string;
  confidentiality: "Public" | "Internal" | "Restricted - Attorney Eyes Only";
  strategicValue: string;
  jurisdiction: string;
  riskFactor: "Low" | "Moderate" | "Critical";
  techDetails: string;
  moatRole: string; // How it supports or reinforces the broader IP portfolio
  color: string;
  size: number;
}

export interface IPAssetLink extends d3.SimulationLinkDatum<IPAssetNode> {
  source: string | IPAssetNode;
  target: string | IPAssetNode;
  relationship: string;
  dependencyType: "protects" | "implements" | "brands" | "licenses" | "secures_knowhow";
  strength: number; // 0 to 1
}

const initialAssetNodes: IPAssetNode[] = [
  // --- TRADE SECRETS (Core Algorithms & Hidden Moats) ---
  {
    id: "ts_vector_heuristic",
    assetId: "TS-2025-001",
    name: "Vector Distance Weighting Heuristics",
    category: "trade_secret",
    description:
      "Proprietary sub-linear nearest-neighbor index weighting formulas concealed to prevent adversarial patent reverse-engineering.",
    confidentiality: "Restricted - Attorney Eyes Only",
    strategicValue: "$42.5M Moat",
    jurisdiction: "Global (Trade Secret Defend Trade Secrets Act)",
    riskFactor: "Critical",
    techDetails:
      "Hardware-isolated C++ SIMD kernel with differential privacy noise injection running inside Azure Confidential Enclaves.",
    moatRole:
      "Secures mathematical implementation details behind Patent US-11928400 without public claim disclosure.",
    color: "#f59e0b", // Gold / Amber
    size: 28,
  },
  {
    id: "ts_partition_rebalance",
    assetId: "TS-2025-002",
    name: "Dynamic Shard Rebalancing Matrix",
    category: "trade_secret",
    description:
      "Real-time 100M+ row Dataverse partition balancer algorithm that prevents table hotspot bottlenecks during high-concurrency sync.",
    confidentiality: "Restricted - Attorney Eyes Only",
    strategicValue: "$28.0M Moat",
    jurisdiction: "Global (Trade Secret)",
    riskFactor: "Critical",
    techDetails:
      "Adaptive predictive queuing heuristic monitoring Dataverse API throughput thresholds.",
    moatRole:
      "Underpins claim execution for Patent US-10892911 (Distributed Agent State Sync).",
    color: "#f59e0b",
    size: 26,
  },
  {
    id: "ts_conflict_resolution",
    assetId: "TS-2025-003",
    name: "Sub-Millisecond Conflict Matrix",
    category: "trade_secret",
    description:
      "Deterministic CRDT (Conflict-Free Replicated Data Types) arbitration logic for multi-agent simultaneous writes.",
    confidentiality: "Restricted - Attorney Eyes Only",
    strategicValue: "$35.2M Moat",
    jurisdiction: "Global (Trade Secret)",
    riskFactor: "Critical",
    techDetails:
      "Multi-version timestamp vector clock with cryptographic state commitment hashes.",
    moatRole:
      "Reinforces A2A Judge patent claims while keeping low-level state reconciliation proprietary.",
    color: "#f59e0b",
    size: 26,
  },
  {
    id: "ts_zero_knowledge_audit",
    assetId: "TS-2025-004",
    name: "Zero-Knowledge Provenance Embedder",
    category: "trade_secret",
    description:
      "Cryptographic accumulator verifying immutable audit ledger entries without revealing underlying IP document payloads.",
    confidentiality: "Restricted - Attorney Eyes Only",
    strategicValue: "$19.8M Moat",
    jurisdiction: "Global (Trade Secret)",
    riskFactor: "Moderate",
    techDetails:
      "zk-SNARK circuit compiled for ultra-low latency Power Apps PCF client runtime verification.",
    moatRole:
      "Provides defense-in-depth protection for European Patent EP-3891024.",
    color: "#f59e0b",
    size: 24,
  },

  // --- PATENTS (Public Legal Monopoly) ---
  {
    id: "pat_quantum_ledger",
    assetId: "US-11928400-B2",
    name: "Quantum-Resistant Ledger for IP Provenance",
    category: "patent",
    description:
      "Broad utility patent covering post-quantum lattice cryptographic structures for cloud-based intellectual property asset chains.",
    confidentiality: "Public",
    strategicValue: "$65.0M Core Asset",
    jurisdiction: "USPTO (United States)",
    riskFactor: "Low",
    techDetails:
      "20 granted claims covering polymorphic schema mapping, lattice signatures, and automated renewal triggers.",
    moatRole:
      "Foundational patent anchor defended by Trade Secrets TS-2025-001 and TS-2025-004.",
    color: "#e11d48", // Ruby / Crimson
    size: 32,
  },
  {
    id: "pat_multiagent_sync",
    assetId: "US-10892911-B2",
    name: "Distributed Multi-Agent State Synchronization",
    category: "patent",
    description:
      "Patented method and apparatus for orchestrating autonomous AI sub-agents communicating across Dataverse database partitions.",
    confidentiality: "Public",
    strategicValue: "$54.0M Core Asset",
    jurisdiction: "USPTO (United States)",
    riskFactor: "Low",
    techDetails:
      "18 claims defining agent coordination brokers, semantic message queues, and transactional rollbacks.",
    moatRole:
      "Directly leveraged by the Contoso Global Enterprise SaaS license agreement.",
    color: "#e11d48",
    size: 30,
  },
  {
    id: "pat_polymorphic_encryption",
    assetId: "EP-3891024-A1",
    name: "Polymorphic Dataverse Row Encryption",
    category: "patent",
    description:
      "European patent granting sovereign protection for tenant-level polymorphic encryption across CRM/ERP records.",
    confidentiality: "Public",
    strategicValue: "$38.0M Core Asset",
    jurisdiction: "EPO (European Patent Office)",
    riskFactor: "Moderate",
    techDetails:
      "Validated in DE, FR, GB, NL. Covers dynamic key envelope rotation without schema migration downtime.",
    moatRole:
      "Enforces GDPR & Schrems-II sovereign isolation for multinational deployment.",
    color: "#e11d48",
    size: 28,
  },
  {
    id: "pat_vector_similarity",
    assetId: "WO-2025-091238",
    name: "Prior Art Semantic Vector Similarity Classifier",
    category: "patent",
    description:
      "PCT international filing covering automated prior-art discovery using dual-encoder neural document embeddings.",
    confidentiality: "Public",
    strategicValue: "$22.5M Pipeline",
    jurisdiction: "WIPO (PCT International)",
    riskFactor: "Moderate",
    techDetails:
      "15 claims pending examination. Integrates USPTO TESS and Google Patents vector corpora.",
    moatRole:
      "Provides international filing umbrella covering AI Builder document extraction.",
    color: "#e11d48",
    size: 26,
  },

  // --- TRADEMARKS (Brand Equity & Goodwill) ---
  {
    id: "tm_flowmatrix",
    assetId: "TM-9988124",
    name: "FLOWMATRIX™",
    category: "trademark",
    description:
      "Registered enterprise mark for automated cloud intellectual property docketing and workflow orchestration software.",
    confidentiality: "Public",
    strategicValue: "$18.2M Brand Equity",
    jurisdiction: "USPTO (Class 09, Class 42)",
    riskFactor: "Low",
    techDetails:
      "Incontestable status under Section 15 Lanham Act. Global Madrid Protocol coverage in 45 nations.",
    moatRole:
      "Primary commercial brand umbrella protecting the patent-backed SaaS platform.",
    color: "#a855f7", // Purple
    size: 24,
  },
  {
    id: "tm_datapulse",
    assetId: "TM-8829103",
    name: "DATAPULSE®",
    category: "trademark",
    description:
      "Principal registered trademark for real-time Dataverse telemetry, Power BI semantic streaming, and predictive docketing.",
    confidentiality: "Public",
    strategicValue: "$12.4M Brand Equity",
    jurisdiction: "USPTO & EUIPO (Class 42)",
    riskFactor: "Low",
    techDetails:
      "Registered standard character mark with 10-year renewal docketing verified.",
    moatRole:
      "Commercial brand for the Power BI real-time telemetry pipeline.",
    color: "#a855f7",
    size: 22,
  },
  {
    id: "tm_agentsynapse",
    assetId: "TM-7712391",
    name: "AGENTSYNAPSE™",
    category: "trademark",
    description:
      "Emerging brand mark for multi-agent autonomous arbitration protocols and Copilot Studio connectors.",
    confidentiality: "Public",
    strategicValue: "$8.5M Brand Equity",
    jurisdiction: "USPTO (Class 09)",
    riskFactor: "Moderate",
    techDetails:
      "Intent-to-Use filing with statement of use accepted by USPTO examiner.",
    moatRole:
      "Front-facing brand for A2A Judge and autonomous agent microservices.",
    color: "#a855f7",
    size: 20,
  },

  // --- COPYRIGHTS & SOURCE CODE (Software Expression) ---
  {
    id: "cr_pcf_claims_engine",
    assetId: "TX000994821",
    name: "Dataverse PCF Claims Tree Engine",
    category: "copyright",
    description:
      "Registered software copyright covering the TypeScript/React Power Apps Component Framework (PCF) claims visualizer code.",
    confidentiality: "Internal",
    strategicValue: "$14.0M Code Asset",
    jurisdiction: "US Copyright Office",
    riskFactor: "Low",
    techDetails:
      "45,000 lines of original source code deposit with redacted trade secret header modules.",
    moatRole:
      "Protects literal UI code implementation of Patent US-10892911.",
    color: "#06b6d4", // Cyan
    size: 22,
  },
  {
    id: "cr_a2a_judge_protocol",
    assetId: "TX000881920",
    name: "A2A Judge Protocol Codebase",
    category: "copyright",
    description:
      "Registered code copyright protecting the autonomous agent arbitration dispatch logic and state machine handlers.",
    confidentiality: "Restricted - Attorney Eyes Only",
    strategicValue: "$16.5M Code Asset",
    jurisdiction: "US Copyright Office",
    riskFactor: "Low",
    techDetails:
      "Node.js & C# Azure Functions architecture with cryptographic checksum validation.",
    moatRole:
      "Directly embodies Trade Secret TS-2025-003 and Patent US-10892911.",
    color: "#06b6d4",
    size: 22,
  },
  {
    id: "cr_ocr_pipeline",
    assetId: "TX000772110",
    name: "Document Intelligence OCR Models",
    category: "copyright",
    description:
      "Registered code and visual model assets for legal office action PDF extraction and patent drawing OCR decomposition.",
    confidentiality: "Internal",
    strategicValue: "$9.2M Code Asset",
    jurisdiction: "US Copyright Office",
    riskFactor: "Moderate",
    techDetails:
      "Trained layout transformer weights and boundary-box parsing heuristics.",
    moatRole:
      "Implements the frontend data pipeline feeding into PCT Patent WO-2025-091238.",
    color: "#06b6d4",
    size: 20,
  },

  // --- LICENSES & COMMERCIAL AGREEMENTS (Monetization & Rights) ---
  {
    id: "lic_global_oem",
    assetId: "LIC-2025-01",
    name: "Global Enterprise OEM Cross-License",
    category: "license",
    description:
      "Tiered enterprise license granting worldwide rights to integrate Dataverse IP solutions with 6.5% running royalties.",
    confidentiality: "Restricted - Attorney Eyes Only",
    strategicValue: "$120M Contract Value",
    jurisdiction: "Delaware Jurisdiction / Global",
    riskFactor: "Low",
    techDetails:
      "Covers Patents US-11928400, US-10892911, and trademark FLOWMATRIX™ with strict trade secret non-disclosure covenants.",
    moatRole:
      "Primary revenue monetization vehicle generating recurring patent royalties.",
    color: "#10b981", // Emerald Green
    size: 28,
  },
  {
    id: "lic_northwind_saas",
    assetId: "LIC-2024-03",
    name: "Northwind SaaS Non-Exclusive License",
    category: "license",
    description:
      "Commercial distribution contract granting Northwind Legal Systems rights to deploy FLOWMATRIX PCF controls in EMEA.",
    confidentiality: "Internal",
    strategicValue: "$32.0M Contract Value",
    jurisdiction: "UK / English Law",
    riskFactor: "Low",
    techDetails:
      "Non-exclusive license tied to European Patent EP-3891024 and Copyright TX000994821.",
    moatRole:
      "Monetizes European patent footprint and PCF components.",
    color: "#10b981",
    size: 24,
  },
];

const initialAssetLinks: IPAssetLink[] = [
  // Trade Secrets -> Patents (Trade secrets reinforcing & protecting core patent claims)
  {
    source: "ts_vector_heuristic",
    target: "pat_quantum_ledger",
    relationship: "Underpins & Conceals Claim 1-8 Algorithms",
    dependencyType: "protects",
    strength: 0.9,
  },
  {
    source: "ts_partition_rebalance",
    target: "pat_multiagent_sync",
    relationship: "Protects High-Scale Sharding Logic",
    dependencyType: "protects",
    strength: 0.9,
  },
  {
    source: "ts_conflict_resolution",
    target: "pat_multiagent_sync",
    relationship: "Secures Reconciliation Matrix",
    dependencyType: "protects",
    strength: 0.85,
  },
  {
    source: "ts_zero_knowledge_audit",
    target: "pat_polymorphic_encryption",
    relationship: "Provides Cryptographic Layer Security",
    dependencyType: "protects",
    strength: 0.8,
  },
  {
    source: "ts_vector_heuristic",
    target: "pat_vector_similarity",
    relationship: "Accelerates Similarity Search Heuristics",
    dependencyType: "protects",
    strength: 0.85,
  },

  // Trade Secrets -> Copyrights (Trade secrets implemented inside copyrighted source code)
  {
    source: "ts_conflict_resolution",
    target: "cr_a2a_judge_protocol",
    relationship: "Embodied in Encrypted Microservice Module",
    dependencyType: "secures_knowhow",
    strength: 0.75,
  },
  {
    source: "ts_zero_knowledge_audit",
    target: "cr_pcf_claims_engine",
    relationship: "Enforces Client-Side ZK Verification",
    dependencyType: "secures_knowhow",
    strength: 0.7,
  },

  // Copyrights -> Patents (Source code implementing patent claims)
  {
    source: "cr_pcf_claims_engine",
    target: "pat_multiagent_sync",
    relationship: "Implements Claim 12 Claims Hierarchy UI",
    dependencyType: "implements",
    strength: 0.8,
  },
  {
    source: "cr_a2a_judge_protocol",
    target: "pat_multiagent_sync",
    relationship: "Implements Autonomous Arbitration Layer",
    dependencyType: "implements",
    strength: 0.85,
  },
  {
    source: "cr_ocr_pipeline",
    target: "pat_vector_similarity",
    relationship: "Extracts Vector Embeddings for Prior Art",
    dependencyType: "implements",
    strength: 0.75,
  },

  // Trademarks -> Patents (Brand equity umbrella protecting patented tech)
  {
    source: "tm_flowmatrix",
    target: "pat_quantum_ledger",
    relationship: "Commercial Brand Umbrella for Solution",
    dependencyType: "brands",
    strength: 0.7,
  },
  {
    source: "tm_flowmatrix",
    target: "pat_multiagent_sync",
    relationship: "Brand Identification for Sync Engine",
    dependencyType: "brands",
    strength: 0.75,
  },
  {
    source: "tm_datapulse",
    target: "pat_polymorphic_encryption",
    relationship: "Brand for Encrypted Telemetry Pipeline",
    dependencyType: "brands",
    strength: 0.65,
  },
  {
    source: "tm_agentsynapse",
    target: "cr_a2a_judge_protocol",
    relationship: "Commercial Mark for Arbitration Broker",
    dependencyType: "brands",
    strength: 0.6,
  },

  // Licenses -> Patents & Trade Secrets (Commercial agreements monetizing the portfolio)
  {
    source: "lic_global_oem",
    target: "pat_quantum_ledger",
    relationship: "Grants Global OEM Commercial Rights (6.5% Royalty)",
    dependencyType: "licenses",
    strength: 0.95,
  },
  {
    source: "lic_global_oem",
    target: "pat_multiagent_sync",
    relationship: "Licenses Multi-Agent Sync Architecture",
    dependencyType: "licenses",
    strength: 0.9,
  },
  {
    source: "lic_global_oem",
    target: "ts_vector_heuristic",
    relationship: "Strict NDA Bound Know-How Access",
    dependencyType: "licenses",
    strength: 0.8,
  },
  {
    source: "lic_global_oem",
    target: "tm_flowmatrix",
    relationship: "Co-Branding OEM Rights Authorized",
    dependencyType: "licenses",
    strength: 0.75,
  },
  {
    source: "lic_northwind_saas",
    target: "pat_polymorphic_encryption",
    relationship: "EMEA Regional Distribution License",
    dependencyType: "licenses",
    strength: 0.85,
  },
  {
    source: "lic_northwind_saas",
    target: "cr_pcf_claims_engine",
    relationship: "PCF Component Commercial Sub-license",
    dependencyType: "licenses",
    strength: 0.7,
  },
];

export const IPAssetRelationshipGraphD3: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<
    "all" | AssetCategory
  >("all");
  const [selectedScenario, setSelectedScenario] = useState<
    "all" | "trade_secret_moat" | "commercial_licensing"
  >("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedNode, setSelectedNode] = useState<IPAssetNode | null>(
    initialAssetNodes[0]
  );
  const [zoomTransform, setZoomTransform] = useState<d3.ZoomTransform>(
    d3.zoomIdentity
  );
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Filter nodes & links
  const { filteredNodes, filteredLinks } = useMemo(() => {
    let nodes = [...initialAssetNodes];

    // Scenario filtering
    if (selectedScenario === "trade_secret_moat") {
      nodes = nodes.filter(
        (n) => n.category === "trade_secret" || n.category === "patent"
      );
    } else if (selectedScenario === "commercial_licensing") {
      nodes = nodes.filter(
        (n) =>
          n.category === "license" ||
          n.category === "patent" ||
          n.category === "trademark"
      );
    }

    // Category filter
    if (selectedCategory !== "all") {
      nodes = nodes.filter((n) => n.category === selectedCategory);
    }

    const nodeIds = new Set(nodes.map((n) => n.id));
    const links = initialAssetLinks
      .filter((l) => {
        const s = typeof l.source === "string" ? l.source : (l.source as any).id;
        const t = typeof l.target === "string" ? l.target : (l.target as any).id;
        return nodeIds.has(s) && nodeIds.has(t);
      })
      .map((l) => ({ ...l }));

    return { filteredNodes: nodes.map((n) => ({ ...n })), filteredLinks: links };
  }, [selectedCategory, selectedScenario]);

  // Compute connected nodes & links for selected node
  const connectedInfo = useMemo(() => {
    if (!selectedNode) return { upstream: [], downstream: [], relatedLinks: [] };
    const nodeId = selectedNode.id;

    const upstream: IPAssetNode[] = [];
    const downstream: IPAssetNode[] = [];
    const relatedLinks: IPAssetLink[] = [];

    initialAssetLinks.forEach((link) => {
      const sId =
        typeof link.source === "string" ? link.source : (link.source as any).id;
      const tId =
        typeof link.target === "string" ? link.target : (link.target as any).id;

      if (sId === nodeId) {
        const targetNode = initialAssetNodes.find((n) => n.id === tId);
        if (targetNode) downstream.push(targetNode);
        relatedLinks.push(link);
      } else if (tId === nodeId) {
        const sourceNode = initialAssetNodes.find((n) => n.id === sId);
        if (sourceNode) upstream.push(sourceNode);
        relatedLinks.push(link);
      }
    });

    return { upstream, downstream, relatedLinks };
  }, [selectedNode]);

  // D3 Force Simulation Effect
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = isFullscreen ? window.innerHeight - 180 : 540;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Defs for arrows and gradients
    const defs = svg.append("defs");

    // Glow filter
    const filter = defs.append("filter").attr("id", "ip-glow");
    filter
      .append("feGaussianBlur")
      .attr("stdDeviation", "3.5")
      .attr("result", "coloredBlur");
    const feMerge = filter.append("feMerge");
    feMerge.append("feMergeNode").attr("in", "coloredBlur");
    feMerge.append("feMergeNode").attr("in", "SourceGraphic");

    // Arrow markers by relationship type
    const markerColors: Record<string, string> = {
      protects: "#f59e0b",
      implements: "#06b6d4",
      brands: "#a855f7",
      licenses: "#10b981",
      secures_knowhow: "#f59e0b",
    };

    Object.entries(markerColors).forEach(([type, color]) => {
      defs
        .append("marker")
        .attr("id", `arrow-${type}`)
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 26)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("d", "M0,-5L10,0L0,5")
        .attr("fill", color);
    });

    // Root Group for Zoom
    const g = svg.append("g").attr("class", "graph-root");

    // Zoom behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
        setZoomTransform(event.transform);
      });

    svg.call(zoom as any);

    // D3 Simulation Setup
    const simulation = d3
      .forceSimulation<IPAssetNode>(filteredNodes)
      .force(
        "link",
        d3
          .forceLink<IPAssetNode, IPAssetLink>(filteredLinks)
          .id((d) => d.id)
          .distance(120)
          .strength(0.6)
      )
      .force("charge", d3.forceManyBody().strength(-340))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide().radius((d: any) => (d.size || 24) + 20));

    // Links Rendering
    const linkGroup = g.append("g").attr("class", "links");

    const link = linkGroup
      .selectAll<SVGLineElement, IPAssetLink>(".dependency-link")
      .data(filteredLinks)
      .enter()
      .append("line")
      .attr("class", "dependency-link")
      .attr("stroke", (d: IPAssetLink) => markerColors[d.dependencyType] || "#888")
      .attr("stroke-width", (d: IPAssetLink) => (d.strength ? d.strength * 2.8 : 1.8))
      .attr("stroke-dasharray", (d: IPAssetLink) =>
        d.dependencyType === "secures_knowhow" || d.dependencyType === "protects"
          ? "5,4"
          : "none"
      )
      .attr("stroke-opacity", 0.75)
      .attr("marker-end", (d: IPAssetLink) => `url(#arrow-${d.dependencyType})`);

    // Link Text Labels
    const linkLabels = g
      .append("g")
      .attr("class", "link-labels")
      .selectAll<SVGTextElement, IPAssetLink>(".link-label")
      .data(filteredLinks)
      .enter()
      .append("text")
      .attr("class", "link-label text-[9px] select-none font-mono font-semibold")
      .attr("fill", (d: IPAssetLink) => markerColors[d.dependencyType] || "#999")
      .attr("text-anchor", "middle")
      .attr("dy", -4)
      .text((d: IPAssetLink) => d.relationship);

    // Nodes Rendering
    const nodeGroup = g.append("g").attr("class", "nodes");

    const node = nodeGroup
      .selectAll<SVGGElement, IPAssetNode>(".asset-node")
      .data(filteredNodes)
      .enter()
      .append("g")
      .attr("class", "asset-node cursor-pointer")
      .call(
        d3
          .drag<SVGGElement, IPAssetNode>()
          .on("start", (event, d: IPAssetNode) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on("drag", (event, d: IPAssetNode) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on("end", (event, d: IPAssetNode) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          }) as any
      )
      .on("click", (event, d: IPAssetNode) => {
        event.stopPropagation();
        setSelectedNode(d);
      });

    // Outer Aura Ring
    node
      .append("circle")
      .attr("r", (d: IPAssetNode) => d.size + 6)
      .attr("fill", (d: IPAssetNode) => d.color)
      .attr("fill-opacity", 0.15)
      .attr("stroke", (d: IPAssetNode) => d.color)
      .attr("stroke-width", 1.2)
      .attr("stroke-dasharray", "3,3")
      .attr("class", "animate-pulse");

    // Main Circle
    node
      .append("circle")
      .attr("r", (d: IPAssetNode) => d.size)
      .attr("fill", "#18081a")
      .attr("stroke", (d: IPAssetNode) => d.color)
      .attr("stroke-width", 2.5)
      .attr("filter", "url(#ip-glow)");

    // Category Badge Icon Symbol / Initials in Circle
    node
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .attr("fill", (d: IPAssetNode) => d.color)
      .attr("font-size", (d: IPAssetNode) => `${d.size * 0.55}px`)
      .attr("font-weight", "bold")
      .attr("class", "select-none font-mono")
      .text((d: IPAssetNode) => {
        if (d.category === "trade_secret") return "🔒 TS";
        if (d.category === "patent") return "🛡️ PAT";
        if (d.category === "trademark") return "®️ TM";
        if (d.category === "copyright") return "©️ CR";
        return "📜 LIC";
      });

    // Node Name Labels Below
    node
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", (d: IPAssetNode) => d.size + 14)
      .attr("fill", "#ffffff")
      .attr("font-size", "10px")
      .attr("font-weight", "bold")
      .attr("class", "select-none tracking-wide drop-shadow-md")
      .text((d: IPAssetNode) => (d.name.length > 22 ? d.name.substring(0, 20) + "..." : d.name));

    // Asset ID Sub-label
    node
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", (d: IPAssetNode) => d.size + 24)
      .attr("fill", (d: IPAssetNode) => d.color)
      .attr("font-size", "8.5px")
      .attr("font-mono", "true")
      .attr("class", "select-none font-semibold opacity-90")
      .text((d: IPAssetNode) => d.assetId);

    // Search Query Highlighting
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      node.style("opacity", (d: IPAssetNode) =>
        d.name.toLowerCase().includes(q) ||
        d.assetId.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
          ? 1
          : 0.25
      );
      link.style("opacity", 0.2);
    } else {
      node.style("opacity", 1);
      link.style("opacity", 0.75);
    }

    // Tick Animation Loop
    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      linkLabels
        .attr("x", (d: any) => (d.source.x + d.target.x) / 2)
        .attr("y", (d: any) => (d.source.y + d.target.y) / 2);

      node.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [filteredNodes, filteredLinks, searchQuery, isFullscreen]);

  // Zoom control handlers
  const handleZoom = (delta: number) => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.transition().duration(300).call(d3.zoom<SVGSVGElement, unknown>().scaleBy as any, delta);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !containerRef.current) return;
    const svg = d3.select(svgRef.current);
    svg
      .transition()
      .duration(400)
      .call(d3.zoom<SVGSVGElement, unknown>().transform as any, d3.zoomIdentity);
  };

  return (
    <div
      ref={containerRef}
      className={`bg-[#170818] border-2 border-[#8B0000]/60 rounded-2xl p-5 shadow-2xl space-y-4 relative ${
        isFullscreen ? "fixed inset-4 z-50 overflow-auto bg-[#130514]" : ""
      }`}
    >
      {/* Top Header & Strategy Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#441838] pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#8B0000] to-[#722F37] text-white border border-[#b81d2f] shadow-lg">
            <Network className="w-5 h-5 text-amber-300 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
                <span>Enterprise IP Asset Dependency & Trade Secret Moat Graph</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#3b1230] text-amber-300 border border-[#6b2349]">
                  D3 Force Engine
                </span>
              </h3>
            </div>
            <p className="text-xs text-[#d69fb2]">
              Interactive visual topological network illustrating how proprietary trade secrets, copyrights, and trademarks fortify core patent claims.
            </p>
          </div>
        </div>

        {/* View Scenario Presets & Fullscreen */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-[#240e25] p-1 rounded-xl border border-[#48183a] flex items-center gap-1 text-xs">
            <button
              onClick={() => setSelectedScenario("all")}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                selectedScenario === "all"
                  ? "bg-[#8B0000] text-white shadow"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              Full Portfolio
            </button>
            <button
              onClick={() => setSelectedScenario("trade_secret_moat")}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                selectedScenario === "trade_secret_moat"
                  ? "bg-amber-600 text-white shadow"
                  : "text-amber-300 hover:text-white"
              }`}
              title="Filter to Trade Secrets defending Patent Claims"
            >
              🔒 Trade Secret ➔ Patent Moat
            </button>
            <button
              onClick={() => setSelectedScenario("commercial_licensing")}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                selectedScenario === "commercial_licensing"
                  ? "bg-emerald-700 text-white shadow"
                  : "text-emerald-300 hover:text-white"
              }`}
              title="Filter to Licenses, Trademarks and Patent Monetization"
            >
              📜 Licensing & Brand Web
            </button>
          </div>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-lg bg-[#270e28] text-gray-300 hover:text-white border border-[#4a183b] transition-colors cursor-pointer"
            title={isFullscreen ? "Exit Fullscreen" : "Expand Fullscreen"}
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Bar & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1d091e] p-2.5 rounded-xl border border-[#3b152e]">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-bold text-gray-400 flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3 text-[#8B0000]" />
            Asset Filter:
          </span>
          {(
            [
              { id: "all", label: "All Assets", count: initialAssetNodes.length, color: "text-white" },
              { id: "trade_secret", label: "Trade Secrets", count: 4, color: "text-amber-400" },
              { id: "patent", label: "Patents", count: 4, color: "text-rose-400" },
              { id: "trademark", label: "Trademarks", count: 3, color: "text-purple-400" },
              { id: "copyright", label: "Copyrights", count: 3, color: "text-cyan-400" },
              { id: "license", label: "Licenses", count: 2, color: "text-emerald-400" },
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                selectedCategory === cat.id
                  ? "bg-[#8B0000] text-white border-[#b81d2f] shadow-md"
                  : "bg-[#280d29] text-gray-300 border-[#48183a] hover:border-[#8B0000]"
              }`}
            >
              <span className={cat.color}>{cat.label}</span>
              <span className="px-1.5 py-0.2 rounded-full bg-black/40 text-[9px] font-mono">
                {cat.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative flex items-center min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search asset, patent #, moat role..."
            className="w-full bg-[#120413] border border-[#48183a] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000]"
          />
        </div>
      </div>

      {/* Main Graph Canvas & Inspection Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* D3 Graph Area */}
        <div
          className={`lg:col-span-8 bg-[#100311] border border-[#3b1230] rounded-xl overflow-hidden relative shadow-inner flex flex-col justify-center items-center ${
            isFullscreen ? "h-[620px]" : "h-[480px]"
          }`}
        >
          {/* Floating Zoom & Legend Controls */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-[#1e0a20]/90 backdrop-blur-md p-1.5 rounded-xl border border-[#4c183d] shadow-lg">
            <button
              onClick={() => handleZoom(1.2)}
              className="p-1.5 rounded-lg bg-[#2b102c] hover:bg-[#8B0000] text-gray-200 hover:text-white transition-colors cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleZoom(0.8)}
              className="p-1.5 rounded-lg bg-[#2b102c] hover:bg-[#8B0000] text-gray-200 hover:text-white transition-colors cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetZoom}
              className="p-1.5 rounded-lg bg-[#2b102c] hover:bg-[#8B0000] text-gray-200 hover:text-white transition-colors cursor-pointer text-[10px] font-mono font-bold px-2"
              title="Reset View Position"
            >
              Reset
            </button>
          </div>

          {/* Relationship Legend Overlay */}
          <div className="absolute bottom-3 left-3 z-10 bg-[#1e0a20]/90 backdrop-blur-md p-2 rounded-xl border border-[#4c183d] text-[10px] text-gray-300 space-y-1 shadow-lg hidden sm:block">
            <div className="font-bold text-white text-[10px] uppercase tracking-wider mb-1 flex items-center gap-1">
              <Layers className="w-3 h-3 text-amber-400" />
              Dependency Vectors:
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-amber-400 border-dashed inline-block"></span>
              <span className="text-amber-200">Trade Secret Moat / Reinforcement</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-cyan-400 inline-block"></span>
              <span className="text-cyan-200">Code Claim Implementation</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-emerald-400 inline-block"></span>
              <span className="text-emerald-200">Commercial License & Royalties</span>
            </div>
          </div>

          {/* SVG Canvas */}
          <svg
            ref={svgRef}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          ></svg>
        </div>

        {/* Node Inspection Drawer & Deep Moat Telemetry */}
        <div
          className={`lg:col-span-4 bg-[#19091b] border border-[#48183a] rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-xl ${
            isFullscreen ? "h-[620px]" : "h-[480px]"
          } overflow-y-auto custom-scrollbar`}
        >
          {selectedNode ? (
            <div className="space-y-3.5 text-xs">
              {/* Asset Header */}
              <div className="border-b border-[#3b1230] pb-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded font-mono border"
                    style={{
                      backgroundColor: `${selectedNode.color}20`,
                      color: selectedNode.color,
                      borderColor: selectedNode.color,
                    }}
                  >
                    {selectedNode.category.toUpperCase().replace("_", " ")}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-amber-300">
                    {selectedNode.strategicValue}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-white leading-tight">
                  {selectedNode.name}
                </h4>
                <div className="flex items-center gap-2 text-[10px] text-gray-400 font-mono">
                  <span>ID: {selectedNode.assetId}</span>
                  <span>•</span>
                  <span>{selectedNode.jurisdiction}</span>
                </div>
              </div>

              {/* Moat Role / Strategy Highlight */}
              <div className="p-2.5 rounded-lg bg-[#270e28] border border-[#521c40] space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <Shield className="w-3 h-3 text-amber-400" />
                  <span>Strategic Moat & Defensive Role:</span>
                </div>
                <p className="text-[11px] text-gray-200 leading-snug">
                  {selectedNode.moatRole}
                </p>
              </div>

              {/* Technical Description */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400">
                  Asset Abstract / Overview:
                </span>
                <p className="text-[11px] text-gray-300 leading-relaxed bg-[#110412] p-2 rounded-lg border border-[#341129]">
                  {selectedNode.description}
                </p>
              </div>

              {/* Technical & Execution Architecture */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400">
                  Implementation Architecture:
                </span>
                <p className="text-[11px] text-rose-200/90 font-mono bg-[#110412] p-2 rounded-lg border border-[#341129] leading-snug">
                  {selectedNode.techDetails}
                </p>
              </div>

              {/* Upstream & Downstream Dependencies */}
              <div className="space-y-2 border-t border-[#3b1230] pt-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-300 flex items-center justify-between">
                  <span>Connected Dependency Chain:</span>
                  <span className="font-mono text-rose-300">
                    {connectedInfo.upstream.length + connectedInfo.downstream.length} links
                  </span>
                </div>

                {/* Upstream Prerequisites */}
                {connectedInfo.upstream.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[9.5px] font-bold text-amber-400 uppercase">
                      ▲ Upstream Protections / Sources:
                    </span>
                    <div className="space-y-1">
                      {connectedInfo.upstream.map((u) => (
                        <div
                          key={u.id}
                          onClick={() => setSelectedNode(u)}
                          className="p-1.5 rounded bg-[#200c22] hover:bg-[#341235] border border-[#48183a] text-[10px] text-gray-200 flex items-center justify-between cursor-pointer transition-colors"
                        >
                          <span className="font-semibold truncate max-w-[170px]">{u.name}</span>
                          <span className="text-amber-300 font-mono text-[9px]">[{u.assetId}]</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Downstream Supported Assets */}
                {connectedInfo.downstream.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[9.5px] font-bold text-cyan-400 uppercase">
                      ▼ Downstream Leveraged Assets:
                    </span>
                    <div className="space-y-1">
                      {connectedInfo.downstream.map((d) => (
                        <div
                          key={d.id}
                          onClick={() => setSelectedNode(d)}
                          className="p-1.5 rounded bg-[#200c22] hover:bg-[#341235] border border-[#48183a] text-[10px] text-gray-200 flex items-center justify-between cursor-pointer transition-colors"
                        >
                          <span className="font-semibold truncate max-w-[170px]">{d.name}</span>
                          <span className="text-rose-300 font-mono text-[9px]">[{d.assetId}]</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-gray-500 space-y-2">
              <Network className="w-8 h-8 mx-auto text-[#722F37] animate-pulse" />
              <p className="text-xs text-gray-400">
                Click any node in the D3 graph to inspect its asset telemetry and dependency chain.
              </p>
            </div>
          )}

          {/* Quick Action Footer */}
          <div className="pt-2 border-t border-[#3b1230]">
            <div className="p-2 rounded-lg bg-[#250d27] border border-[#48183a] text-[10px] text-rose-200 flex items-center justify-between">
              <span className="flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Enterprise Moat Verified</span>
              </span>
              <span className="text-gray-400 font-mono">100M+ Dataverse Scale</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
