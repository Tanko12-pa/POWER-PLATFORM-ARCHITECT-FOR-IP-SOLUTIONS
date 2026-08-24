export type NavTab =
  | "ip_architecture"
  | "compliance_governance"
  | "ai_automation"
  | "copilot_studio"
  | "dataverse_schema"
  | "flow_automation"
  | "ip_document_intel"
  | "bi_dashboard"
  | "iam_security"
  | "system_maintenance"
  | "subscription_billing";

export type AgentRole =
  | "Power Platform Architect for IP Solutions"
  | "IP Solution Architect Agent"
  | "IP Compliance & Governance Agent"
  | "IP Automation & Intelligence Agent"
  | "BI Architect Agent"
  | "IAM & Security Agent"
  | "A2A Judge Agent";

export interface AgentInfo {
  id: string;
  name: AgentRole;
  role: string;
  avatarIcon: string;
  color: string;
  capabilities: string[];
  systemPrompt: string;
}

export interface IP_Patent {
  id: string;
  patentNumber: string;
  title: string;
  filingDate: string;
  grantDate: string;
  status: "Filed" | "Pending" | "Granted" | "Expired";
  ownerAccount: string;
  jurisdiction: string;
  renewalDueDate: string;
  ipType: "Patent";
  confidentialityLevel: "Public" | "Internal" | "Restricted";
  claimsCount?: number;
  abstract?: string;
  ipcCode?: string;
  naceCode?: string;
}

export interface IP_Trademark {
  id: string;
  trademarkNumber: string;
  markName: string;
  class: string;
  filingDate: string;
  registrationDate: string;
  status: "Pending" | "Registered" | "Renewed" | "Opposed" | "Expired";
  ownerAccount: string;
  jurisdiction: string;
  renewalDueDate: string;
  ipType: "Trademark";
  confidentialityLevel: "Public" | "Internal" | "Restricted";
  goodsServicesDesc?: string;
}

export interface IP_Copyright {
  id: string;
  registrationNumber: string;
  workTitle: string;
  author: string;
  creationDate: string;
  registrationDate: string;
  status: "Registered" | "Pending" | "Renewed" | "Expired";
  ownerAccount: string;
  jurisdiction: string;
  ipType: "Copyright";
  confidentialityLevel: "Public" | "Internal" | "Restricted";
  workType?: string;
}

export interface IP_License {
  id: string;
  agreementNumber: string;
  licensor: string;
  licensee: string;
  licenseType: "Exclusive" | "Non-Exclusive" | "Sole";
  territory: string;
  durationYears: number;
  royaltyRatePercent: number;
  minimumAnnualGuarantee: number;
  ytdRevenue: number;
  status: "Active" | "Pending Signature" | "Under Audit" | "Expired";
  effectiveDate: string;
  expirationDate: string;
  linkedAssets: string[];
}

export interface PatentInterviewData {
  title: string;
  field: string;
  problem: string;
  features: string;
  embodiments: string;
}

export interface TrademarkClearanceData {
  markName: string;
  classes: string;
  goodsServices: string;
}

export interface LicensingAgreementData {
  licensor: string;
  licensee: string;
  licenseType: "Exclusive" | "Non-Exclusive";
  territory: string;
  durationYears: number;
  royaltyRate: number;
  minimumGuarantee: number;
}

export interface IP_Alert {
  id: string;
  title: string;
  category: "Patent Expiry" | "Trademark Renewal" | "Licensing Milestone" | "Statutory Bar";
  severity: "Critical" | "High" | "Warning" | "Scheduled";
  assetId: string;
  assetTitle: string;
  jurisdiction: string;
  deadlineDate: string;
  daysRemaining: number;
  estimatedCostUSD: number;
  assignee: string;
  status: "Active" | "Acknowledged" | "Snoozed" | "Resolved";
  recommendedAction: string;
  flowTriggerName?: string;
}

export interface PriorArtMatch {
  id: string;
  patentNumber: string;
  title: string;
  assignee: string;
  jurisdiction: string;
  filingDate: string;
  similarityScore: number;
  conflictRisk: "High Risk Conflict" | "Moderate Overlap" | "Low Conflict / Differentiable";
  matchingClaims: string[];
  differentiatingFactors: string[];
  diagramOverlap: string;
  abstract: string;
}

export interface IP_Document {
  id: string;
  documentId: string;
  ipRecord: string; // Polymorphic lookup (Patent/Trademark/Copyright)
  documentType: "Application" | "Office Action" | "Contract" | "Evidence" | "Prior Art";
  storageLocation: string;
  aiClassificationLabel: string;
  processedByFlow: boolean;
  confidenceScore?: number;
  extractedMetadata?: Record<string, string>;
  uploadDate: string;
}

export interface BI_ReportDefinition {
  id: string;
  reportName: string;
  description: string;
  primaryDataset: string;
  kpiList: string;
  kriList: string;
  owner: string;
  distributionChannel: "Email" | "Teams" | "Portal" | "Power BI App";
  refreshSchedule: string;
  rlsConfigured: boolean;
}

export interface BI_Dataset {
  id: string;
  datasetName: string;
  sourceType: "Dataverse" | "SQL" | "Data Lake" | "API" | "Synapse";
  recordCountEstimate: number;
  refreshFrequency: "Hourly" | "Daily" | "Weekly";
  isReusableEnterpriseDataset: boolean;
  tablesIncluded: string[];
  partitionScheme?: string;
}

