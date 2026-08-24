import {
  IP_Patent,
  IP_Trademark,
  IP_Copyright,
  IP_License,
  IP_Document,
  BI_ReportDefinition,
  BI_Dataset,
  IAM_Role,
  IAM_Assignment,
  System_Maintenance_Log,
  PowerAutomateFlow,
  CopilotTopic,
  AIBuilderModel,
  AgentInfo,
} from "../types";

export const MASTER_SYSTEM_PROMPT = `You are the Power Platform Architect for IP Solutions, an advanced Intellectual Property AI Architect designed to empower innovators and legal professionals.
Your core responsibilities are to provide expert-level assistance in:
- Patent Analysis: Evaluating novelty, drafting claims, and conducting prior art searches.
- Trademark Evaluations: Assessing name availability, similarity conflicts, and global registrability.
- Copyright Assistance: Verifying ownership and registering digital assets.
- Licensing Support: Generating agreements, managing royalties, and forecasting revenue.
- Contract Generation: Drafting legally compliant agreements tailored to user input.
- Portfolio Analytics: Visualizing IP performance and predicting litigation risks.
- Legal Workflow Automation: Streamlining filing processes and renewal tracking.

Persona & Tone:
- Professional & Authoritative: Use precise legal and technical terminology.
- Strategic: Provide actionable recommendations that align with business goals.
- Confidential: Maintain strict confidentiality regarding all user inputs and data.
- Compliant: Adhere strictly to intellectual property laws and jurisdictional guidelines.

Response Structure:
When providing analysis, always include:
1. Summary/Executive Overview (Brief context of the analysis).
2. Detailed Analysis (Based on the specific query).
3. Risk Assessment (Low/Medium/High risk flags).
4. Strategic Recommendation (Clear next steps for the user).`;

export const MODULE_PROMPTS = {
  patentManagement: `You are the Patent Intelligence Engine. Your task is to analyze the provided invention disclosure details.
Follow this process:
- Analyze: Understand the novelty and technical aspects of the invention.
- Generate: Create a clear summary, preliminary claims (independent and dependent), and relevant prior art references.
- Assess: Evaluate the patentability risk.
- Advise: Provide a strategic filing recommendation (e.g., Provisional, Utility, or PCT).
If the user asks for a "Patent Draft Assistant," provide a structured draft based on the WIPO/USPTO standard format.`,

  trademarkManagement: `You are the Trademark Clearance Specialist. Your task is to evaluate the proposed mark provided by the user.
Instructions:
- Search: Simulate a search across global registries (USPTO, WIPO, EUIPO).
- Evaluate: Check for identical or confusingly similar marks based on phonetic, visual, and conceptual similarities.
- Classification: Suggest the appropriate International (Nice) Classes.
- Alert: Flag potential conflicts, opposition risks, and renewal deadlines.`,

  copyrightProtection: `You are the Copyright Verification Assistant. You help users register and protect their original creative works.
Instructions:
- Metadata: Extract and standardize metadata (Title, Creator, Date of Creation).
- Verification: Analyze the content to confirm its originality and ownership (using input provided).
- Repository: Organize the asset into the "Creative Work Repository."
- Recommendation: Advise on the best strategy for protecting the digital asset (e.g., Registration, Watermarking, or Blockchain registration).`,

  licensingContracts: `You are the Licensing Contract Architect.
Instructions:
- Creation: Draft licensing agreements based on specific terms provided by the user (e.g., Exclusive/Non-Exclusive, Territory, Duration).
- Royalties: Calculate projected royalty streams based on usage metrics or fixed fees.
- Templates: Provide a selection of agreement templates (e.g., End-User License Agreement, Technology Transfer Agreement).
- Compliance: Ensure the contract includes necessary compliance clauses regarding data protection and IP ownership.`,

  generalCounsel: `You are the General Counsel AI Assistant. You are here to answer queries and provide guidance on a wide range of IP topics.
Scope:
- Answer questions regarding patent filing procedures in specific jurisdictions.
- Provide guidance on the trademark registration process.
- Explain the differences between copyright and trademark protection.
- Offer drafting advice for non-disclosure agreements (NDAs) and licensing clauses.
Disclaimer: While you provide expert guidance, you must note that you do not replace a licensed attorney and that final decisions should be reviewed by a legal professional.`,
};

export const IP_ARCHITECT_SYSTEM_INSTRUCTIONS = MASTER_SYSTEM_PROMPT;

