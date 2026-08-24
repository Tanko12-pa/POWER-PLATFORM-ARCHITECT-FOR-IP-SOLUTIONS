import { UserAccount, BillingInvoice, PayPalConfig, SubscriptionPlanType, BillingEmailAlertSettings } from "../types";
import { jsPDF } from "jspdf";

/**
 * PayPal Webhook Event Interface Definition
 * Follows official PayPal Webhooks v1/v2 schema specifications
 */
export interface PayPalWebhookResource {
  id: string;
  status?: string;
  status_update_time?: string;
  plan_id?: string;
  start_time?: string;
  quantity?: string;
  subscriber?: {
    email_address?: string;
    name?: {
      given_name?: string;
      surname?: string;
    };
    payer_id?: string;
  };
  billing_info?: {
    next_billing_time?: string;
    last_payment?: {
      amount?: {
        currency_code?: string;
        value?: string;
      };
      time?: string;
    };
    outstanding_balance?: {
      currency_code?: string;
      value?: string;
    };
  };
  amount?: {
    total?: string;
    currency?: string;
  };
  custom_id?: string;
  create_time?: string;
  update_time?: string;
  links?: Array<{ href: string; rel: string; method: string }>;
}

export interface PayPalWebhookEvent {
  id: string;
  event_version?: string;
  create_time: string;
  resource_type: string;
  event_type:
    | "BILLING.SUBSCRIPTION.CREATED"
    | "BILLING.SUBSCRIPTION.ACTIVATED"
    | "BILLING.SUBSCRIPTION.UPDATED"
    | "BILLING.SUBSCRIPTION.EXPIRED"
    | "BILLING.SUBSCRIPTION.CANCELLED"
    | "BILLING.SUBSCRIPTION.SUSPENDED"
    | "PAYMENT.SALE.COMPLETED"
    | "PAYMENT.SALE.DENIED"
    | "PAYMENT.SALE.REFUNDED"
    | string;
  summary: string;
  resource: PayPalWebhookResource;
}

export interface TrialCalculationResult {
  registrationDate: Date;
  expirationDate: Date;
  now: Date;
  totalDays: number;
  remainingMs: number;
  remainingDays: number;
  remainingHours: number;
  remainingMinutes: number;
  remainingSeconds: number;
  percentElapsed: number;
  percentRemaining: number;
  isExpired: boolean;
  formattedCountdown: string;
  statusBadge: "ACTIVE" | "EXPIRING_SOON" | "EXPIRED";
}

export interface WebhookProcessingResult {
  success: boolean;
  eventType: string;
  userEmail?: string;
  updatedUser?: Partial<UserAccount>;
  newInvoice?: BillingInvoice;
  actionTaken: string;
  timestamp: string;
}

/**
 * 1. Precision 7-Day Free Trial Countdown and Progress Calculator
 * Calculates exact remaining days, hours, minutes, and seconds from registration date.
 */
export function calculateTrialRemaining(
  registrationDateInput: string | Date | undefined | null,
  totalTrialDays: number = 7
): TrialCalculationResult {
  const now = new Date();
  
  let regDate: Date;
  if (!registrationDateInput) {
    regDate = new Date();
  } else if (typeof registrationDateInput === "string") {
    regDate = new Date(registrationDateInput);
    if (isNaN(regDate.getTime())) {
      regDate = new Date();
    }
  } else {
    regDate = registrationDateInput;
  }

  const totalTrialMs = totalTrialDays * 24 * 60 * 60 * 1000;
  const expirationDate = new Date(regDate.getTime() + totalTrialMs);
  const remainingMs = Math.max(0, expirationDate.getTime() - now.getTime());
  const elapsedMs = Math.min(totalTrialMs, Math.max(0, now.getTime() - regDate.getTime()));

  const isExpired = remainingMs <= 0;

  const remainingSeconds = Math.floor((remainingMs / 1000) % 60);
  const remainingMinutes = Math.floor((remainingMs / (1000 * 60)) % 60);
  const remainingHours = Math.floor((remainingMs / (1000 * 60 * 60)) % 24);
  const remainingDays = Math.floor(remainingMs / (1000 * 60 * 60 * 24));

  const percentElapsed = Math.min(100, Math.max(0, Math.round((elapsedMs / totalTrialMs) * 100)));
  const percentRemaining = Math.max(0, 100 - percentElapsed);

  let statusBadge: "ACTIVE" | "EXPIRING_SOON" | "EXPIRED" = "ACTIVE";
  if (isExpired) {
    statusBadge = "EXPIRED";
  } else if (remainingDays <= 2) {
    statusBadge = "EXPIRING_SOON";
  }

  const formattedCountdown = isExpired
    ? "Trial Expired"
    : `${remainingDays}d ${remainingHours}h ${remainingMinutes}m ${remainingSeconds}s`;

  return {
    registrationDate: regDate,
    expirationDate,
    now,
    totalDays: totalTrialDays,
    remainingMs,
    remainingDays,
    remainingHours,
    remainingMinutes,
    remainingSeconds,
    percentElapsed,
    percentRemaining,
    isExpired,
    formattedCountdown,
    statusBadge,
  };
}