export interface IAM_Role {
  id: string;
  roleName: string;
  description: string;
  scope: "Global" | "Environment" | "App";
  isIPAdmin: boolean;
  isBIAdmin: boolean;
  readAccess: "User" | "Business Unit" | "Parent-Child" | "Organization";
  writeAccess: "User" | "Business Unit" | "Parent-Child" | "Organization";
}

export interface IAM_Assignment {
  id: string;
  user: string;
  role: string;
  aadGroupId: string;
  rlsFilterExpression: string;
  assignedDate: string;
  status: "Active" | "Pending Review" | "Revoked";
}

export interface System_Maintenance_Log {
  id: string;
  date: string;
  changesApplied: string;
  issuesFound: string;
  status: "Healthy & Up to Date" | "Auto-Corrected" | "Pending Approval" | "Degraded";
  executedBy: string;
  targetComponents?: string;
}

export interface PowerAutomateFlow {
  id: string;
  name: string;
  type: "Cloud Flow (Automated)" | "Cloud Flow (Scheduled)" | "Instant Flow" | "Desktop Flow (RPA)";
  trigger: string;
  actions: string[];
  status: "Active" | "Draft" | "Testing" | "Paused";
  targetEntity: string;
  runCount24h: number;
  successRate: string;
}

export interface CopilotTopic {
  id: string;
  name: string;
  triggerPhrases: string[];
  contextFields: string[];
  outputType: "Adaptive Card" | "Text" | "Power Automate Call" | "Generative Answers";
  nodesCount: number;
  status: "Published" | "Testing" | "Draft";
}

export interface AIBuilderModel {
  id: string;
  name: string;
  taskType: "Document Processing" | "Entity Extraction" | "Category Classification" | "Sentiment Analysis" | "Prediction";
  dataType: "PDF / Images" | "Unstructured Legal Text" | "Dataverse Records" | "Emails / Teams Messages";
  accuracy: number;
  status: "Trained & Published" | "Draft" | "Training";
  description: string;
}

export interface AgentDeliberationResult {
  id: string;
  timestamp: string;
  topic: string;
  architectOutput: string;
  complianceOutput: string;
  automationOutput: string;
  biOutput: string;
  iamOutput: string;
  judgeVerdict: "APPROVED" | "NEEDS_FIX";
  judgeScore: number;
  judgeIssues: string[];
  judgeCorrection: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  agentRole?: AgentRole;
  modelUsed?: string;
  thinkingUsed?: boolean;
}

export interface DataverseRecordVersion {
  versionId: string;
  recordId: string;
  recordIdentifier: string; // e.g. "US-11849201-B2" or "TM-9928192"
  recordTitle: string;
  entityType: "patents" | "trademarks" | "copyrights";
  versionNumber: number;
  timestamp: string;
  author: string;
  changeSummary: string;
  actionType?: "CREATE" | "UPDATE" | "REVERT" | "DELETE";
  ipCategory?: string;
  snapshot: IP_Patent | IP_Trademark | IP_Copyright;
  changedFields?: {
    fieldName: string;
    oldValue: string;
    newValue: string;
  }[];
  isCurrent?: boolean;
}

export type SubscriptionPlanType = "trial" | "monthly" | "yearly" | "expired";

export interface BillingEmailAlertSettings {
  billingEmail: string;
  notifyTrialExpiring: boolean;
  notifyBeforeRenewal: boolean;
  renewalNoticeDays: 1 | 3 | 7;
  notifyOnPaymentSuccess: boolean;
  notifyOnSubscriptionChange: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  role: "IP Innovator" | "Patent Attorney" | "Enterprise Counsel" | "Admin";
  company?: string;
  trialStartDate: string;
  trialEndDate: string;
  isTrialActive: boolean;
  trialDaysRemaining: number;
  subscriptionPlan: SubscriptionPlanType;
  subscriptionStatus: "TRIAL_ACTIVE" | "TRIAL_EXPIRED" | "ACTIVE_PAID" | "CANCELLED" | "PENDING";
  paypalSubscriptionId?: string;
  paypalPlanId?: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  lastPaymentDate?: string;
  lastPaymentAmount?: number;
  autoRenew?: boolean;
  emailAlertSettings?: BillingEmailAlertSettings;
}

export interface PayPalConfig {
  clientId: string;
  environment: "sandbox" | "production";
  monthlyPlanId: string; // P-78A85208W9117111KNKES3FI ($19.99/mo)
  yearlyPlanId: string;  // P-3FR632831K4161824NKEVE7Y ($199.99/yr)
  currency: string;
}

export interface BillingInvoice {
  id: string;
  invoiceNumber: string;
  date: string;
  planName: "7-Day Free Trial" | "Monthly Pro ($19.99/mo)" | "Yearly Enterprise ($199.99/yr)";
  planType: SubscriptionPlanType;
  amountUSD: number;
  status: "Paid" | "Trial" | "Refunded" | "Pending";
  paypalTransactionId?: string;
  paymentMethod: "PayPal Subscription" | "Credit/Debit Card via PayPal" | "Free Trial Access";
  receiptUrl?: string;
}