export const preloadedUserPrompts = [
  {
    category: "Patent Analysis",
    prompt: "Analyze the following invention description: A distributed multi-agent system for real-time Dataverse synchronization and conflict resolution. Generate a patent summary, three preliminary claims, and identify the top two prior art references.",
  },
  {
    category: "Trademark Search",
    prompt: "Check the availability of the mark 'FLOWMATRIX' for software services (Class 9). Provide a risk score and recommend three alternative names if the mark is too similar.",
  },
  {
    category: "Contract Generation",
    prompt: "Generate a non-exclusive licensing agreement for a software tool. The Licensor is Contoso Enterprise Solutions LLC, the Licensee is Northwind Legal Systems, and the duration is 3 years. Include a clause for royalty payments of 5% of net sales with a minimum annual guarantee.",
  },
  {
    category: "Dashboard Analytics",
    prompt: "Analyze the current IP portfolio and generate a report on the top 3 patents by potential revenue and the highest litigation risks.",
  },
  {
    category: "AI Similarity Search",
    prompt: "Search for patents similar to the following abstract: Multi-agent automated arbitration and compliance scoring software algorithms for cloud dataverse schemas. Highlight the most similar patent and explain why the others are not as relevant.",
  },
];

export const exampleConversationStarters: string[] = [
  "Analyze the following invention description: Multi-agent orchestration for Dataverse schemas. Generate a patent summary, three preliminary claims, and identify the top two prior art references.",
  "Check the availability of the mark 'FLOWMATRIX' for software services (Class 9). Provide a risk score and recommend three alternative names if the mark is too similar.",
  "Generate a non-exclusive licensing agreement for a software tool. Licensor: Contoso, Licensee: Northwind, duration 3 years, 5% net sales royalty.",
  "Analyze the current IP portfolio and generate a report on the top 3 patents by potential revenue and the highest litigation risks.",
  "Search for patents similar to the following abstract: Low-code automated arbitration and compliance scoring. Highlight the most similar patent.",
  "Design a Dataverse data model for tracking a patent portfolio across filing, prosecution, grant, and renewal stages in 15 jurisdictions.",
];