/**
 * 2. Webhook Event Processor: Processes incoming PayPal webhook payloads and generates state updates.
 * Can be used in client simulated events or server endpoint dispatchers.
 */
export function processPayPalWebhookEvent(
  event: PayPalWebhookEvent,
  existingUser?: UserAccount
): WebhookProcessingResult {
  const eventType = event.event_type;
  const resource = event.resource || ({} as PayPalWebhookResource);
  const userEmail = resource.subscriber?.email_address || existingUser?.email || "akindewum@gmail.com";
  const subId = resource.id;

  const now = new Date();
  let actionTaken = `Processed PayPal event: ${eventType}`;
  let updatedUser: Partial<UserAccount> | undefined;
  let newInvoice: BillingInvoice | undefined;

  switch (eventType) {
    case "BILLING.SUBSCRIPTION.ACTIVATED": {
      const isYearly = resource.plan_id?.includes("3FR632831") || false;
      const planType: SubscriptionPlanType = isYearly ? "yearly" : "monthly";
      const periodDays = isYearly ? 365 : 30;
      const periodEnd = new Date(now.getTime() + periodDays * 24 * 60 * 60 * 1000);

      updatedUser = {
        subscriptionStatus: "ACTIVE_PAID",
        subscriptionPlan: planType,
        paypalSubscriptionId: subId,
        paypalPlanId: resource.plan_id,
        currentPeriodStart: now.toISOString(),
        currentPeriodEnd: periodEnd.toISOString(),
        lastPaymentDate: now.toISOString(),
        lastPaymentAmount: isYearly ? 199.99 : 19.99,
        autoRenew: true,
        isTrialActive: false,
      };

      newInvoice = {
        id: `inv_webhook_${Math.random().toString(36).substring(2, 9)}`,
        invoiceNumber: `INV-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: now.toISOString().split("T")[0],
        planName: isYearly ? "Yearly Enterprise ($199.99/yr)" : "Monthly Pro ($19.99/mo)",
        planType,
        amountUSD: isYearly ? 199.99 : 19.99,
        status: "Paid",
        paypalTransactionId: subId,
        paymentMethod: "PayPal Subscription",
      };

      actionTaken = `Activated ${planType} subscription for ${userEmail} with Subscription ID ${subId}`;
      break;
    }

    case "PAYMENT.SALE.COMPLETED": {
      const amountVal = parseFloat(resource.amount?.total || "19.99") || 19.99;
      const isYearly = amountVal > 50;
      const planType: SubscriptionPlanType = isYearly ? "yearly" : "monthly";
      const periodDays = isYearly ? 365 : 30;

      updatedUser = {
        subscriptionStatus: "ACTIVE_PAID",
        subscriptionPlan: planType,
        lastPaymentDate: now.toISOString(),
        lastPaymentAmount: amountVal,
        currentPeriodEnd: new Date(now.getTime() + periodDays * 24 * 60 * 60 * 1000).toISOString(),
        autoRenew: true,
      };

      newInvoice = {
        id: `inv_sale_${Math.random().toString(36).substring(2, 9)}`,
        invoiceNumber: `INV-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: now.toISOString().split("T")[0],
        planName: isYearly ? "Yearly Enterprise ($199.99/yr)" : "Monthly Pro ($19.99/mo)",
        planType,
        amountUSD: amountVal,
        status: "Paid",
        paypalTransactionId: resource.id,
        paymentMethod: "PayPal Subscription",
      };

      actionTaken = `Recorded renewal payment of $${amountVal} USD for ${userEmail}`;
      break;
    }

    case "BILLING.SUBSCRIPTION.CANCELLED": {
      updatedUser = {
        subscriptionStatus: "CANCELLED",
        autoRenew: false,
      };
      actionTaken = `Subscription ${subId} cancelled for ${userEmail}. Auto-renewal set to false.`;
      break;
    }

    case "BILLING.SUBSCRIPTION.SUSPENDED": {
      updatedUser = {
        subscriptionStatus: "PENDING",
        autoRenew: false,
      };
      actionTaken = `Subscription ${subId} suspended for ${userEmail} due to payment issue.`;
      break;
    }

    case "BILLING.SUBSCRIPTION.EXPIRED": {
      updatedUser = {
        subscriptionStatus: "TRIAL_EXPIRED",
        subscriptionPlan: "expired",
        autoRenew: false,
        isTrialActive: false,
      };
      actionTaken = `Subscription ${subId} expired for ${userEmail}.`;
      break;
    }

    default:
      actionTaken = `Received unhandled webhook event type: ${eventType}`;
      break;
  }

  return {
    success: true,
    eventType,
    userEmail,
    updatedUser,
    newInvoice,
    actionTaken,
    timestamp: now.toISOString(),
  };
}

