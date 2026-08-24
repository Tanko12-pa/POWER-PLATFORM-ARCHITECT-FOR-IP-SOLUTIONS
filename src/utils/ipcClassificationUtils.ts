/**
 * Patent International Patent Classification (IPC) & NACE Sector Classification Engine
 */

export interface IPCSuggestion {
  code: string;
  title: string;
  section: string; // e.g. "Section G — Physics / Computing"
  relevance: number; // Percentage (0 - 100)
  rationale: string;
}

export interface NACESuggestion {
  code: string;
  sector: string;
  title: string;
  relevance: number;
  rationale: string;
}

export interface AutoClassifyResult {
  primaryIPC: IPCSuggestion;
  allIPC: IPCSuggestion[];
  primaryNACE: NACESuggestion;
  allNACE: NACESuggestion[];
  summary: string;
  technicalField: string;
}

const IPC_DATABASE: Array<{
  code: string;
  title: string;
  section: string;
  keywords: string[];
  description: string;
}> = [
  {
    code: "G06F 21/64",
    title: "Security mechanisms for data integrity; Cryptographic verification and tamper detection",
    section: "Section G — Physics & Computing",
    keywords: ["quantum", "ledger", "integrity", "tamper", "immutable", "provenance", "lattice", "blockchain", "audit", "hash"],
    description: "Protection of data against unauthorized alteration or falsification.",
  },
  {
    code: "G06N 3/00",
    title: "Computer systems based on biological models; Artificial intelligence architectures; Autonomous multi-agent networks",
    section: "Section G — Computing & AI",
    keywords: ["agent", "multi-agent", "autonomous", "copilot", "reasoning", "orchestrator", "ai", "neural", "llm", "decision"],
    description: "Multi-agent orchestration, neural heuristics, and autonomous cognitive systems.",
  },
  {
    code: "G06F 16/27",
    title: "Replication, synchronization or distribution of data in distributed database management systems",
    section: "Section G — Data Management",
    keywords: ["dataverse", "synchronization", "database", "distributed", "replication", "partition", "shard", "conflict", "crdt", "transaction"],
    description: "High-scale Dataverse data synchronization and distributed conflict resolution.",
  },
  {
    code: "H04L 9/32",
    title: "Arrangements for secret or secure communications; Authentication protocols; Zero-knowledge proofs",
    section: "Section H — Electricity & Telecommunications",
    keywords: ["cryptographic", "authentication", "zero-knowledge", "zk-snark", "signature", "envelope", "security", "token", "privacy"],
    description: "Cryptographic protocol verification and zero-knowledge provenance verification.",
  },
  {
    code: "G06F 21/60",
    title: "Protecting data in storage, transit or handling; Polymorphic encryption mechanisms",
    section: "Section G — Security",
    keywords: ["polymorphic", "encryption", "row-level", "confidential", "envelope", "schrems", "gdpr", "sovereign", "cipher"],
    description: "Dynamic tenant-isolated cryptographic envelope rotation without schema migration.",
  },
  {
    code: "G06Q 50/18",
    title: "Systems or methods specially adapted for legal services; Intellectual property docketing & compliance",
    section: "Section G — Business & Legal Tech",
    keywords: ["patent", "trademark", "copyright", "ip", "docketing", "legal", "claims", "uspto", "wipo", "clearance", "license", "annuity"],
    description: "Automated IP matter docketing, statutory deadline monitoring, and patent claim hierarchy management.",
  },
  {
    code: "G06F 40/20",
    title: "Natural language processing; Text parsing, semantic classification and document extraction",
    section: "Section G — Natural Language Processing",
    keywords: ["nlp", "text", "ocr", "extraction", "document", "parsing", "semantic", "vector", "embedding", "classifier"],
    description: "Automated extraction and vectorization of patent office actions and legal specs.",
  },
  {
    code: "H04L 67/10",
    title: "Distributed information systems; Cloud microservices; Peer-to-peer cloud workflow orchestration",
    section: "Section H — Telecommunications & Cloud",
    keywords: ["cloud", "azure", "microservice", "flow", "power automate", "webhook", "pipeline", "distributed", "orchestration"],
    description: "Enterprise cloud integration connecting Dataverse with external patent registry APIs.",
  },
];