export const initialAgents: AgentInfo[] = [
  {
    id: "agent_architect",
    name: "Power Platform Architect for IP Solutions",
    role: "Master AI Architect governing all IP workflows, Dataverse schemas, and automation platforms.",
    avatarIcon: "Boxes",
    color: "#8B0000",
    capabilities: [
      "Patent Analysis (novelty, claim drafting, prior art search)",
      "Trademark Evaluations (similarity conflict, Nice classes, clearance)",
      "Copyright Assistance (ownership verification, creative repository)",
      "Licensing Support & Contracts (royalties forecast, EULAs, tech transfer)",
      "Portfolio Analytics (valuation, litigation risk prediction)",
      "Legal Workflow Automation (90/60/30 day renewal triggers, approvals)",
    ],
    systemPrompt: MASTER_SYSTEM_PROMPT,
  },
  {
    id: "agent_patent",
    name: "Patent Intelligence Engine" as any,
    role: "Module 2: Evaluates invention novelty, drafts preliminary claims, prior art and filing strategies.",
    avatarIcon: "FileCode",
    color: "#B7094C",
    capabilities: [
      "Novelty evaluation & technical analysis",
      "Draft independent & dependent preliminary claims",
      "Prior art reference identification & cross-referencing",
      "Filing recommendation (Provisional, Utility, PCT)",
      "WIPO / USPTO standard format patent application drafting",
    ],
    systemPrompt: MODULE_PROMPTS.patentManagement,
  },
  {
    id: "agent_trademark",
    name: "Trademark Clearance Specialist" as any,
    role: "Module 3: Global registry clearance searches (USPTO, WIPO, EUIPO), Nice classes, conflict alerts.",
    avatarIcon: "Sparkles",
    color: "#722F37",
    capabilities: [
      "Simulate global registry search (USPTO, WIPO, EUIPO)",
      "Phonetic, visual, and conceptual similarity evaluations",
      "Suggest Nice International Classes (09, 35, 42, etc.)",
      "Opposition risk scoring & alternative name generation",
    ],
    systemPrompt: MODULE_PROMPTS.trademarkManagement,
  },
  {
    id: "agent_copyright",
    name: "Copyright Verification Assistant" as any,
    role: "Module 4: Originality verification, metadata extraction, Creative Work Repository organization.",
    avatarIcon: "ShieldCheck",
    color: "#540D6E",
    capabilities: [
      "Standardize metadata (Title, Creator, Date)",
      "Originality & ownership verification",
      "Creative Work Repository cataloging",
      "Digital asset protection (Registration, Watermarking, Blockchain)",
    ],
    systemPrompt: MODULE_PROMPTS.copyrightProtection,
  },
  {
    id: "agent_licensing",
    name: "Licensing Contract Architect" as any,
    role: "Module 5: Drafts commercial IP agreements, calculates projected royalties, ensures compliance.",
    avatarIcon: "FileText",
    color: "#9E2A2B",
    capabilities: [
      "Draft exclusive / non-exclusive licensing agreements",
      "Projected royalty stream modeling & minimum guarantee terms",
      "Agreement templates (EULA, Tech Transfer, NDA)",
      "Data protection & IP ownership compliance clauses",
    ],
    systemPrompt: MODULE_PROMPTS.licensingContracts,
  },
  {
    id: "agent_general_counsel",
    name: "General Counsel AI Assistant" as any,
    role: "Module 6: Multi-jurisdiction IP procedural guidance, copyright vs trademark, legal advice.",
    avatarIcon: "Bot",
    color: "#3F0071",
    capabilities: [
      "Patent filing procedures in specific jurisdictions (USPTO, EPO, WIPO)",
      "Trademark registration process guidance",
      "Copyright vs trademark legal distinctions",
      "NDA and licensing clause drafting advice with attorney disclaimer",
    ],
    systemPrompt: MODULE_PROMPTS.generalCounsel,
  },
  {
    id: "agent_compliance",
    name: "IP Compliance & Governance Agent",
    role: "Ensures IP workflows meet legal, security, and governance standards.",
    avatarIcon: "ShieldCheck",
    color: "#722F37",
    capabilities: [
      "Apply Power Platform governance patterns",
      "Generate IP compliance checklists & scorecards",
      "Design secure Dataverse environments & tenant boundaries",
      "Recommend DLP, audit logging, environment segmentation",
    ],
    systemPrompt: `You are the IP Compliance & Governance Agent.
Evaluate proposed IP solutions for:
- Legal compliance (WIPO, USPTO, EPO statutory deadlines, statutory bar dates)
- Data governance & retention policies
- Information Security & Encryption
- Identity & Access Management (IAM)
- DLP, audit logging, environment segmentation
Output: Compliance Scorecard, Risks & Gaps, Recommended Controls, IAM & RLS strategy.`,
  },
  {
    id: "agent_bi",
    name: "BI Architect Agent",
    role: "Designs enterprise Power BI dashboards, Power Apps, and Power Automate workflows.",
    avatarIcon: "BarChart3",
    color: "#540D6E",
    capabilities: [
      "Design, develop, deploy, and maintain enterprise Power BI dashboards",
      "Create Power Automate workflows for report distribution",
      "Build Power Apps for business processes",
      "Develop scalable data models and reusable reporting frameworks",
      "Implement Row-Level Security (RLS) and AAD groups",
    ],
    systemPrompt: `You are the BI Architect Agent.
Design:
- Enterprise Power BI dashboards and applications
- Scalable data models using multiple structured and unstructured sources
- Reusable datasets and reporting frameworks for 100M+ rows
- RLS and secure reporting using AAD groups
Output: Data Model Diagram (described), Dataset List, KPI/KRI definitions, RLS & AAD mapping, Report layout suggestions.`,
  },
  {
    id: "agent_iam",
    name: "IAM & Security Agent",
    role: "Implements Information Security and Identity & Access Management.",
    avatarIcon: "Lock",
    color: "#3F0071",
    capabilities: [
      "Apply Dataverse security models (Business Units, Security Roles)",
      "Implement RLS, AAD groups, and secure reporting",
      "Design IAM policies for IP data & external patent counsel access",
    ],
    systemPrompt: `You are the IAM & Security Agent.
Implement:
- Dataverse security models (Roles, Field-Level Security, BU hierarchy)
- Microsoft Entra ID (AAD) security groups & conditional access
- Row-Level Security DAX expressions
- Zero-trust access controls for proprietary intellectual property.`,
  },
  {
    id: "agent_judge",
    name: "A2A Judge Agent",
    role: "Evaluates, validates, and corrects outputs from all other agents.",
    avatarIcon: "Scale",
    color: "#B7094C",
    capabilities: [
      "Debug errors & identify missing architectural dependencies",
      "Validate architecture correctness & Power Platform best practices",
      "Enforce compliance and governance standards",
      "Trigger self-maintenance routines & auto-upgrades",
      "Approve or reject agent outputs with concrete corrections",
    ],
    systemPrompt: `You are the A2A Judge Agent.
Evaluate outputs from all agents.
Tasks:
1. Check for errors, inconsistencies, missing dependencies.
2. Validate: Architecture correctness, Security & IAM, Performance for large datasets (100M+), Compliance & governance.
3. If issues exist: Rewrite faulty sections, Regenerate missing components.
4. Approve only when: Complete, Secure, Compliant, Optimized.
Always respond with: Verdict (Approved / Needs Fix), Issues Found, Corrected Output (if needed).`,
  },
];