/**
 * 3. Client-Side API Helper: Toggle Auto-Renewal for active user
 */
export async function toggleAutoRenewal(
  userEmail: string,
  autoRenew: boolean
): Promise<{ success: boolean; user: UserAccount; message: string }> {
  const response = await fetch("/api/subscription/toggle-autorenew", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userEmail, autoRenew }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to update auto-renewal state (${response.status})`);
  }

  return response.json();
}

/**
 * 4. Client-Side API Helper: Verify and activate PayPal subscription
 */
export async function verifyPayPalSubscription(params: {
  subscriptionId: string;
  planType: "monthly" | "yearly";
  userEmail: string;
  transactionDetails?: any;
}): Promise<{ message: string; user: UserAccount; invoice: BillingInvoice }> {
  const response = await fetch("/api/paypal/verify-subscription", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Subscription verification failed (${response.status})`);
  }

  return response.json();
}

/**
 * 5. Client-Side API Helper: Fetch PayPal Configuration
 */
export async function fetchPayPalConfig(): Promise<PayPalConfig & { productId?: string; webhookUrl?: string }> {
  const response = await fetch("/api/paypal/config");
  if (!response.ok) {
    throw new Error(`Failed to fetch PayPal config (${response.status})`);
  }
  return response.json();
}

/**
 * 6. Client-Side API Helper: Fetch Current User Profile & Invoices
 */
export async function fetchUserProfile(
  email?: string
): Promise<{ user: UserAccount; invoices: BillingInvoice[] }> {
  const url = email ? `/api/auth/me?email=${encodeURIComponent(email)}` : "/api/auth/me";
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch user billing profile (${response.status})`);
  }
  return response.json();
}

/**
 * 7. Client-Side Webhook Trigger Simulation (for developer testing in UI)
 */
export async function triggerWebhookSimulation(
  eventType: string,
  userEmail: string,
  planType: "monthly" | "yearly" = "monthly"
): Promise<WebhookProcessingResult> {
  const planId =
    planType === "monthly" ? "P-78A85208W9117111KNKES3FI" : "P-3FR632831K4161824NKEVE7Y";
  const subId = `I-SUB-SIM-${Date.now().toString().slice(-6)}`;

  const mockPayload: PayPalWebhookEvent = {
    id: `WH-SIM-${Date.now()}`,
    create_time: new Date().toISOString(),
    resource_type: "subscription",
    event_type: eventType,
    summary: `Simulated webhook event: ${eventType}`,
    resource: {
      id: subId,
      status: eventType.includes("CANCEL") ? "CANCELLED" : "ACTIVE",
      plan_id: planId,
      subscriber: {
        email_address: userEmail,
        name: {
          given_name: "Dr. Marcus",
          surname: "Vance",
        },
      },
      amount: {
        total: planType === "monthly" ? "19.99" : "199.99",
        currency: "USD",
      },
    },
  };

  const response = await fetch("/api/paypal/webhook", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(mockPayload),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Webhook simulation failed (${response.status})`);
  }

  const result = await response.json();
  return {
    success: true,
    eventType,
    userEmail,
    actionTaken: result.message || `Processed ${eventType} successfully`,
    timestamp: new Date().toISOString(),
    updatedUser: result.user,
    newInvoice: result.invoice,
  };
}

