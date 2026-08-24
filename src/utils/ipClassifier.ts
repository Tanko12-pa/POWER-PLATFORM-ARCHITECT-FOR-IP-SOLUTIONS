/**
 * IP Category Pattern Matching & Suggestion Engine
 * Analyzes natural language input descriptions, abstracts, and claims
 * to suggest the optimal Intellectual Property classification.
 */

export interface IpCategorySuggestion {
  category: "Patent" | "Trade Secret" | "Trademark" | "Copyright" | "Design Patent";
  entityType: "patents" | "trademarks" | "copyrights";
  confidence: number; // 0 - 100
  matchedKeywords: string[];
  rationale: string;
  recommendedProtection: string;
}

const CATEGORY_RULES: {
  category: "Patent" | "Trade Secret" | "Trademark" | "Copyright" | "Design Patent";
  entityType: "patents" | "trademarks" | "copyrights";
  keywords: string[];
  weightMultiplier: number;
  rationale: string;
  recommendedProtection: string;
}[] = [
  {
    category: "Patent",
    entityType: "patents",
    keywords: [
      "algorithm", "system", "method", "process", "hardware", "circuit", "apparatus",
      "architecture", "quantum", "machine", "device", "mechanism", "protocol",
      "neural network", "transformer", "sensor", "data structure", "autonomous",
      "engine", "cryptographic", "distributed", "pipeline", "compiler", "runtime",
      "firmware", "novel technique", "invention", "embodiment", "claim"
    ],
    weightMultiplier: 1.2,
    rationale: "Involves technical functionality, algorithmic processing, mechanical/electrical systems, or structural apparatus methods.",
    recommendedProtection: "File USPTO/PCT Utility Patent Application with independent/dependent claims."
  },
  {
    category: "Trade Secret",
    entityType: "patents",
    keywords: [
      "secret", "proprietary formula", "internal recipe", "confidential algorithm",
      "know-how", "trade secret", "unreleased source code", "customer list", "pricing model",
      "vendor contract", "undisclosed", "internal telemetry", "backdoor benchmark",
      "unpatentable advantage", "competitive moat", "black-box", "confidential weights"
    ],
    weightMultiplier: 1.5,
    rationale: "Contains non-public, commercially valuable confidential information or proprietary know-how suited for trade secret vaulting rather than public disclosure.",
    recommendedProtection: "Implement strict NDAs, restricted access air-gapping, and DLP cryptographic vault policies."
  },
  {
    category: "Trademark",
    entityType: "trademarks",
    keywords: [
      "brand", "logo", "slogan", "tagline", "mark", "wordmark", "stylized", "service mark",
      "tradename", "branding", "symbol", "goods and services", "nice class", "commercial name",
      "identifier", "brand identity", "catchphrase", "product line name", "mascot"
    ],
    weightMultiplier: 1.4,
    rationale: "Identifies the commercial source of goods or services, distinctive brand names, logos, or slogans.",
    recommendedProtection: "Register with USPTO under appropriate Nice Classification (e.g. Class 9, 35, 42)."
  },
  {
    category: "Copyright",
    entityType: "copyrights",
    keywords: [
      "code", "software", "source code", "documentation", "manuscript", "music", "audio",
      "soundtrack", "video", "artwork", "illustration", "literary work", "written guide",
      "visual design", "script", "creative work", "lyrics", "manual", "book", "diagram",
      "repository", "sdk", "whitepaper", "recording"
    ],
    weightMultiplier: 1.2,
    rationale: "Protects original works of authorship fixed in a tangible medium of expression, including codebases, literary works, audio, and visual art.",
    recommendedProtection: "Register with US Copyright Office (e.g., TX Series for software & literary works)."
  },
  {
    category: "Design Patent",
    entityType: "patents",
    keywords: [
      "ornamental", "visual appearance", "aesthetic shape", "casing design", "chassis form",
      "icon layout", "surface pattern", "industrial design", "form factor", "decorative exterior",
      "curved bezel", "enclosure geometry"
    ],
    weightMultiplier: 1.3,
    rationale: "Protects new, original, and ornamental designs for articles of manufacture rather than utilitarian mechanisms.",
    recommendedProtection: "File USPTO Design Patent Application with comprehensive perspective line drawings."
  }
];

/**
 * Classifies an input text description and returns the best matching IP Category
 * with confidence score, matched keywords, and rationale.
 */
export function suggestIpCategory(text: string): IpCategorySuggestion {
  if (!text || text.trim().length === 0) {
    return {
      category: "Patent",
      entityType: "patents",
      confidence: 50,
      matchedKeywords: [],
      rationale: "Default category based on general Dataverse architecture.",
      recommendedProtection: "Enter a description or technical abstract to receive real-time keyword-based classification."
    };
  }

  const normalized = text.toLowerCase();
  const words = normalized.split(/[^a-z0-9_-]+/).filter(Boolean);

  let bestMatch: IpCategorySuggestion = {
    category: "Patent",
    entityType: "patents",
    confidence: 30,
    matchedKeywords: [],
    rationale: "General IP Asset.",
    recommendedProtection: "Assess technical uniqueness."
  };

  let maxScore = -1;

  for (const rule of CATEGORY_RULES) {
    const matched: string[] = [];
    let score = 0;

    for (const kw of rule.keywords) {
      if (kw.includes(" ")) {
        if (normalized.includes(kw)) {
          matched.push(kw);
          score += 3 * rule.weightMultiplier;
        }
      } else {
        if (words.includes(kw) || normalized.includes(kw)) {
          matched.push(kw);
          score += 1.5 * rule.weightMultiplier;
        }
      }
    }

    if (score > maxScore) {
      maxScore = score;
      // Calculate normalized confidence percentage (capped at 98%)
      const calculatedConfidence = Math.min(
        98,
        Math.max(45, Math.round(40 + Math.min(matched.length * 12, 58)))
      );

      bestMatch = {
        category: rule.category,
        entityType: rule.entityType,
        confidence: matched.length > 0 ? calculatedConfidence : 45,
        matchedKeywords: matched,
        rationale: rule.rationale,
        recommendedProtection: rule.recommendedProtection
      };
    }
  }

  return bestMatch;
}