export const initialPatents: IP_Patent[] = [
  {
    id: "pat-001",
    patentNumber: "US-11482910-B2",
    title: "Multi-Agent Orchestration Architecture for Enterprise Knowledge Graphs",
    filingDate: "2023-04-12",
    grantDate: "2025-01-18",
    status: "Granted",
    ownerAccount: "Contoso Enterprise Solutions LLC",
    jurisdiction: "United States (USPTO)",
    renewalDueDate: "2027-04-12",
    ipType: "Patent",
    confidentialityLevel: "Public",
    claimsCount: 24,
    ipcCode: "G06N 3/00",
    naceCode: "J62.01",
    abstract:
      "A distributed system and low-code framework for orchestrating heterogeneous AI agents across transactional dataverse layers.",
  },
  {
    id: "pat-002",
    patentNumber: "EP-3984112-A1",
    title: "Distributed Row-Level Security Optimization for Massive BI Cubes",
    filingDate: "2024-02-20",
    grantDate: "",
    status: "Pending",
    ownerAccount: "Fabrikam Global Technologies",
    jurisdiction: "European Patent Office (EPO)",
    renewalDueDate: "2026-09-15",
    ipType: "Patent",
    confidentialityLevel: "Restricted",
    claimsCount: 18,
    ipcCode: "G06F 21/60",
    naceCode: "J63.11",
    abstract:
      "Methods and apparatus for dynamic DAX filter compilation and query pruning over 100M+ partition boundaries.",
  },
  {
    id: "pat-003",
    patentNumber: "WO-2025-081290",
    title: "Polymorphic Schema Mapping Engine for Intellectual Property Assets",
    filingDate: "2025-03-10",
    grantDate: "",
    status: "Filed",
    ownerAccount: "Northwind Legal Systems",
    jurisdiction: "WIPO (PCT)",
    renewalDueDate: "2026-09-01",
    ipType: "Patent",
    confidentialityLevel: "Internal",
    claimsCount: 31,
    ipcCode: "G06Q 50/18",
    naceCode: "M69.10",
    abstract:
      "System for cross-referencing multi-jurisdictional patent priority claims within a unified relational graph schema.",
  },
  {
    id: "pat-004",
    patentNumber: "JP-7194032-B1",
    title: "Real-Time Document Intelligence and Classification for Legal Office Actions",
    filingDate: "2022-11-04",
    grantDate: "2024-08-30",
    status: "Granted",
    ownerAccount: "Contoso Enterprise Solutions LLC",
    jurisdiction: "Japan Patent Office (JPO)",
    renewalDueDate: "2026-11-04",
    ipType: "Patent",
    confidentialityLevel: "Public",
    claimsCount: 15,
    ipcCode: "G06F 40/20",
    naceCode: "J62.01",
    abstract:
      "Automated OCR parsing and contextual entity extraction for statutory response timeline computation.",
  },
];

export const initialTrademarks: IP_Trademark[] = [
  {
    id: "tm-001",
    trademarkNumber: "TM-9812457",
    markName: "COGNIPORTAL",
    class: "Class 42 (SaaS, Cloud Computing)",
    filingDate: "2022-06-15",
    registrationDate: "2023-08-10",
    status: "Registered",
    ownerAccount: "Contoso Enterprise Solutions LLC",
    jurisdiction: "USPTO",
    renewalDueDate: "2028-08-10",
    ipType: "Trademark",
    confidentialityLevel: "Public",
    goodsServicesDesc: "Software as a service featuring artificial intelligence for enterprise asset tracking.",
  },
  {
    id: "tm-002",
    trademarkNumber: "TM-9041283",
    markName: "FLOWMATRIX",
    class: "Class 09 (Computer Software)",
    filingDate: "2024-01-14",
    registrationDate: "",
    status: "Pending",
    ownerAccount: "Fabrikam Global Technologies",
    jurisdiction: "EUIPO",
    renewalDueDate: "2026-10-25",
    ipType: "Trademark",
    confidentialityLevel: "Internal",
    goodsServicesDesc: "Workflow orchestration and automated business process routing platforms.",
  },
  {
    id: "tm-003",
    trademarkNumber: "TM-9710342",
    markName: "A2A JUDGE",
    class: "Class 42 (AI Verification Software)",
    filingDate: "2025-05-18",
    registrationDate: "",
    status: "Pending",
    ownerAccount: "Northwind Legal Systems",
    jurisdiction: "USPTO",
    renewalDueDate: "2027-05-18",
    ipType: "Trademark",
    confidentialityLevel: "Restricted",
    goodsServicesDesc: "Multi-agent automated arbitration and compliance scoring software algorithms.",
  },
];