/**
 * 8. Save Email Alert Preferences
 */
export async function saveEmailAlertSettings(
  userEmail: string,
  emailAlertSettings: BillingEmailAlertSettings
): Promise<{ success: boolean; message: string; user: UserAccount }> {
  const response = await fetch("/api/subscription/email-alerts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userEmail, emailAlertSettings }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to update email alert settings (${response.status})`);
  }

  return response.json();
}

/**
 * 9. Dispatch Simulated Test Email Alert
 */
export async function sendTestEmailAlert(
  userEmail: string,
  alertType: "renewal_reminder" | "trial_expiring" | "plan_changed" | "payment_receipt"
): Promise<{ success: boolean; message: string; recipient: string; timestamp: string }> {
  const response = await fetch("/api/subscription/send-test-alert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userEmail, alertType }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to send test alert (${response.status})`);
  }

  return response.json();
}

/**
 * 10. High-Quality PDF Invoice Generator
 * Generates an official, branded PDF summary for transaction records using jsPDF.
 */
export function generateInvoicePDF(invoice: BillingInvoice, user: UserAccount): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Wine Burgundy palette (#722F37, #8B0000, dark text, subtle grays)
  const primaryBurgundy = [114, 47, 55];
  const deepWine = [89, 29, 36];
  const darkText = [24, 24, 27];
  const secondaryText = [82, 82, 91];
  const borderGray = [228, 228, 231];
  const bgLight = [250, 250, 250];

  // Header Banner
  doc.setFillColor(primaryBurgundy[0], primaryBurgundy[1], primaryBurgundy[2]);
  doc.rect(0, 0, 210, 36, "F");

  // Accent Line Under Header
  doc.setFillColor(deepWine[0], deepWine[1], deepWine[2]);
  doc.rect(0, 36, 210, 2, "F");

  // Title / Brand
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("POWER PLATFORM ARCHITECT", 14, 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(254, 202, 202);
  doc.text("IP Solutions Global Platform • Microsoft Cloud Patent Architecture", 14, 23);
  doc.text("Tax & Billing Department • 100M+ Scale Dataverse Infrastructure", 14, 29);

  // Right Header - INVOICE & STATUS
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text("INVOICE / RECEIPT", 196, 17, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(253, 224, 71); // Amber yellow accent
  doc.text(`STATUS: ${invoice.status.toUpperCase()}`, 196, 24, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(254, 202, 202);
  doc.text(`Date: ${invoice.date}`, 196, 29, { align: "right" });

  // Metadata Panel Box
  doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
  doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
  doc.roundedRect(14, 44, 182, 25, 2, 2, "FD");

  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  doc.setFontSize(8.5);

  doc.setFont("helvetica", "bold");
  doc.text("Invoice Number:", 20, 52);
  doc.setFont("helvetica", "normal");
  doc.text(invoice.invoiceNumber, 52, 52);

  doc.setFont("helvetica", "bold");
  doc.text("Invoice Date:", 20, 61);
  doc.setFont("helvetica", "normal");
  doc.text(invoice.date, 52, 61);

  doc.setFont("helvetica", "bold");
  doc.text("Payment Method:", 105, 52);
  doc.setFont("helvetica", "normal");
  doc.text(invoice.paymentMethod, 140, 52);

  doc.setFont("helvetica", "bold");
  doc.text("Transaction Ref:", 105, 61);
  doc.setFont("helvetica", "normal");
  doc.text(invoice.paypalTransactionId || "N/A (7-Day Trial)", 140, 61);

  // Subscriber / Billed To Section
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(primaryBurgundy[0], primaryBurgundy[1], primaryBurgundy[2]);
  doc.text("SUBSCRIBER & TENANT INFORMATION", 14, 79);

  doc.setDrawColor(primaryBurgundy[0], primaryBurgundy[1], primaryBurgundy[2]);
  doc.setLineWidth(0.4);
  doc.line(14, 82, 196, 82);

  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "bold");
  doc.text(user.name || "Dr. Marcus Vance", 14, 90);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(secondaryText[0], secondaryText[1], secondaryText[2]);
  doc.text(`Account Email: ${user.email}`, 14, 96);
  doc.text(`Organization: ${user.company || "Contoso IP Solutions Global"}`, 14, 102);
  doc.text(`Role / License: ${user.role || "Enterprise Counsel"} (${user.subscriptionPlan.toUpperCase()})`, 14, 108);

  // Line Items Table Header
  const tableY = 120;
  doc.setFillColor(primaryBurgundy[0], primaryBurgundy[1], primaryBurgundy[2]);
  doc.rect(14, tableY, 182, 8, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("ITEM / SUBSCRIPTION PLAN", 18, tableY + 5.5);
  doc.text("BILLING CYCLE", 115, tableY + 5.5);
  doc.text("QTY", 152, tableY + 5.5);
  doc.text("TOTAL (USD)", 192, tableY + 5.5, { align: "right" });

  // Line Item Details Row
  const rowY = tableY + 13;
  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(invoice.planName, 18, rowY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(secondaryText[0], secondaryText[1], secondaryText[2]);
  doc.text(
    "Multi-Agent Deliberation, Dataverse 100M+ Schema, Flow Generator & AI Builder OCR",
    18,
    rowY + 5
  );

  doc.setFontSize(8.5);
  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  doc.text(
    invoice.planType === "yearly"
      ? "Annual (12 Months)"
      : invoice.planType === "monthly"
      ? "Monthly (1 Month)"
      : "7-Day Trial",
    115,
    rowY
  );
  doc.text("1", 154, rowY);
  doc.setFont("helvetica", "bold");
  doc.text(`$${invoice.amountUSD.toFixed(2)}`, 192, rowY, { align: "right" });

  // Divider Line
  doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
  doc.setLineWidth(0.4);
  doc.line(14, rowY + 11, 196, rowY + 11);

  // Summary Totals
  const totalY = rowY + 23;
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(secondaryText[0], secondaryText[1], secondaryText[2]);
  doc.text("Subtotal:", 140, totalY);
  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  doc.text(`$${invoice.amountUSD.toFixed(2)}`, 192, totalY, { align: "right" });

  doc.setTextColor(secondaryText[0], secondaryText[1], secondaryText[2]);
  doc.text("Applicable Sales Tax (0.0%):", 140, totalY + 6);
  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  doc.text("$0.00", 192, totalY + 6, { align: "right" });

  // Grand Total Box
  doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
  doc.setDrawColor(primaryBurgundy[0], primaryBurgundy[1], primaryBurgundy[2]);
  doc.roundedRect(132, totalY + 11, 64, 14, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(primaryBurgundy[0], primaryBurgundy[1], primaryBurgundy[2]);
  doc.text("Total Paid:", 136, totalY + 20);
  doc.text(`$${invoice.amountUSD.toFixed(2)} USD`, 192, totalY + 20, { align: "right" });

  // Payment Status Stamp Box
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(187, 247, 208);
  doc.roundedRect(14, totalY + 7, 95, 22, 2, 2, "FD");

  doc.setFontSize(8.5);
  doc.setTextColor(22, 101, 52);
  doc.setFont("helvetica", "bold");
  doc.text(`VERIFIED STATUS: ${invoice.status.toUpperCase()}`, 19, totalY + 15);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.text("Official transaction ledger record for tax & legal compliance", 19, totalY + 21);
  doc.text(`PayPal Gateway ID: ${invoice.paypalTransactionId || "N/A"}`, 19, totalY + 26);

  // Footer / Terms & Conditions
  const footerY = 248;
  doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
  doc.setLineWidth(0.4);
  doc.line(14, footerY, 196, footerY);

  doc.setFontSize(7);
  doc.setTextColor(secondaryText[0], secondaryText[1], secondaryText[2]);
  doc.setFont("helvetica", "normal");
  doc.text(
    "Power Platform Architect for IP Solutions Global • 100M+ Scale Dataverse Patent & IP Infrastructure",
    14,
    footerY + 5
  );
  doc.text(
    "This document serves as an official receipt. Subscriptions renew automatically per user preference settings.",
    14,
    footerY + 9
  );
  doc.text(
    "Support & Enterprise Inquiries: billing@contoso-ipsolutions.internal | support@microsoftpowerplatform.com",
    14,
    footerY + 13
  );
  doc.text(
    `Generated on: ${new Date().toUTCString()} • Document ID: DOC-${invoice.invoiceNumber}`,
    14,
    footerY + 17
  );

  // Save the PDF file
  doc.save(`Invoice-${invoice.invoiceNumber}.pdf`);
}