const NACE_DATABASE: Array<{
  code: string;
  sector: string;
  title: string;
  keywords: string[];
  description: string;
}> = [
  {
    code: "J62.01",
    sector: "Information and Communication (J)",
    title: "Computer programming activities",
    keywords: ["software", "code", "algorithm", "programming", "pcf", "typescript", "microservice", "engine", "application"],
    description: "Design and development of custom intellectual property management software and algorithmic engines.",
  },
  {
    code: "J62.02",
    sector: "Information and Communication (J)",
    title: "Computer consultancy activities",
    keywords: ["architecture", "consultancy", "solution", "cloud", "dataverse", "enterprise", "integration", "governance"],
    description: "Enterprise Power Platform architecture and multi-tenant solution design.",
  },
  {
    code: "J63.11",
    sector: "Information and Communication (J)",
    title: "Data processing, hosting and related cloud activities",
    keywords: ["hosting", "dataverse", "database", "partition", "cloud", "saas", "telemetry", "bi", "infrastructure"],
    description: "Scalable 100M+ row Dataverse hosting and real-time streaming telemetry pipelines.",
  },
  {
    code: "M69.10",
    sector: "Professional, Scientific and Technical Activities (M)",
    title: "Legal activities (Intellectual Property & Licensing)",
    keywords: ["patent", "trademark", "copyright", "licensing", "legal", "docketing", "prosecution", "claims", "arbitration"],
    description: "Patent prosecution, trademark clearance, commercial licensing drafting, and dispute arbitration.",
  },
  {
    code: "M72.19",
    sector: "Professional, Scientific and Technical Activities (M)",
    title: "Other research and experimental development on natural sciences and engineering",
    keywords: ["quantum", "research", "experimental", "cryptography", "novelty", "vector", "ai", "machine learning"],
    description: "Advanced R&D in quantum-resistant ledger cryptography and autonomous agent frameworks.",
  },
  {
    code: "J58.29",
    sector: "Information and Communication (J)",
    title: "Other software publishing",
    keywords: ["saas", "publishing", "enterprise platform", "flowmatrix", "product", "commercial"],
    description: "Publishing enterprise SaaS suites for IP lifecycle and compliance governance.",
  },
];

/**
 * Classify patent description and title into official IPC and NACE classification codes
 */
export function autoClassifyPatent(
  title: string,
  description: string,
  extraContext?: string
): AutoClassifyResult {
  const fullText = `${title} ${description} ${extraContext || ""}`.toLowerCase();

  // Score IPC codes
  const scoredIPC = IPC_DATABASE.map((ipc) => {
    let matchCount = 0;
    const matchedKws: string[] = [];

    ipc.keywords.forEach((kw) => {
      if (fullText.includes(kw.toLowerCase())) {
        matchCount++;
        matchedKws.push(kw);
      }
    });

    // Base score between 55% and 98%
    const score = Math.min(
      98,
      Math.max(45, Math.round(55 + matchCount * 11 + (title.toLowerCase().includes(ipc.keywords[0]) ? 10 : 0)))
    );

    return {
      code: ipc.code,
      title: ipc.title,
      section: ipc.section,
      relevance: score,
      rationale:
        matchedKws.length > 0
          ? `Matched technical keywords: ${matchedKws.slice(0, 4).join(", ")}. Fits ${ipc.description}`
          : `Standard classification for ${ipc.section.toLowerCase()} within IP portfolio domains.`,
    };
  }).sort((a, b) => b.relevance - a.relevance);

  // Score NACE codes
  const scoredNACE = NACE_DATABASE.map((nace) => {
    let matchCount = 0;
    const matchedKws: string[] = [];

    nace.keywords.forEach((kw) => {
      if (fullText.includes(kw.toLowerCase())) {
        matchCount++;
        matchedKws.push(kw);
      }
    });

    const score = Math.min(
      98,
      Math.max(50, Math.round(58 + matchCount * 12))
    );

    return {
      code: nace.code,
      sector: nace.sector,
      title: nace.title,
      relevance: score,
      rationale:
        matchedKws.length > 0
          ? `Economic sector aligned with keywords: ${matchedKws.slice(0, 3).join(", ")}. Covers ${nace.description}`
          : `Applicable economic industry activity for ${nace.sector}.`,
    };
  }).sort((a, b) => b.relevance - a.relevance);

  const primaryIPC = scoredIPC[0];
  const primaryNACE = scoredNACE[0];

  return {
    primaryIPC,
    allIPC: scoredIPC.slice(0, 4),
    primaryNACE,
    allNACE: scoredNACE.slice(0, 3),
    summary: `Primary IPC ${primaryIPC.code} (${primaryIPC.relevance}% confidence) & NACE ${primaryNACE.code} (${primaryNACE.relevance}% confidence).`,
    technicalField: primaryIPC.section,
  };
}

/**
 * Perform AI-powered patent classification using Gemini server endpoint with deterministic local fallback
 */
export async function autoClassifyPatentWithAI(
  title: string,
  description: string,
  extraContext?: string
): Promise<AutoClassifyResult> {
  try {
    const response = await fetch("/api/gemini/classify-patent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description: `${description} ${extraContext || ""}`.trim() }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.primaryIPC && data.primaryNACE) {
        return data as AutoClassifyResult;
      }
    }
  } catch (err) {
    console.warn("[Auto-Classify] Gemini API unavailable, using local semantic classification engine:", err);
  }

  // Fallback to local heuristic engine
  return autoClassifyPatent(title, description, extraContext);
}