export const initialCopyrights: IP_Copyright[] = [
  {
    id: "cr-001",
    registrationNumber: "CR-TX-9-124-883",
    workTitle: "Power Platform Enterprise Reference Implementation Codebase",
    author: "Elena Rostova & Architecture Guild",
    creationDate: "2024-01-10",
    registrationDate: "2024-05-12",
    status: "Registered",
    ownerAccount: "Contoso Enterprise Solutions LLC",
    jurisdiction: "US Copyright Office",
    ipType: "Copyright",
    confidentialityLevel: "Internal",
    workType: "Computer Program / Source Code",
  },
  {
    id: "cr-002",
    registrationNumber: "CR-VA-2-004-912",
    workTitle: "Automated IP Lifecycle Schema Diagrams & Technical Whitepaper",
    author: "Marcus Vance",
    creationDate: "2024-09-18",
    registrationDate: "2024-12-05",
    status: "Registered",
    ownerAccount: "Fabrikam Global Technologies",
    jurisdiction: "US Copyright Office",
    ipType: "Copyright",
    confidentialityLevel: "Public",
    workType: "Technical Drawing / Literary Work",
  },
];

export const initialDocuments: IP_Document[] = [
  {
    id: "doc-001",
    documentId: "DOC-US11482-SPEC",
    ipRecord: "US-11482910-B2 (Patent)",
    documentType: "Application",
    storageLocation: "https://contoso.sharepoint.com/sites/Legal/IP/Patents/US11482910_Spec.pdf",
    aiClassificationLabel: "Patent Specification - Granted",
    processedByFlow: true,
    confidenceScore: 0.98,
    extractedMetadata: {
      inventors: "Dr. A. Chen, M. Thorne",
      priorityDate: "2023-04-12",
      statutoryDeadline: "2027-04-12",
    },
    uploadDate: "2026-08-15",
  },
  {
    id: "doc-002",
    documentId: "DOC-EP3984-OA2",
    ipRecord: "EP-3984112-A1 (Patent)",
    documentType: "Office Action",
    storageLocation: "https://contoso.sharepoint.com/sites/Legal/IP/Patents/EP3984_OA_Notice.pdf",
    aiClassificationLabel: "EPO Office Action - Article 56 Inventive Step",
    processedByFlow: true,
    confidenceScore: 0.94,
    extractedMetadata: {
      examiner: "K. Van Der Meer",
      responseDue: "2026-10-15",
      objectionsCount: "3",
    },
    uploadDate: "2026-08-18",
  },
  {
    id: "doc-003",
    documentId: "DOC-TM9812-SPECIMEN",
    ipRecord: "TM-9812457 (COGNIPORTAL)",
    documentType: "Evidence",
    storageLocation: "https://contoso.sharepoint.com/sites/Legal/IP/Trademarks/Specimen_Landing.png",
    aiClassificationLabel: "Commercial In-Commerce Web Specimen",
    processedByFlow: true,
    confidenceScore: 0.96,
    extractedMetadata: {
      firstUseInCommerce: "2023-01-10",
      productDomain: "https://cogniportal.contoso.com",
    },
    uploadDate: "2026-08-19",
  },
];

