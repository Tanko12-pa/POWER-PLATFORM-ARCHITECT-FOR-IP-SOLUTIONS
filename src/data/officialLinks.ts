export interface OfficialLink {
  title: string;
  category:
    | "Patent Resources"
    | "Recommended External Links"
    | "Platforms & Tools"
    | "Overview"
    | "Architecture"
    | "Dataverse"
    | "Power Apps"
    | "Power Automate"
    | "Power BI"
    | "Copilot Studio"
    | "Pricing"
    | "Connectors"
    | "Security";
  url: string;
  description: string;
  badge?: string;
}

export const APP_MISSION =
  "To empower innovators, organizations, and legal professionals with intelligent, automated, and secure intellectual property management solutions powered by artificial intelligence.";

export const APP_DESCRIPTION =
  "Power Platform Architect for IP Solutions is an AI-driven platform that helps inventors, businesses, legal teams, startups, universities, and technology companies manage intellectual property (IP) assets including patents, trademarks, copyrights, trade secrets, licensing agreements, and IP portfolios through intelligent automation. The platform combines Artificial Intelligence with Microsoft Power Platform architecture.";

export const SAMPLE_APP_URL = "https://power-platform-architect-ip-solutions.ai.studio";

export const recommendedPatentResources: OfficialLink[] = [
  {
    title: "Google Patents",
    category: "Patent Resources",
    url: "https://patents.google.com/",
    description: "Search and read the full text of patents from around the world with Google Patent Resources.",
    badge: "Search & Prior Art",
  },
  {
    title: "USPTO (United States Patent and Trademark Office)",
    category: "Patent Resources",
    url: "https://www.uspto.gov/",
    description: "Official United States federal agency for granting U.S. patents and registering trademarks.",
    badge: "US Official",
  },
  {
    title: "WIPO (World Intellectual Property Organization)",
    category: "Patent Resources",
    url: "https://www.wipo.int/",
    description: "Global forum for intellectual property services, policy, information, and international PCT cooperation.",
    badge: "Global WIPO / PCT",
  },
  {
    title: "European Patent Office (EPO)",
    category: "Patent Resources",
    url: "https://www.epo.org/",
    description: "Official European patent office supporting innovation, competitiveness, and economic growth across Europe.",
    badge: "EPO Europe",
  },
  {
    title: "EUIPO (European Union Intellectual Property Office)",
    category: "Patent Resources",
    url: "https://euipo.europa.eu",
    description: "Official European Union agency responsible for managing the EU trade mark and registered Community design.",
    badge: "EUIPO Trademarks",
  },
  {
    title: "Canadian Intellectual Property Office (CIPO)",
    category: "Patent Resources",
    url: "https://ised-isde.canada.ca/site/canadian-intellectual-property-office/en",
    description: "Special operating agency of Innovation, Science and Economic Development Canada for IP registration.",
    badge: "CIPO Canada",
  },
  {
    title: "Google Patent Resources",
    category: "Patent Resources",
    url: "https://patents.google.com",
    description: "Comprehensive global patent database indexing 120M+ patent publications across 100+ patent offices.",
    badge: "Global Index",
  },
];

export const recommendedPlatformLinks: OfficialLink[] = [
  {
    title: "Microsoft Power Platform",
    category: "Platforms & Tools",
    url: "https://powerplatform.microsoft.com",
    description: "Enterprise low-code suite combining Power Apps, Power Automate, Power BI, Copilot Studio, and Dataverse.",
    badge: "Enterprise Suite",
  },
  {
    title: "Google AI Studio",
    category: "Platforms & Tools",
    url: "https://aistudio.google.com",
    description: "Fastest way to build generative AI applications with state-of-the-art Gemini multimodal models.",
    badge: "AI Engine",
  },
  {
    title: "Sample App Live URL",
    category: "Platforms & Tools",
    url: "https://power-platform-architect-ip-solutions.ai.studio",
    description: "Live cloud-hosted showcase deployment of the Power Platform Architect for IP Solutions application.",
    badge: "Live App",
  },
];

export const officialIntegrationLinks: OfficialLink[] = [
  ...recommendedPatentResources,
  ...recommendedPlatformLinks,
  {
    title: "Power Platform Overview",
    category: "Overview",
    url: "https://learn.microsoft.com/power-platform/",
    description:
      "Official Microsoft documentation hub covering the full suite of Power Platform low-code enterprise capabilities.",
  },
  {
    title: "Dataverse Documentation",
    category: "Dataverse",
    url: "https://learn.microsoft.com/power-apps/maker/data-platform/",
    description:
      "Core guide for Dataverse data models, tables, relationships, low-code plug-ins, business rules, and security.",
  },
  {
    title: "Power Apps Documentation",
    category: "Power Apps",
    url: "https://learn.microsoft.com/power-apps/",
    description:
      "Designing model-driven and canvas applications, PCF custom components, and modern responsive legal UI.",
  },
  {
    title: "Power Automate Documentation",
    category: "Power Automate",
    url: "https://learn.microsoft.com/power-automate/",
    description:
      "Cloud flows, automated deadline queues, Teams notifications, approval workflows, and desktop RPA.",
  },
  {
    title: "Power BI Documentation",
    category: "Power BI",
    url: "https://learn.microsoft.com/power-bi/",
    description:
      "Enterprise semantic models, DAX measures, portfolio health analytics, and Row-Level Security (RLS).",
  },
  {
    title: "Copilot Studio Documentation",
    category: "Copilot Studio",
    url: "https://learn.microsoft.com/microsoft-copilot-studio/",
    description:
      "Building conversational AI agents, generative answers, topic orchestration, and internal IP status bots.",
  },
  {
    title: "Power Platform Well-Architected Framework",
    category: "Architecture",
    url: "https://learn.microsoft.com/power-platform/well-architected/",
    description:
      "The 5 pillars: Reliability, Security, Cost Optimization, Operational Excellence, and Performance Efficiency.",
  },
  {
    title: "Power Platform Pricing & Licensing",
    category: "Pricing",
    url: "https://www.microsoft.com/power-platform/products/power-apps/pricing",
    description:
      "Live official pricing guide for Power Apps per-app/per-user plans, Dataverse capacity, and premium connectors.",
  },
  {
    title: "Power Platform Connector Reference",
    category: "Connectors",
    url: "https://learn.microsoft.com/connectors/connector-reference/",
    description:
      "Complete technical catalog of standard, premium, and custom connectors for third-party IP docketing systems.",
  },
];

