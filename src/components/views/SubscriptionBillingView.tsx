import React, { useState, useEffect } from "react";
import {
  CreditCard,
  CheckCircle2,
  Shield,
  Zap,
  Lock,
  Clock,
  Sparkles,
  UserPlus,
  LogIn,
  KeyRound,
  Download,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Sliders,
  ExternalLink,
  ChevronRight,
  Calendar,
  DollarSign,
  Receipt,
  Eye,
  EyeOff,
  Building,
  Mail,
  User,
  Check,
  X,
  FileCheck,
  Layers,
  HelpCircle,
  ToggleLeft,
  ToggleRight,
  Timer,
  Activity,
  RotateCcw,
  Play,
  CheckCircle,
  Bell,
  FileText,
  FileDown,
  Send,
} from "lucide-react";
import { UserAccount, BillingInvoice, PayPalConfig, SubscriptionPlanType, BillingEmailAlertSettings } from "../../types";
import {
  calculateTrialRemaining,
  toggleAutoRenewal,
  verifyPayPalSubscription,
  fetchPayPalConfig as fetchPayPalConfigService,
  fetchUserProfile as fetchUserProfileService,
  triggerWebhookSimulation,
  TrialCalculationResult,
  generateInvoicePDF,
} from "../../services/paypalService";
import { FeatureComparisonTable } from "../subscription/FeatureComparisonTable";
import { EmailAlertsSettings } from "../subscription/EmailAlertsSettings";

interface SubscriptionBillingViewProps {
  onOpenResourceModal?: () => void;
}