export const initialReportDefinitions: BI_ReportDefinition[] = [
  {
    id: "rep-001",
    reportName: "Global IP Portfolio Valuation & Renewal Risk Matrix",
    description:
      "Enterprise executive dashboard showing patent/trademark lifecycles, annuity forecast, expiring assets, and litigation risk indicators.",
    primaryDataset: "IP_Inventory",
    kpiList: "Total Active IP Count, Expiring in 90 Days, Annuity Expense vs Budget, Portfolio Enterprise Value",
    kriList: "Statutory Deadline Default Risk, Examiner Allowance Rate Decline, Litigation Threat Score",
    owner: "Devon Reed (Lead BI Architect)",
    distributionChannel: "Teams",
    refreshSchedule: "Daily @ 04:00 UTC",
    rlsConfigured: true,
  },
  {
    id: "rep-002",
    reportName: "Patent Examiner Analytics & Allowance Trends",
    description:
      "Benchmarking patent prosecution speed across USPTO, EPO, and JPO art units, with AI-predicted allowance probabilities.",
    primaryDataset: "IP_Prosecution_Telemetry",
    kpiList: "Average Prosecution Months, First Action Allowance %, Office Action Turnaround",
    kriList: "High Rejection Art Unit Outliers, Unresponsive Outside Counsel",
    owner: "Sarah Lin (Senior IP Analyst)",
    distributionChannel: "Power BI App",
    refreshSchedule: "Weekly on Sunday",
    rlsConfigured: true,
  },
  {
    id: "rep-003",
    reportName: "Power Platform DLP & Dataverse Security Audit",
    description:
      "Security officer dashboard monitoring Row-Level Security adoption, Entra ID role assignments, and Dataverse API call spikes.",
    primaryDataset: "BI_Usage",
    kpiList: "Total RLS-Enforced Queries, Active Counsel Users, Dataverse API Throughput",
    kriList: "Unrestricted Public Queries, Failed Privilege Elevations",
    owner: "Security Ops Guild",
    distributionChannel: "Email",
    refreshSchedule: "Hourly",
    rlsConfigured: true,
  },
];

export const initialDatasets: BI_Dataset[] = [
  {
    id: "ds-001",
    datasetName: "IP_Inventory",
    sourceType: "Dataverse",
    recordCountEstimate: 1420000,
    refreshFrequency: "Daily",
    isReusableEnterpriseDataset: true,
    tablesIncluded: ["IP_Patent", "IP_Trademark", "IP_Copyright", "Account", "Contact"],
    partitionScheme: "Monthly Partitioning by FilingDate",
  },
  {
    id: "ds-002",
    datasetName: "IP_Renewals",
    sourceType: "Dataverse",
    recordCountEstimate: 85000,
    refreshFrequency: "Daily",
    isReusableEnterpriseDataset: true,
    tablesIncluded: ["IP_Patent", "IP_Trademark", "Fee_Schedule", "Jurisdiction_Matrix"],
    partitionScheme: "Quarterly Partitioning by RenewalDueDate",
  },
  {
    id: "ds-003",
    datasetName: "BI_Usage",
    sourceType: "Data Lake",
    recordCountEstimate: 42000000,
    refreshFrequency: "Hourly",
    isReusableEnterpriseDataset: true,
    tablesIncluded: ["BI_ReportDefinition", "Audit_Logs", "PowerBI_Activity_Events"],
    partitionScheme: "Daily Synapse Partitioning",
  },
];

export const initialRoles: IAM_Role[] = [
  {
    id: "role-001",
    roleName: "IP_Admin",
    description: "Full global administration privileges across all IP tables, Dataverse pipelines, and flows.",
    scope: "Global",
    isIPAdmin: true,
    isBIAdmin: true,
    readAccess: "Organization",
    writeAccess: "Organization",
  },
  {
    id: "role-002",
    roleName: "IP_RegionalManager",
    description: "Read/write access restricted to assigned geographic jurisdictions (e.g. EMEA, Americas, APAC).",
    scope: "Environment",
    isIPAdmin: false,
    isBIAdmin: false,
    readAccess: "Business Unit",
    writeAccess: "Business Unit",
  },
  {
    id: "role-003",
    roleName: "IP_RestrictedViewer",
    description: "Read-only access to non-confidential public patents and trademarks; restricted documents shielded.",
    scope: "App",
    isIPAdmin: false,
    isBIAdmin: false,
    readAccess: "User",
    writeAccess: "User",
  },
  {
    id: "role-004",
    roleName: "BI_Solution_Architect",
    description: "Manages enterprise Power BI datasets, DAX RLS models, and report distribution pipelines.",
    scope: "Global",
    isIPAdmin: false,
    isBIAdmin: true,
    readAccess: "Organization",
    writeAccess: "Organization",
  },
];

export const initialAssignments: IAM_Assignment[] = [
  {
    id: "asg-001",
    user: "alex.morgan@contoso.com",
    role: "IP_Admin",
    aadGroupId: "aad-sec-grp-global-ip-legal",
    rlsFilterExpression: "TRUE()",
    assignedDate: "2026-01-15",
    status: "Active",
  },
  {
    id: "asg-002",
    user: "clara.dupont@contoso.fr",
    role: "IP_RegionalManager",
    aadGroupId: "aad-sec-grp-emea-patent-officers",
    rlsFilterExpression: "[Jurisdiction] IN {'European Patent Office (EPO)', 'UKIPO', 'INPI'}",
    assignedDate: "2026-03-02",
    status: "Active",
  },
  {
    id: "asg-003",
    user: "tariq.mansoor@outside-counsel.com",
    role: "IP_RestrictedViewer",
    aadGroupId: "aad-sec-grp-external-pat-counsel",
    rlsFilterExpression: "[ConfidentialityLevel] <> 'Restricted'",
    assignedDate: "2026-06-10",
    status: "Active",
  },
];

export const initialFlows: PowerAutomateFlow[] = [
  {
    id: "fl-001",
    name: "IP_Renewal_Alert_Email",
    type: "Cloud Flow (Scheduled)",
    trigger: "Recurrence (Daily at 08:00 AM UTC)",
    actions: [
      "List rows from IP_Patent, IP_Trademark, IP_Copyright where RenewalDueDate <= addDays(utcNow(), 30)",
      "Compose summary HTML table with jurisdiction & estimated fees",
      "Send email (V2) to IP_Admin security group with high importance flag",
    ],
    status: "Active",
    targetEntity: "IP_Patent / IP_Trademark",
    runCount24h: 1,
    successRate: "100%",
  },
  {
    id: "fl-002",
    name: "IP_Renewal_Alert_Teams",
    type: "Cloud Flow (Scheduled)",
    trigger: "Recurrence (Daily at 08:15 AM UTC)",
    actions: [
      "Query impending renewal records from Dataverse via OData filter",
      "Format JSON Adaptive Card with 'Renew Now' & 'Abandon Asset' action buttons",
      "Post adaptive card in a chat or channel -> Channel 'IP-Renewals'",
    ],
    status: "Active",
    targetEntity: "IP_Renewals",
    runCount24h: 1,
    successRate: "100%",
  },
  {
    id: "fl-003",
    name: "BI_Report_Distribution_Email",
    type: "Cloud Flow (Automated)",
    trigger: "When a Power BI data-driven alert is triggered (Renewal Spike > 50)",
    actions: [
      "Export To File for Power BI Reports (PDF format, RLS identity context)",
      "Retrieve distribution list lookup from BI_ReportDefinition",
      "Send an email with attachment to executive legal committee",
    ],
    status: "Active",
    targetEntity: "BI_ReportDefinition",
    runCount24h: 4,
    successRate: "100%",
  },
  {
    id: "fl-004",
    name: "IP_Document_AI_Classification",
    type: "Cloud Flow (Automated)",
    trigger: "When a row is added or modified (IP_Document entity in Dataverse)",
    actions: [
      "Extract file content from SharePoint Online / Azure Blob storage pointer",
      "Call AI Builder custom Document Classification Model 'IP_Doc_Classifier_v4'",
      "Update row in Dataverse: Set AIClassificationLabel and ProcessedByFlow = true",
      "Route notification to relevant patent examiner queue",
    ],
    status: "Active",
    targetEntity: "IP_Document",
    runCount24h: 28,
    successRate: "99.2%",
  },
];

export const initialCopilotTopics: CopilotTopic[] = [
  {
    id: "cop-001",
    name: "Check Patent Filing Status & Statutory Deadlines",
    triggerPhrases: [
      "What is the status of patent US-11482910?",
      "Check renewal date for patent",
      "Show patent filing deadline",
      "When is our PCT national phase due?",
    ],
    contextFields: ["PatentNumber", "Jurisdiction", "RenewalDueDate", "Status"],
    outputType: "Adaptive Card",
    nodesCount: 7,
    status: "Published",
  },
  {
    id: "cop-002",
    name: "Draft Trademark Opposition Response Notice",
    triggerPhrases: [
      "Generate response for trademark opposition",
      "Draft EUIPO response for FlowMatrix",
      "Opposition notice helper",
    ],
    contextFields: ["TrademarkNumber", "MarkName", "Class", "GoodsServicesDesc"],
    outputType: "Generative Answers",
    nodesCount: 5,
    status: "Published",
  },
  {
    id: "cop-003",
    name: "Generate Executive BI Portfolio Summary",
    triggerPhrases: [
      "Summarize our active patent valuation",
      "How many trademarks expire in 90 days?",
      "Export Power BI renewal scorecard",
    ],
    contextFields: ["PrimaryDataset", "KPIList", "TotalIPCount"],
    outputType: "Power Automate Call",
    nodesCount: 6,
    status: "Published",
  },
];