export const SubscriptionBillingView: React.FC<SubscriptionBillingViewProps> = ({
  onOpenResourceModal,
}) => {
  // Billing cycle selection: 'monthly' | 'yearly'
  const [selectedBillingCycle, setSelectedBillingCycle] = useState<"monthly" | "yearly">("yearly");

  // Auth User State
  const [currentUser, setCurrentUser] = useState<UserAccount>({
    id: "usr_primary_architect",
    name: "Dr. Marcus Vance",
    email: "akindewum@gmail.com",
    role: "Enterprise Counsel",
    company: "Contoso IP Solutions Global",
    createdAt: new Date().toISOString(),
    trialStartDate: new Date().toISOString(),
    trialEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    isTrialActive: true,
    trialDaysRemaining: 7,
    subscriptionPlan: "trial",
    subscriptionStatus: "TRIAL_ACTIVE",
    autoRenew: true,
  });

  // Invoices list
  const [invoices, setInvoices] = useState<BillingInvoice[]>([
    {
      id: "inv_init_trial",
      invoiceNumber: "INV-2026-0001",
      date: new Date().toISOString().split("T")[0],
      planName: "7-Day Free Trial",
      planType: "trial",
      amountUSD: 0.0,
      status: "Trial",
      paymentMethod: "Free Trial Access",
    },
  ]);

  // PayPal Configuration State
  const [paypalConfig, setPaypalConfig] = useState<PayPalConfig>({
    clientId: "sb",
    environment: "sandbox",
    monthlyPlanId: "P-78A85208W9117111KNKES3FI",
    yearlyPlanId: "P-3FR632831K4161824NKEVE7Y",
    currency: "USD",
  });

  // Modals state
  const [isSignUpModalOpen, setIsSignUpModalOpen] = useState(false);
  const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [isPayPalConfigOpen, setIsPayPalConfigOpen] = useState(false);
  const [isPaymentSuccessModalOpen, setIsPaymentSuccessModalOpen] = useState(false);
  const [lastProcessedInvoice, setLastProcessedInvoice] = useState<BillingInvoice | null>(null);

  // Form States
  const [signUpForm, setSignUpForm] = useState({
    name: "",
    email: "",
    password: "",
    company: "",
    role: "IP Innovator" as const,
  });
  const [signInForm, setSignInForm] = useState({
    email: "",
    password: "",
  });
  const [changePasswordForm, setChangePasswordForm] = useState({
    email: currentUser.email,
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Real-Time 1-Second Interval Trial Countdown State
  const [trialCountdown, setTrialCountdown] = useState<TrialCalculationResult>(() =>
    calculateTrialRemaining(currentUser.createdAt || currentUser.trialStartDate)
  );

  // Auto-renewal Toggle States
  const [isTogglingAutoRenew, setIsTogglingAutoRenew] = useState(false);
  const [autoRenewMessage, setAutoRenewMessage] = useState<string | null>(null);

  // Invoice PDF Downloading State
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);

  // Webhook Simulator State
  const [isSimulatingWebhook, setIsSimulatingWebhook] = useState(false);
  const [webhookSimStatus, setWebhookSimStatus] = useState<string | null>(null);

  // Live Timer Interval effect
  useEffect(() => {
    const updateCountdown = () => {
      const result = calculateTrialRemaining(currentUser.createdAt || currentUser.trialStartDate);
      setTrialCountdown(result);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [currentUser.createdAt, currentUser.trialStartDate]);

  // Fetch PayPal Config & User Profile on mount
  useEffect(() => {
    fetchPayPalConfig();
    fetchUserProfile(currentUser.email);
  }, []);

  // Initialize and Render Official PayPal Smart Buttons
  const [isPayPalSdkLoaded, setIsPayPalSdkLoaded] = useState(false);

  useEffect(() => {
    const checkOrLoadPayPalSdk = () => {
      if ((window as any).paypal) {
        setIsPayPalSdkLoaded(true);
        renderPayPalButtons();
        return;
      }

      const existingScript = document.getElementById("paypal-sdk-script");
      if (existingScript) {
        existingScript.addEventListener("load", () => {
          setIsPayPalSdkLoaded(true);
          renderPayPalButtons();
        });
        return;
      }

      const script = document.createElement("script");
      script.id = "paypal-sdk-script";
      script.src =
        "https://www.paypal.com/sdk/js?client-id=BAAxZX_SVi-ENscggKmT3ZsO-dl6Ed4VUL50oTuTBzpKow9Zkaj0snxRrhVIe2TqnZ2KUUoTpzp-su0T5o&vault=true&intent=subscription";
      script.setAttribute("data-sdk-integration-source", "button-factory");
      script.async = true;
      script.onload = () => {
        setIsPayPalSdkLoaded(true);
        renderPayPalButtons();
      };
      script.onerror = () => {
        console.warn("PayPal SDK script failed to load from CDN. Fallback simulation available.");
      };
      document.body.appendChild(script);
    };

    checkOrLoadPayPalSdk();
  }, [paypalConfig]);

  const renderPayPalButtons = () => {
    if (!(window as any).paypal) return;

    try {
      // 1. Render Monthly Subscription Button (P-78A85208W9117111KNKES3FI)
      const monthlyContainer = document.getElementById(
        "paypal-button-container-P-78A85208W9117111KNKES3FI"
      );
      if (monthlyContainer && !monthlyContainer.hasChildNodes()) {
        (window as any).paypal
          .Buttons({
            style: {
              shape: "rect",
              color: "gold",
              layout: "vertical",
              label: "subscribe",
            },
            createSubscription: function (_data: any, actions: any) {
              return actions.subscription.create({
                plan_id: "P-78A85208W9117111KNKES3FI",
              });
            },
            onApprove: function (data: any, _actions: any) {
              if (data && data.subscriptionID) {
                try {
                  alert(`PayPal Monthly Subscription Approved! Subscription ID: ${data.subscriptionID}`);
                } catch {
                  // Ignore if alert blocked by iframe
                }
                handleProcessPayPalSubscription("monthly", data.subscriptionID);
              }
            },
            onError: function (err: any) {
              console.warn("PayPal Monthly Smart Button Error:", err);
            },
          })
          .render("#paypal-button-container-P-78A85208W9117111KNKES3FI");
      }

      // 2. Render Yearly Subscription Button (P-3FR632831K4161824NKEVE7Y)
      const yearlyContainer = document.getElementById(
        "paypal-button-container-P-3FR632831K4161824NKEVE7Y"
      );
      if (yearlyContainer && !yearlyContainer.hasChildNodes()) {
        (window as any).paypal
          .Buttons({
            style: {
              shape: "rect",
              color: "gold",
              layout: "vertical",
              label: "subscribe",
            },
            createSubscription: function (_data: any, actions: any) {
              return actions.subscription.create({
                plan_id: "P-3FR632831K4161824NKEVE7Y",
              });
            },
            onApprove: function (data: any, _actions: any) {
              if (data && data.subscriptionID) {
                try {
                  alert(`PayPal Yearly Subscription Approved! Subscription ID: ${data.subscriptionID}`);
                } catch {
                  // Ignore if alert blocked by iframe
                }
                handleProcessPayPalSubscription("yearly", data.subscriptionID);
              }
            },
            onError: function (err: any) {
              console.warn("PayPal Yearly Smart Button Error:", err);
            },
          })
          .render("#paypal-button-container-P-3FR632831K4161824NKEVE7Y");
      }
    } catch (e) {
      console.warn("Error initializing PayPal buttons:", e);
    }
  };

  // Re-run render on cycle change or state update
  useEffect(() => {
    if (isPayPalSdkLoaded) {
      setTimeout(() => renderPayPalButtons(), 150);
    }
  }, [selectedBillingCycle, isPayPalSdkLoaded]);

  const fetchPayPalConfig = async () => {
    try {
      const res = await fetch("/api/paypal/config");
      if (res.ok) {
        const data = await res.json();
        setPaypalConfig({
          clientId: data.clientId || "sb",
          environment: data.environment || "sandbox",
          monthlyPlanId: data.monthlyPlanId || "P-78A85208W9117111KNKES3FI",
          yearlyPlanId: data.yearlyPlanId || "P-3FR632831K4161824NKEVE7Y",
          currency: data.currency || "USD",
        });
      }
    } catch (e) {
      console.warn("Using local PayPal default configurations:", e);
    }
  };

  const fetchUserProfile = async (email: string) => {
    try {
      const res = await fetch(`/api/auth/me?email=${encodeURIComponent(email)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.user) setCurrentUser(data.user);
        if (data.invoices) setInvoices(data.invoices);
      }
    } catch (e) {
      console.warn("Could not fetch remote user profile, using local state:", e);
    }
  };

  // Handle Sign Up
  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signUpForm),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create account");
      }

      setCurrentUser(data.user);
      setChangePasswordForm((prev) => ({ ...prev, email: data.user.email }));
      setAuthSuccess(`Welcome ${data.user.name}! Your 7-Day Free Trial has been activated.`);
      setTimeout(() => {
        setIsSignUpModalOpen(false);
        setAuthSuccess(null);
      }, 1500);
      fetchUserProfile(data.user.email);
    } catch (err: any) {
      setAuthError(err.message || "An error occurred during registration.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Sign In
  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signInForm),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to sign in");
      }

      setCurrentUser(data.user);
      setChangePasswordForm((prev) => ({ ...prev, email: data.user.email }));
      setAuthSuccess(`Welcome back, ${data.user.name}!`);
      setTimeout(() => {
        setIsSignInModalOpen(false);
        setAuthSuccess(null);
      }, 1200);
      fetchUserProfile(data.user.email);
    } catch (err: any) {
      setAuthError(err.message || "Invalid credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Change Password
  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (changePasswordForm.newPassword !== changePasswordForm.confirmPassword) {
      setAuthError("New passwords do not match. Please re-enter.");
      return;
    }
    if (changePasswordForm.newPassword.length < 6) {
      setAuthError("New password must be at least 6 characters long.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: changePasswordForm.email,
          oldPassword: changePasswordForm.oldPassword,
          newPassword: changePasswordForm.newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update password");
      }

      setAuthSuccess("Password has been changed successfully!");
      setTimeout(() => {
        setIsChangePasswordModalOpen(false);
        setAuthSuccess(null);
        setChangePasswordForm((prev) => ({ ...prev, oldPassword: "", newPassword: "", confirmPassword: "" }));
      }, 1500);
    } catch (err: any) {
      setAuthError(err.message || "Failed to change password.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle PayPal Subscription Simulation & Live Verification
  const handleProcessPayPalSubscription = async (
    plan: "monthly" | "yearly",
    customSubId?: string
  ) => {
    setIsLoading(true);
    const planId =
      plan === "monthly" ? paypalConfig.monthlyPlanId : paypalConfig.yearlyPlanId;
    const subscriptionId =
      customSubId ||
      `I-SUB-${Date.now().toString().slice(-8)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    try {
      const res = await fetch("/api/paypal/verify-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscriptionId,
          planType: plan,
          userEmail: currentUser.email,
          transactionDetails: {
            id: `PAYPAL-TXN-${Date.now().toString().slice(-6)}`,
            status: "COMPLETED",
            planId,
            create_time: new Date().toISOString(),
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to verify PayPal subscription");
      }

      setCurrentUser(data.user);
      setLastProcessedInvoice(data.invoice);
      setIsPaymentSuccessModalOpen(true);
      fetchUserProfile(currentUser.email);
    } catch (err: any) {
      alert(`PayPal Subscription Verification: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-renewal Toggle Action Handler
  const handleToggleAutoRenew = async () => {
    setIsTogglingAutoRenew(true);
    setAutoRenewMessage(null);
    try {
      const nextSetting = !currentUser.autoRenew;
      const res = await toggleAutoRenewal(currentUser.email, nextSetting);
      setCurrentUser(res.user);
      setAutoRenewMessage(res.message);
      setTimeout(() => setAutoRenewMessage(null), 5000);
    } catch (err: any) {
      alert(`Auto-Renewal update failed: ${err.message}`);
    } finally {
      setIsTogglingAutoRenew(false);
    }
  };

  // Webhook Simulation Handler
  const handleSimulateWebhook = async (eventType: string) => {
    setIsSimulatingWebhook(true);
    setWebhookSimStatus(null);
    try {
      const res = await triggerWebhookSimulation(eventType, currentUser.email, selectedBillingCycle);
      setWebhookSimStatus(`Webhook Triggered [${eventType}]: ${res.actionTaken}`);
      fetchUserProfile(currentUser.email);
      setTimeout(() => setWebhookSimStatus(null), 5000);
    } catch (err: any) {
      alert(`Webhook simulation error: ${err.message}`);
    } finally {
      setIsSimulatingWebhook(false);
    }
  };

  // Trial Simulation Preset (For Verification & Testing)
  const handleSimulateTrialDate = (daysAgo: number) => {
    const newStartDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
    const newEndDate = new Date(new Date(newStartDate).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const calculated = calculateTrialRemaining(newStartDate);
    
    setCurrentUser((prev) => ({
      ...prev,
      createdAt: newStartDate,
      trialStartDate: newStartDate,
      trialEndDate: newEndDate,
      isTrialActive: !calculated.isExpired,
      trialDaysRemaining: calculated.remainingDays,
    }));
  };

  // Handle PDF Invoice Generation & Download
  const handleDownloadInvoice = (inv: BillingInvoice) => {
    setDownloadingInvoiceId(inv.id);
    try {
      generateInvoicePDF(inv, currentUser);
    } catch (err: any) {
      console.error("PDF generation failed:", err);
      alert(`Could not generate PDF invoice: ${err.message}`);
    } finally {
      setTimeout(() => {
        setDownloadingInvoiceId(null);
      }, 700);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn text-white">
      {/* 1. TOP HERO: Subscription Status & 7-Day Free Trial Live Countdown Progress Bar */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#8B0000] via-[#591d24] to-[#1a0f12] border border-[#722F37]/60 p-6 md:p-8 shadow-2xl">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Shield className="w-48 h-48 text-white" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-black/40 text-amber-300 border border-amber-500/40 flex items-center gap-1.5 shadow-sm">
                <Clock className="w-3.5 h-3.5" />
                {currentUser.subscriptionStatus === "ACTIVE_PAID"
                  ? `Unlimited Enterprise Access (${currentUser.subscriptionPlan === "monthly" ? "Monthly Pro" : "Yearly Enterprise"})`
                  : !trialCountdown.isExpired
                  ? `7-Day Free Trial: ${trialCountdown.formattedCountdown} Remaining`
                  : "7-Day Free Trial Expired"}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 text-white/90 border border-white/20">
                PayPal Gateway Integrated
              </span>
            </div>

            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-snug">
                Subscription & Billing Center
              </h1>
              <p className="text-sm text-gray-200 leading-relaxed mt-1">
                Power Platform Architect for IP Solutions provides seamless multi-agent patent evaluation,
                Dataverse 100M+ schema builders, and flow automations. Choose a plan below to continue full enterprise access after your 7-Day Free Trial expires.
              </p>
            </div>

            {/* Trial Countdown Visualizer & Progress Bar */}
            {currentUser.subscriptionStatus !== "ACTIVE_PAID" && (
              <div className="pt-2 space-y-3 bg-black/30 border border-white/10 p-4 rounded-xl max-w-xl">
                {/* 4 Digital Metric Countdown Boxes */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Timer className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-gray-200">7-Day Trial Live Countdown:</span>
                  </div>
                  <span className="text-[11px] text-gray-400">
                    {!trialCountdown.isExpired ? (
                      <span className="text-green-400 font-semibold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                        Trial Active
                      </span>
                    ) : (
                      <span className="text-rose-400 font-semibold flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-rose-400" />
                        Trial Expired
                      </span>
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="bg-black/50 border border-white/15 rounded-lg p-2">
                    <div className="text-lg font-black text-amber-300 font-mono">
                      {trialCountdown.remainingDays}
                    </div>
                    <div className="text-[9px] uppercase tracking-wider text-gray-400 font-medium">Days</div>
                  </div>
                  <div className="bg-black/50 border border-white/15 rounded-lg p-2">
                    <div className="text-lg font-black text-amber-300 font-mono">
                      {String(trialCountdown.remainingHours).padStart(2, "0")}
                    </div>
                    <div className="text-[9px] uppercase tracking-wider text-gray-400 font-medium">Hours</div>
                  </div>
                  <div className="bg-black/50 border border-white/15 rounded-lg p-2">
                    <div className="text-lg font-black text-amber-300 font-mono">
                      {String(trialCountdown.remainingMinutes).padStart(2, "0")}
                    </div>
                    <div className="text-[9px] uppercase tracking-wider text-gray-400 font-medium">Mins</div>
                  </div>
                  <div className="bg-black/50 border border-white/15 rounded-lg p-2">
                    <div className="text-lg font-black text-amber-300 font-mono">
                      {String(trialCountdown.remainingSeconds).padStart(2, "0")}
                    </div>
                    <div className="text-[9px] uppercase tracking-wider text-gray-400 font-medium">Secs</div>
                  </div>
                </div>

                {/* Progress Bar with Gradient and Percentage */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between text-[11px] font-medium text-gray-300">
                    <span>
                      Registered: {new Date(currentUser.createdAt || currentUser.trialStartDate).toLocaleDateString()}
                    </span>
                    <span className="font-bold text-amber-300">
                      {trialCountdown.percentRemaining}% Remaining ({trialCountdown.percentElapsed}% Elapsed)
                    </span>
                  </div>
                  <div className="h-3 w-full bg-black/60 rounded-full overflow-hidden border border-white/15 p-0.5 shadow-inner">
                    <div
                      className={`h-full rounded-full transition-all duration-500 shadow-sm ${
                        trialCountdown.isExpired
                          ? "bg-rose-600"
                          : trialCountdown.remainingDays <= 2
                          ? "bg-gradient-to-r from-amber-500 to-rose-500"
                          : "bg-gradient-to-r from-emerald-500 via-amber-400 to-green-400"
                      }`}
                      style={{ width: `${Math.max(3, trialCountdown.percentRemaining)}%` }}
                    />
                  </div>

                  {/* Milestone Indicators */}
                  <div className="flex justify-between text-[10px] text-gray-400 pt-0.5">
                    <span>Day 0 (Start)</span>
                    <span>Day 3.5 (Mid-Point)</span>
                    <span className="text-amber-400 font-semibold">Day 7 (Auto-Renew / Billing)</span>
                  </div>
                </div>

                {/* Developer / Tester Live Simulator Presets */}
                <div className="flex items-center gap-2 pt-1 border-t border-white/10 flex-wrap">
                  <span className="text-[10px] text-gray-400">Test Simulator:</span>
                  <button
                    onClick={() => handleSimulateTrialDate(0)}
                    className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-medium text-white transition-colors cursor-pointer"
                  >
                    Reset (7 Days)
                  </button>
                  <button
                    onClick={() => handleSimulateTrialDate(5)}
                    className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-medium text-amber-300 transition-colors cursor-pointer"
                  >
                    Simulate 2 Days Left
                  </button>
                  <button
                    onClick={() => handleSimulateTrialDate(8)}
                    className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-medium text-rose-300 transition-colors cursor-pointer"
                  >
                    Simulate Expired
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Card & Quick Actions (Sign Up, Sign In, Change Password) */}
          <div className="bg-black/50 backdrop-blur-md border border-white/15 rounded-xl p-5 shrink-0 flex flex-col gap-3 min-w-[280px]">
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <div className="w-10 h-10 rounded-full bg-[#8B0000] border border-white/30 flex items-center justify-center font-bold text-base text-white shadow-inner">
                {currentUser.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">{currentUser.name}</div>
                <div className="text-xs text-gray-300 truncate">{currentUser.email}</div>
                <div className="text-[10px] text-amber-300/90 font-medium">{currentUser.role}</div>
              </div>
            </div>

            {/* User Action Buttons: Sign Up, Sign In, Change Password */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => {
                  setAuthError(null);
                  setAuthSuccess(null);
                  setIsSignUpModalOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5 border border-white/15 transition-all cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-green-400" />
                <span>Sign Up</span>
              </button>

              <button
                onClick={() => {
                  setAuthError(null);
                  setAuthSuccess(null);
                  setIsSignInModalOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5 border border-white/15 transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-blue-400" />
                <span>Sign In</span>
              </button>
            </div>

            <button
              onClick={() => {
                setAuthError(null);
                setAuthSuccess(null);
                setChangePasswordForm((prev) => ({ ...prev, email: currentUser.email }));
                setIsChangePasswordModalOpen(true);
              }}
              className="w-full px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 border border-white/10 transition-all cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span>Change Password</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. BILLING SELECTION: Monthly vs. Yearly Options with PayPal Subscription Integration */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#722F37]/30 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-red-400" />
              <span>Select Your Subscription Plan</span>
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Seamlessly billed through PayPal Gateway with instant activation and encrypted credentials.
            </p>
          </div>

          {/* Billing Cycle Toggle (Monthly vs. Yearly with Discount badge) */}
          <div className="bg-[#1a1314] p-1 rounded-xl border border-[#722F37]/40 flex items-center self-start sm:self-auto">
            <button
              onClick={() => setSelectedBillingCycle("monthly")}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                selectedBillingCycle === "monthly"
                  ? "bg-[#8B0000] text-white shadow-md border border-white/20"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Monthly ($19.99/mo)
            </button>
            <button
              onClick={() => setSelectedBillingCycle("yearly")}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                selectedBillingCycle === "yearly"
                  ? "bg-[#8B0000] text-white shadow-md border border-white/20"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <span>Yearly ($199.99/yr)</span>
              <span className="text-[9px] bg-green-500 text-black font-extrabold px-1.5 py-0.5 rounded-full">
                SAVE 17%
              </span>
            </button>
          </div>
        </div>

        {/* 2 Pricing Tier Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* MONTHLY PLAN CARD */}
          <div
            className={`relative rounded-2xl p-6 md:p-8 flex flex-col justify-between transition-all duration-300 border ${
              selectedBillingCycle === "monthly"
                ? "bg-gradient-to-b from-[#2a1317] to-[#150a0d] border-red-500/80 shadow-2xl ring-1 ring-red-500/50"
                : "bg-[#160d10] border-[#722F37]/40 hover:border-[#722F37]"
            }`}
          >
            <div className="space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-white/10 text-gray-300 border border-white/10">
                    Flexible Monthly
                  </span>
                  <h3 className="text-2xl font-bold text-white mt-2">Monthly Pro Subscription</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Ideal for individual patent attorneys, innovators, and boutique IP firms.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-3xl md:text-4xl font-extrabold text-white">$19.99</div>
                  <div className="text-xs text-gray-400 font-medium">per month</div>
                </div>
              </div>

              {/* Features List */}
              <div className="space-y-3 pt-2">
                <div className="text-xs font-bold uppercase tracking-wider text-gray-300">
                  Included Features:
                </div>
                <ul className="space-y-2.5 text-xs text-gray-300">
                  {[
                    "Complete access to all 7 Multi-Agent IP Copilots",
                    "Dataverse Schema Builder with 100M+ record partitioning",
                    "Unlimited Patent Novelty & Trademark Clearance searches",
                    "Power Automate renewal alert flow generator (Teams/Email)",
                    "A2A Judge Agent automated validation & self-healing",
                    "Cancel anytime with 1-click subscription management",
                  ].map((feat, idx) => (
                    <li key={idx} className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Official PayPal Button Container & Direct Subscribe Action */}
            <div className="pt-6 space-y-3">
              <div className="text-[11px] font-semibold text-amber-300 flex items-center justify-between">
                <span>Official PayPal Subscribe Button:</span>
                <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                  <Shield className="w-3 h-3 text-emerald-400" />
                  <span>Secure Monthly Vault</span>
                </span>
              </div>

              {/* Exact PayPal Factory Smart Button Target Container */}
              <div
                id="paypal-button-container-P-78A85208W9117111KNKES3FI"
                className="w-full min-h-[48px] rounded-lg overflow-hidden flex flex-col justify-center"
              />

              {/* Instant / Direct Action Fallback Button */}
              <button
                onClick={() => handleProcessPayPalSubscription("monthly")}
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-[#0070ba]/20 hover:bg-[#0070ba]/40 text-blue-300 hover:text-white font-semibold text-xs tracking-wide border border-[#0070ba]/40 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <div className="flex items-center gap-1">
                  <span className="font-black italic text-sm">Pay</span>
                  <span className="font-black italic text-sm text-[#00a6e0]">Pal</span>
                </div>
                <span>Direct Checkout / Instant Test Monthly ($19.99/mo)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <div className="text-center text-[10px] text-gray-400 flex items-center justify-center gap-2">
                <Shield className="w-3 h-3 text-green-400" />
                <span>Encrypted 256-Bit SSL PayPal Gateway • 7-Day Free Trial Auto-Conversion</span>
              </div>
            </div>
          </div>

          {/* YEARLY PLAN CARD (FEATURED / BEST VALUE) */}
          <div
            className={`relative rounded-2xl p-6 md:p-8 flex flex-col justify-between transition-all duration-300 border ${
              selectedBillingCycle === "yearly"
                ? "bg-gradient-to-b from-[#38161b] via-[#220d11] to-[#120709] border-red-500 shadow-2xl ring-2 ring-red-500"
                : "bg-[#160d10] border-[#722F37]/40 hover:border-[#722F37]"
            }`}
          >
            {/* Best Value Ribbon */}
            <div className="absolute -top-3.5 right-6 bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-extrabold text-[10px] uppercase tracking-widest px-3.5 py-1 rounded-full shadow-lg flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-black" />
              <span>Recommended • 2 Months Free</span>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-red-500/20 text-red-300 border border-red-500/40">
                    Enterprise Yearly
                  </span>
                  <h3 className="text-2xl font-bold text-white mt-2">Yearly Enterprise Subscription</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Complete institutional license for IP law firms, corporations, and research institutions.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-3xl md:text-4xl font-extrabold text-amber-300">$199.99</div>
                  <div className="text-xs text-gray-400 font-medium">per year ($16.66/mo)</div>
                </div>
              </div>

              {/* Features List */}
              <div className="space-y-3 pt-2">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  All Monthly Pro Features Plus:
                </div>
                <ul className="space-y-2.5 text-xs text-gray-300">
                  {[
                    "Save $39.89/year (Equivalent to 2 Months Free)",
                    "Copilot Studio Generative Answers & Adaptive Cards sync",
                    "BI Semantic Models & Custom DAX Row-Level Security rules",
                    "4K Architecture Diagrams & Voice Dictation transcribers",
                    "Dataverse Audit Log version history & time-travel diffing",
                    "Priority 24/7 Enterprise Architecture SLA & Legal Support",
                  ].map((feat, idx) => (
                    <li key={idx} className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Official PayPal Button Container & Direct Subscribe Action */}
            <div className="pt-6 space-y-3">
              <div className="text-[11px] font-semibold text-amber-300 flex items-center justify-between">
                <span>Official PayPal Subscribe Button:</span>
                <span className="text-[10px] text-amber-400 font-medium flex items-center gap-1">
                  <Shield className="w-3 h-3 text-amber-400" />
                  <span>Secure Enterprise Vault</span>
                </span>
              </div>

              {/* Exact PayPal Factory Smart Button Target Container */}
              <div
                id="paypal-button-container-P-3FR632831K4161824NKEVE7Y"
                className="w-full min-h-[48px] rounded-lg overflow-hidden flex flex-col justify-center"
              />

              {/* Instant / Direct Action Fallback Button */}
              <button
                onClick={() => handleProcessPayPalSubscription("yearly")}
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#8B0000] to-[#a3121b] hover:from-[#a3121b] hover:to-[#c71f2a] text-white font-bold text-xs tracking-wide border border-white/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-lg"
              >
                <div className="flex items-center gap-1">
                  <span className="font-black italic text-sm">Pay</span>
                  <span className="font-black italic text-sm text-amber-200">Pal</span>
                </div>
                <span>Direct Checkout / Instant Test Yearly ($199.99/yr)</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-200" />
              </button>

              <div className="text-center text-[10px] text-gray-400 flex items-center justify-center gap-2">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Instant Activation • Unlocks Continuous Access Post 7-Day Free Trial</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. VISUAL FEATURE COMPARISON TABLE (FREE TRIAL VS. MONTHLY VS. YEARLY) */}
      <FeatureComparisonTable
        currentUser={currentUser}
        onSelectPlan={(plan) => {
          setSelectedBillingCycle(plan);
          handleProcessPayPalSubscription(plan);
        }}
        selectedBillingCycle={selectedBillingCycle}
      />

      {/* 4. USER-CONTROLLED RECURRING BILLING & AUTO-RENEWAL SETTING */}
      <div className="rounded-xl bg-gradient-to-r from-[#201014] via-[#160d10] to-[#12080a] border border-[#722F37]/50 p-6 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-red-500/20 text-red-300 border border-red-500/30">
                <RefreshCw className="w-4 h-4 text-amber-300" />
              </span>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>PayPal Subscription Auto-Renewal Setting</span>
                <span
                  className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${
                    currentUser.autoRenew
                      ? "bg-green-500/20 text-green-300 border-green-500/40"
                      : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  }`}
                >
                  {currentUser.autoRenew ? "Auto-Renewal Active" : "Manual Renewal Only"}
                </span>
              </h3>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Control whether your PayPal subscription automatically charges and renews at the conclusion of each billing period.
              You have continuous access through your active period regardless of this toggle.
            </p>
          </div>

          {/* High-Contrast Interactive Toggle Button */}
          <div className="flex items-center gap-3 bg-black/50 border border-white/10 p-3 rounded-xl self-start md:self-auto">
            <div className="text-right">
              <div className="text-xs font-bold text-white">
                {currentUser.autoRenew ? "Automatic Recurring" : "Paused / Manual"}
              </div>
              <div className="text-[10px] text-gray-400">
                {currentUser.autoRenew ? "Charges on renewal date" : "No automatic billing"}
              </div>
            </div>

            <button
              onClick={handleToggleAutoRenew}
              disabled={isTogglingAutoRenew}
              className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-black disabled:opacity-50 ${
                currentUser.autoRenew ? "bg-emerald-600" : "bg-gray-700"
              }`}
              title={currentUser.autoRenew ? "Click to disable auto-renewal" : "Click to enable auto-renewal"}
            >
              <span className="sr-only">Toggle Auto-Renewal</span>
              <span
                className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out flex items-center justify-center ${
                  currentUser.autoRenew ? "translate-x-6" : "translate-x-0"
                }`}
              >
                {currentUser.autoRenew ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 font-bold" />
                ) : (
                  <X className="w-3.5 h-3.5 text-gray-500 font-bold" />
                )}
              </span>
            </button>
          </div>
        </div>

        {/* Feedback Message Banner */}
        {autoRenewMessage && (
          <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2 animate-fadeIn">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{autoRenewMessage}</span>
          </div>
        )}
      </div>

      {/* 5. BILLING & RENEWAL EMAIL ALERTS SETTINGS */}
      <EmailAlertsSettings
        currentUser={currentUser}
        onUserUpdated={(updatedUser) => setCurrentUser(updatedUser)}
      />

      {/* 6. PAYPAL ARCHITECTURAL GATEWAY CONFIGURATION & WEBHOOK TELEMETRY */}
      <div className="rounded-xl bg-[#160d10] border border-[#722F37]/40 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#8B0000]/30 border border-red-500/30 text-red-300">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                PayPal Gateway Integration Architecture
              </h3>
              <p className="text-xs text-gray-400">
                Google AI Studio "Power Platform Architect for IP Solutions" Backend & Webhook Sync
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsPayPalConfigOpen(!isPayPalConfigOpen)}
            className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/15 transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <span>{isPayPalConfigOpen ? "Hide Gateway Specs & Simulator" : "View Gateway Specs & Webhooks"}</span>
            <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isPayPalConfigOpen ? "rotate-90" : ""}`} />
          </button>
        </div>

        {isPayPalConfigOpen && (
          <div className="pt-4 border-t border-[#722F37]/30 space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-3.5 rounded-lg bg-black/40 border border-white/10 space-y-1">
                <div className="text-gray-400 text-[11px] font-semibold">Monthly Tier ($19.99/mo)</div>
                <div className="text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Active Vault Tier</span>
                </div>
                <div className="text-[10px] text-gray-400">Recurring Billing: Every 1 Month</div>
              </div>

              <div className="p-3.5 rounded-lg bg-black/40 border border-white/10 space-y-1">
                <div className="text-gray-400 text-[11px] font-semibold">Yearly Tier ($199.99/yr)</div>
                <div className="text-amber-400 text-xs font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Enterprise Vault Tier</span>
                </div>
                <div className="text-[10px] text-gray-400">Recurring Billing: Every 12 Months</div>
              </div>

              <div className="p-3.5 rounded-lg bg-black/40 border border-white/10 space-y-1">
                <div className="text-gray-400 text-[11px] font-semibold">Catalog Product ID</div>
                <div className="font-mono text-rose-300 text-xs font-bold">PROD-39D07278AW623541R</div>
                <div className="text-[10px] text-gray-400">Power Platform Architect for IP Solutions</div>
              </div>

              <div className="p-3.5 rounded-lg bg-black/40 border border-white/10 space-y-1">
                <div className="text-gray-400 text-[11px] font-semibold">Gateway Environment</div>
                <div className="text-green-400 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span>PRODUCTION (Live)</span>
                </div>
                <div className="text-[10px] text-gray-400 truncate" title={paypalConfig.clientId}>
                  Client ID: {paypalConfig.clientId.substring(0, 16)}...
                </div>
              </div>
            </div>

            {/* Webhook Endpoint & Architecture Details */}
            <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="font-bold text-gray-200 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  <span>Production PayPal API Endpoint:</span>
                  <code className="text-blue-300 font-mono text-[11px]">https://api-m.paypal.com</code>
                </div>
                <div className="text-[11px] text-gray-400">
                  Webhook URL: <code className="text-amber-300 font-mono">https://ai.studio/apps/1e77149c-33c2-4fb9-abbf-f5fad3087361/webhooks/paypal</code>
                </div>
              </div>
              <p className="text-gray-400 text-[11px]">
                Subscription lifecycle events (<code className="text-rose-300">BILLING.SUBSCRIPTION.ACTIVATED</code>,{" "}
                <code className="text-rose-300">PAYMENT.SALE.COMPLETED</code>,{" "}
                <code className="text-rose-300">BILLING.SUBSCRIPTION.CANCELLED</code>) are synchronized via{" "}
                <code className="text-amber-300">/api/paypal/webhook</code> and <code className="text-amber-300">src/services/paypalService.ts</code> to update user state and billing records in real-time.
              </p>
            </div>

            {/* Webhook Simulator & Event Testing Bar */}
            <div className="p-3.5 rounded-lg bg-black/50 border border-amber-500/20 space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-400" />
                  <span className="font-bold text-gray-200 text-xs">PayPal Webhook Simulator & Testing Hub</span>
                </div>
                <span className="text-[10px] text-gray-400">Simulate incoming PayPal IPN / Webhooks to verify automated user state transitions</span>
              </div>

              <div className="flex items-center gap-2 flex-wrap pt-1">
                <button
                  onClick={() => handleSimulateWebhook("BILLING.SUBSCRIPTION.ACTIVATED")}
                  disabled={isSimulatingWebhook}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 border border-emerald-500/30 font-medium text-[11px] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3 h-3 text-emerald-400" />
                  <span>Simulate: Subscription Activated</span>
                </button>

                <button
                  onClick={() => handleSimulateWebhook("PAYMENT.SALE.COMPLETED")}
                  disabled={isSimulatingWebhook}
                  className="px-2.5 py-1.5 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 border border-blue-500/30 font-medium text-[11px] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <DollarSign className="w-3 h-3 text-blue-400" />
                  <span>Simulate: Sale Completed ($199.99)</span>
                </button>

                <button
                  onClick={() => handleSimulateWebhook("BILLING.SUBSCRIPTION.CANCELLED")}
                  disabled={isSimulatingWebhook}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 border border-amber-500/30 font-medium text-[11px] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                  <span>Simulate: Subscription Cancelled</span>
                </button>

                <button
                  onClick={() => handleSimulateWebhook("BILLING.SUBSCRIPTION.EXPIRED")}
                  disabled={isSimulatingWebhook}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-600/30 hover:bg-rose-600/50 text-rose-200 border border-rose-500/30 font-medium text-[11px] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <X className="w-3 h-3 text-rose-400" />
                  <span>Simulate: Subscription Expired</span>
                </button>
              </div>

              {webhookSimStatus && (
                <div className="p-2 rounded bg-amber-950/40 border border-amber-500/30 text-amber-200 text-[11px] font-mono animate-fadeIn">
                  {webhookSimStatus}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 7. BILLING HISTORY & INVOICES */}
      <div className="rounded-xl bg-[#160d10] border border-[#722F37]/40 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 text-white">
              <Receipt className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>Billing History & Invoices</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40">
                  PDF Receipts
                </span>
              </h3>
              <p className="text-xs text-gray-400">
                Download official PDF summaries and receipts for your 7-Day Free Trial and PayPal subscription payments
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchUserProfile(currentUser.email)}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors cursor-pointer"
            title="Refresh Invoices"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#722F37]/40 text-gray-400 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Plan Description</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Download Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#722F37]/20 text-gray-300">
              {invoices.map((inv) => {
                const isDownloading = downloadingInvoiceId === inv.id;
                return (
                  <tr key={inv.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-white">{inv.invoiceNumber}</td>
                    <td className="py-3 px-4">{inv.date}</td>
                    <td className="py-3 px-4 font-medium text-white">{inv.planName}</td>
                    <td className="py-3 px-4">{inv.paymentMethod}</td>
                    <td className="py-3 px-4 font-semibold text-white">
                      {inv.amountUSD === 0 ? "FREE" : `$${inv.amountUSD.toFixed(2)}`}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          inv.status === "Paid"
                            ? "bg-green-500/20 text-green-300 border border-green-500/40"
                            : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Primary Download PDF Invoice Button */}
                        <button
                          onClick={() => handleDownloadInvoice(inv)}
                          disabled={isDownloading}
                          className="px-3 py-1.5 rounded-lg bg-[#8B0000] hover:bg-[#a8131d] text-white transition-all inline-flex items-center gap-1.5 text-[11px] font-bold shadow cursor-pointer disabled:opacity-50"
                          title="Generate official PDF summary"
                        >
                          {isDownloading ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                          ) : (
                            <FileDown className="w-3.5 h-3.5 text-amber-300" />
                          )}
                          <span>{isDownloading ? "Generating PDF..." : "Download PDF"}</span>
                        </button>

                        {/* Secondary Text Receipt Button */}
                        <button
                          onClick={() => {
                            const receiptText = `=====================================================
POWER PLATFORM ARCHITECT FOR IP SOLUTIONS
OFFICIAL SUBSCRIPTION INVOICE & RECEIPT
=====================================================
Invoice Number: ${inv.invoiceNumber}
Date: ${inv.date}
Client Name: ${currentUser.name}
Client Email: ${currentUser.email}
Plan: ${inv.planName}
Payment Method: ${inv.paymentMethod}
Amount: $${inv.amountUSD.toFixed(2)} USD
Status: ${inv.status.toUpperCase()}
PayPal Reference: ${inv.paypalTransactionId || "TRIAL-GRANT-001"}
=====================================================
Thank you for using Power Platform Architect for IP Solutions!`;

                            const blob = new Blob([receiptText], { type: "text/plain" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `${inv.invoiceNumber}_Receipt.txt`;
                            a.click();
                            URL.revokeObjectURL(url);
                          }}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition-colors inline-flex items-center text-[10px] cursor-pointer"
                          title="Download plain text receipt"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: SIGN UP (NAME, EMAIL, PASSWORD -> 7-DAY FREE TRIAL) */}
      {/* ========================================================================= */}
      {isSignUpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#1a0f12] border border-[#722F37] rounded-2xl w-full max-w-md p-6 md:p-8 shadow-2xl space-y-6 relative">
            <button
              onClick={() => setIsSignUpModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <div className="w-10 h-10 rounded-xl bg-[#8B0000] border border-white/20 flex items-center justify-center text-white mb-2">
                <UserPlus className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-white">Create Your Account</h3>
              <p className="text-xs text-gray-400">
                Sign up to start your <strong className="text-amber-300">7-Day Free Trial</strong> of Power Platform Architect for IP Solutions.
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div className="p-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-200 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{authSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSignUpSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 font-semibold mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={signUpForm.name}
                    onChange={(e) => setSignUpForm({ ...signUpForm, name: e.target.value })}
                    placeholder="e.g. Attorney Sarah Lin"
                    className="w-full bg-black/60 border border-white/20 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={signUpForm.email}
                    onChange={(e) => setSignUpForm({ ...signUpForm, email: e.target.value })}
                    placeholder="name@firm.com"
                    className="w-full bg-black/60 border border-white/20 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={signUpForm.password}
                    onChange={(e) => setSignUpForm({ ...signUpForm, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-black/60 border border-white/20 rounded-xl pl-10 pr-10 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Company / Law Firm (Optional)</label>
                <div className="relative">
                  <Building className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={signUpForm.company}
                    onChange={(e) => setSignUpForm({ ...signUpForm, company: e.target.value })}
                    placeholder="e.g. Apex IP Associates"
                    className="w-full bg-black/60 border border-white/20 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="p-3 rounded-lg bg-black/40 border border-white/10 text-[11px] text-gray-300 space-y-1">
                <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                  <span>Includes 7-Day Free Trial</span>
                </div>
                <p className="text-gray-400">
                  Full unrestricted access to all patent drafting, schema builders, and flow automations. No credit card required upfront.
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-[#8B0000] hover:bg-[#a8131d] text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Start 7-Day Free Trial</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="text-center text-xs text-gray-400">
              Already have an account?{" "}
              <button
                onClick={() => {
                  setIsSignUpModalOpen(false);
                  setIsSignInModalOpen(true);
                }}
                className="text-amber-300 font-bold hover:underline"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: SIGN IN (EMAIL, PASSWORD) */}
      {/* ========================================================================= */}
      {isSignInModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#1a0f12] border border-[#722F37] rounded-2xl w-full max-w-md p-6 md:p-8 shadow-2xl space-y-6 relative">
            <button
              onClick={() => setIsSignInModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <div className="w-10 h-10 rounded-xl bg-[#8B0000] border border-white/20 flex items-center justify-center text-white mb-2">
                <LogIn className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-white">Sign In to Your Account</h3>
              <p className="text-xs text-gray-400">
                Access your IP architecture workspace, subscriptions, and active projects.
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div className="p-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-200 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{authSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSignInSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 font-semibold mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={signInForm.email}
                    onChange={(e) => setSignInForm({ ...signInForm, email: e.target.value })}
                    placeholder="name@firm.com"
                    className="w-full bg-black/60 border border-white/20 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-gray-300 font-semibold">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignInModalOpen(false);
                      setChangePasswordForm((prev) => ({ ...prev, email: signInForm.email || currentUser.email }));
                      setIsChangePasswordModalOpen(true);
                    }}
                    className="text-[11px] text-amber-300 hover:underline"
                  >
                    Change Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={signInForm.password}
                    onChange={(e) => setSignInForm({ ...signInForm, password: e.target.value })}
                    placeholder="Enter your password"
                    className="w-full bg-black/60 border border-white/20 rounded-xl pl-10 pr-10 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Demo Account Autofill Button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSignInForm({
                      email: "akindewum@gmail.com",
                      password: "ContosoIP#2026",
                    });
                  }}
                  className="w-full py-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-[11px] border border-white/10 flex items-center justify-between"
                >
                  <span>Use Demo Enterprise Account</span>
                  <span className="text-amber-300 font-mono">akindewum@gmail.com</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-[#8B0000] hover:bg-[#a8131d] text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="text-center text-xs text-gray-400">
              Don't have an account yet?{" "}
              <button
                onClick={() => {
                  setIsSignInModalOpen(false);
                  setIsSignUpModalOpen(true);
                }}
                className="text-amber-300 font-bold hover:underline"
              >
                Sign Up for Free Trial
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: CHANGE PASSWORD (EMAIL, OLD PASSWORD, NEW PASSWORD) */}
      {/* ========================================================================= */}
      {isChangePasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#1a0f12] border border-[#722F37] rounded-2xl w-full max-w-md p-6 md:p-8 shadow-2xl space-y-6 relative">
            <button
              onClick={() => setIsChangePasswordModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <div className="w-10 h-10 rounded-xl bg-[#722F37] border border-white/20 flex items-center justify-center text-white mb-2">
                <KeyRound className="w-5 h-5 text-amber-300" />
              </div>
              <h3 className="text-xl font-bold text-white">Change Account Password</h3>
              <p className="text-xs text-gray-400">
                Update your credentials anytime to protect your firm's IP portfolios and data.
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div className="p-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-200 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{authSuccess}</span>
              </div>
            )}

            <form onSubmit={handleChangePasswordSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 font-semibold mb-1">Account Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={changePasswordForm.email}
                    onChange={(e) => setChangePasswordForm({ ...changePasswordForm, email: e.target.value })}
                    className="w-full bg-black/60 border border-white/20 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Current Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={changePasswordForm.oldPassword}
                    onChange={(e) => setChangePasswordForm({ ...changePasswordForm, oldPassword: e.target.value })}
                    placeholder="Enter current password (if known)"
                    className="w-full bg-black/60 border border-white/20 rounded-xl pl-10 pr-10 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">New Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={changePasswordForm.newPassword}
                    onChange={(e) => setChangePasswordForm({ ...changePasswordForm, newPassword: e.target.value })}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-black/60 border border-white/20 rounded-xl pl-10 pr-10 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3.5 top-3 text-gray-400 hover:text-white"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Confirm New Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={changePasswordForm.confirmPassword}
                    onChange={(e) => setChangePasswordForm({ ...changePasswordForm, confirmPassword: e.target.value })}
                    placeholder="Re-type new password"
                    className="w-full bg-black/60 border border-white/20 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-[#8B0000] hover:bg-[#a8131d] text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Update Password</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: PAYMENT SUCCESS & ACTIVATION CONFIRMATION */}
      {/* ========================================================================= */}
      {isPaymentSuccessModalOpen && lastProcessedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#1a0f12] border border-green-500/50 rounded-2xl w-full max-w-lg p-6 md:p-8 shadow-2xl space-y-6 relative text-center">
            <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/50 flex items-center justify-center text-green-400 mx-auto">
              <Check className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-green-500/20 text-green-300 border border-green-500/40">
                PayPal Subscription Active
              </span>
              <h3 className="text-2xl font-bold text-white">Payment Successfully Processed!</h3>
              <p className="text-xs text-gray-300 max-w-md mx-auto">
                Thank you, <strong className="text-white">{currentUser.name}</strong>! Your account has been upgraded to{" "}
                <strong className="text-amber-300">{lastProcessedInvoice.planName}</strong> with continuous enterprise access.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-black/50 border border-white/10 text-left text-xs space-y-2">
              <div className="flex justify-between text-gray-300">
                <span>Invoice Number:</span>
                <span className="font-mono font-bold text-white">{lastProcessedInvoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Amount Paid:</span>
                <span className="font-bold text-green-400">${lastProcessedInvoice.amountUSD.toFixed(2)} USD</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Payment Gateway:</span>
                <span className="font-semibold text-white">PayPal Recurring Billing</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Transaction Ref:</span>
                <span className="font-mono text-gray-400">{lastProcessedInvoice.paypalTransactionId}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setIsPaymentSuccessModalOpen(false)}
                className="flex-1 py-3 rounded-xl bg-[#8B0000] hover:bg-[#a8131d] text-white font-bold text-xs tracking-wide transition-colors cursor-pointer"
              >
                Return to Architecture Workspace
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