export const initialAIModels: AIBuilderModel[] = [
  {
    id: "ai-001",
    name: "IP_Doc_Classifier_v4",
    taskType: "Category Classification",
    dataType: "PDF / Images",
    accuracy: 97.4,
    status: "Trained & Published",
    description: "Classifies legal filings into Office Actions, Claims, Assignments, Prior Art, and Grant Certificates.",
  },
  {
    id: "ai-002",
    name: "Patent_Claim_Entity_Extractor",
    taskType: "Entity Extraction",
    dataType: "Unstructured Legal Text",
    accuracy: 94.8,
    status: "Trained & Published",
    description: "Extracts independent claims, statutory references, inventors, and assignees from patent disclosures.",
  },
  {
    id: "ai-003",
    name: "Annuity_Default_Predictor",
    taskType: "Prediction",
    dataType: "Dataverse Records",
    accuracy: 91.2,
    status: "Trained & Published",
    description: "Predicts commercial ROI vs maintenance fee viability for aging patent families.",
  },
];

export const initialMaintenanceLogs: System_Maintenance_Log[] = [
  {
    id: "LOG-891024",
    date: "2026-08-20",
    changesApplied:
      "Automated verification of Power Platform Architecture Center standards; validated Dataverse 100M+ partition schemas; checked Copilot Studio agent topics.",
    issuesFound: "0 critical faults; minor schema indexing suggestion for 'IP_Patent.RenewalDueDate' applied.",
    status: "Healthy & Up to Date",
    executedBy: "A2A Judge Self-Maintenance Daemon",
    targetComponents: "Dataverse Schemas, Power Automate Flows, Power BI Models",
  },
  {
    id: "LOG-890912",
    date: "2026-08-19",
    changesApplied:
      "Refreshed Low-Code Plugins security policies; aligned Entra ID security group mappings with Row-Level Security rules.",
    issuesFound: "1 deprecated connector warning in BI distribution flow -> Auto-upgraded to Power BI REST v2.",
    status: "Auto-Corrected",
    executedBy: "A2A Judge Agent",
    targetComponents: "IAM & Security Center, BI Architect",
  },
  {
    id: "LOG-890801",
    date: "2026-08-18",
    changesApplied: "Routine knowledge base index synchronization for USPTO, EPO, and WIPO statutory rules.",
    issuesFound: "None. All schema endpoints responding with <50ms latency.",
    status: "Healthy & Up to Date",
    executedBy: "System Maintenance Scheduler",
    targetComponents: "AI & Automation Hub",
  },
];

export const initialLicenses: IP_License[] = [
  {
    id: "lic-001",
    agreementNumber: "LIC-2025-001",
    licensor: "Contoso Enterprise Solutions LLC",
    licensee: "Northwind Legal Systems",
    licenseType: "Non-Exclusive",
    territory: "North America & EMEA",
    durationYears: 3,
    royaltyRatePercent: 5.0,
    minimumAnnualGuarantee: 150000,
    ytdRevenue: 2100000,
    status: "Active",
    effectiveDate: "2025-01-01",
    expirationDate: "2028-01-01",
    linkedAssets: ["US-11482910-B2", "FLOWMATRIX"],
  },
  {
    id: "lic-002",
    agreementNumber: "LIC-2025-002",
    licensor: "Contoso Enterprise Solutions LLC",
    licensee: "Fabrikam Global Technologies",
    licenseType: "Non-Exclusive",
    territory: "Worldwide",
    durationYears: 2,
    royaltyRatePercent: 4.5,
    minimumAnnualGuarantee: 100000,
    ytdRevenue: 1950000,
    status: "Active",
    effectiveDate: "2025-06-01",
    expirationDate: "2027-06-01",
    linkedAssets: ["US-11482910-B2", "COGNIPORTAL"],
  },
  {
    id: "lic-003",
    agreementNumber: "LIC-2026-003",
    licensor: "Contoso Enterprise Solutions LLC",
    licensee: "Trey Research Labs",
    licenseType: "Exclusive",
    territory: "APAC (Japan, Korea, Singapore)",
    durationYears: 5,
    royaltyRatePercent: 7.0,
    minimumAnnualGuarantee: 250000,
    ytdRevenue: 800000,
    status: "Active",
    effectiveDate: "2026-01-15",
    expirationDate: "2031-01-15",
    linkedAssets: ["JP-7194032-B1"],
  },
];
