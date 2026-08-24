import React, { useState, useEffect } from "react";
import {
  Bell,
  Mail,
  CheckCircle2,
  AlertTriangle,
  Send,
  RefreshCw,
  Clock,
  Shield,
  FileCheck,
  Check,
  X,
  Info,
  Calendar,
  Sparkles,
  Inbox,
} from "lucide-react";
import { UserAccount, BillingEmailAlertSettings } from "../../types";
import { saveEmailAlertSettings, sendTestEmailAlert } from "../../services/paypalService";

interface EmailAlertsSettingsProps {
  currentUser: UserAccount;
  onUserUpdated: (updatedUser: UserAccount) => void;
}

export const EmailAlertsSettings: React.FC<EmailAlertsSettingsProps> = ({
  currentUser,
  onUserUpdated,
}) => {
  const [formData, setFormData] = useState<BillingEmailAlertSettings>({
    billingEmail: currentUser.emailAlertSettings?.billingEmail || currentUser.email,
    notifyTrialExpiring: currentUser.emailAlertSettings?.notifyTrialExpiring ?? true,
    notifyBeforeRenewal: currentUser.emailAlertSettings?.notifyBeforeRenewal ?? true,
    renewalNoticeDays: currentUser.emailAlertSettings?.renewalNoticeDays ?? 3,
    notifyOnPaymentSuccess: currentUser.emailAlertSettings?.notifyOnPaymentSuccess ?? true,
    notifyOnSubscriptionChange: currentUser.emailAlertSettings?.notifyOnSubscriptionChange ?? true,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null);

  // Test Alert Simulator state
  const [testAlertType, setTestAlertType] = useState<
    "renewal_reminder" | "trial_expiring" | "plan_changed" | "payment_receipt"
  >("renewal_reminder");
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testSuccessMessage, setTestSuccessMessage] = useState<string | null>(null);
  const [testErrorMessage, setTestErrorMessage] = useState<string | null>(null);

  // Synchronize when currentUser updates
  useEffect(() => {
    if (currentUser.emailAlertSettings) {
      setFormData({
        billingEmail: currentUser.emailAlertSettings.billingEmail || currentUser.email,
        notifyTrialExpiring: currentUser.emailAlertSettings.notifyTrialExpiring ?? true,
        notifyBeforeRenewal: currentUser.emailAlertSettings.notifyBeforeRenewal ?? true,
        renewalNoticeDays: currentUser.emailAlertSettings.renewalNoticeDays ?? 3,
        notifyOnPaymentSuccess: currentUser.emailAlertSettings.notifyOnPaymentSuccess ?? true,
        notifyOnSubscriptionChange: currentUser.emailAlertSettings.notifyOnSubscriptionChange ?? true,
      });
    }
  }, [currentUser]);

  const handleToggle = (key: keyof BillingEmailAlertSettings) => {
    setFormData((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccessMessage(null);
    setSaveErrorMessage(null);
    setIsSaving(true);

    try {
      const response = await saveEmailAlertSettings(currentUser.email, formData);
      onUserUpdated(response.user);
      setSaveSuccessMessage(response.message || "Email alert preferences saved successfully.");
      setTimeout(() => setSaveSuccessMessage(null), 5000);
    } catch (err: any) {
      setSaveErrorMessage(err.message || "Failed to save email alert settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTriggerTestAlert = async () => {
    setTestSuccessMessage(null);
    setTestErrorMessage(null);
    setIsSendingTest(true);

    try {
      const response = await sendTestEmailAlert(currentUser.email, testAlertType);
      setTestSuccessMessage(response.message || "Simulated notification dispatched successfully.");
      setTimeout(() => setTestSuccessMessage(null), 6000);
    } catch (err: any) {
      setTestErrorMessage(err.message || "Failed to send test alert notification.");
    } finally {
      setIsSendingTest(false);
    }
  };

  return (
    <div className="rounded-2xl bg-[#160d10] border border-[#722F37]/50 overflow-hidden shadow-2xl p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#722F37]/40 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-red-500/20 text-red-300 border border-red-500/30">
              <Bell className="w-5 h-5 text-amber-300" />
            </span>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <span>Billing & Renewal Email Notifications</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-green-500/20 text-green-300 border border-green-500/40">
                Live Dispatcher
              </span>
            </h3>
          </div>
          <p className="text-xs text-gray-300 max-w-2xl leading-relaxed">
            Configure automated email notifications for upcoming subscription renewals, 7-Day trial expiration warnings,
            and downloadable PDF tax receipts.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-400 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 self-start sm:self-auto">
          <Inbox className="w-4 h-4 text-amber-400" />
          <span>Active Recipient: </span>
          <span className="text-white font-mono font-semibold">{formData.billingEmail}</span>
        </div>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Recipient Email Address Input */}
        <div className="bg-black/30 border border-[#722F37]/30 rounded-xl p-4 md:p-5 space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
            Billing Notification Inbox
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={formData.billingEmail}
                onChange={(e) => setFormData({ ...formData, billingEmail: e.target.value })}
                placeholder="billing@contosolaw.com"
                className="w-full bg-black/60 border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500 font-mono"
              />
            </div>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, billingEmail: currentUser.email })}
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              Use Account Email ({currentUser.email})
            </button>
          </div>
          <p className="text-[11px] text-gray-400">
            Official billing invoices, payment confirmations, and auto-renewal alerts will be delivered to this address.
          </p>
        </div>

        {/* Toggles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 1. Renewal Reminders Toggle */}
          <div className="bg-black/30 border border-[#722F37]/30 rounded-xl p-4 space-y-3 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span className="font-bold text-white text-xs">Upcoming Renewal Reminders</span>
                </div>
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  Receive advance notice prior to recurring PayPal subscription billing charges.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleToggle("notifyBeforeRenewal")}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  formData.notifyBeforeRenewal ? "bg-emerald-600" : "bg-gray-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    formData.notifyBeforeRenewal ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Advance Notice Days Selector */}
            {formData.notifyBeforeRenewal && (
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-gray-400 text-[11px]">Notice timing:</span>
                <div className="flex items-center gap-1.5">
                  {[1, 3, 7].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setFormData({ ...formData, renewalNoticeDays: days as 1 | 3 | 7 })}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                        formData.renewalNoticeDays === days
                          ? "bg-amber-500/30 text-amber-300 border border-amber-500/50"
                          : "bg-white/5 text-gray-400 hover:text-white border border-white/10"
                      }`}
                    >
                      {days} {days === 1 ? "day" : "days"} prior
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 2. 7-Day Trial Expiration Warnings Toggle */}
          <div className="bg-black/30 border border-[#722F37]/30 rounded-xl p-4 space-y-3 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-white text-xs">7-Day Trial Expiration Warnings</span>
                </div>
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  Sends reminders at 48 hours and 24 hours prior to your 7-Day Free Trial conclusion.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleToggle("notifyTrialExpiring")}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  formData.notifyTrialExpiring ? "bg-emerald-600" : "bg-gray-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    formData.notifyTrialExpiring ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
            <div className="pt-1 text-[10px] text-gray-400">
              Triggered automatically: 2 days & 1 day before trial end
            </div>
          </div>

          {/* 3. Payment Success & Invoice PDF Delivery */}
          <div className="bg-black/30 border border-[#722F37]/30 rounded-xl p-4 space-y-3 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-blue-400" />
                  <span className="font-bold text-white text-xs">Payment Receipts & Tax Invoices</span>
                </div>
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  Automatically delivers official PDF tax receipts and transaction confirmations after each successful charge.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleToggle("notifyOnPaymentSuccess")}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  formData.notifyOnPaymentSuccess ? "bg-emerald-600" : "bg-gray-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    formData.notifyOnPaymentSuccess ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
            <div className="pt-1 text-[10px] text-gray-400">
              Includes formatted PDF transaction record with PayPal ID
            </div>
          </div>

          {/* 4. Plan & Billing Cycle Change Notices */}
          <div className="bg-black/30 border border-[#722F37]/30 rounded-xl p-4 space-y-3 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-purple-400" />
                  <span className="font-bold text-white text-xs">Subscription & Status Changes</span>
                </div>
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  Sends confirmation notices when upgrading, modifying auto-renewal preferences, or pausing plans.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleToggle("notifyOnSubscriptionChange")}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  formData.notifyOnSubscriptionChange ? "bg-emerald-600" : "bg-gray-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    formData.notifyOnSubscriptionChange ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
            <div className="pt-1 text-[10px] text-gray-400">
              Instant security notification on tier transitions
            </div>
          </div>
        </div>

        {/* Save Preferences Feedback Banner */}
        {saveSuccessMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2.5 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-medium">{saveSuccessMessage}</span>
          </div>
        )}

        {saveErrorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs flex items-center gap-2.5 animate-fadeIn">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="font-medium">{saveErrorMessage}</span>
          </div>
        )}

        {/* Submit Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl bg-[#8B0000] hover:bg-[#a8131d] text-white font-bold text-xs shadow-lg flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Saving Preferences...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Save Notification Preferences</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* ========================================================================= */}
      {/* TEST ALERT DISPATCHER (SIMULATOR FOR ARCHITECT & COMPLIANCE VERIFICATION) */}
      {/* ========================================================================= */}
      <div className="pt-6 border-t border-[#722F37]/40 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h4 className="text-sm font-bold text-white">Live Email Alert Simulation Hub</h4>
            </div>
            <p className="text-[11px] text-gray-400">
              Trigger a test email dispatch to verify deliverability and layout for your configured billing inbox.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={testAlertType}
              onChange={(e) => setTestAlertType(e.target.value as any)}
              className="bg-black/60 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-red-500 cursor-pointer"
            >
              <option value="renewal_reminder">Upcoming Renewal Reminder</option>
              <option value="trial_expiring">7-Day Trial Expiration Warning</option>
              <option value="plan_changed">Subscription Status / Plan Changed</option>
              <option value="payment_receipt">Payment Receipt & Invoice PDF Notice</option>
            </select>

            <button
              type="button"
              onClick={handleTriggerTestAlert}
              disabled={isSendingTest}
              className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/15 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSendingTest ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
              ) : (
                <Send className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span>Send Test Alert</span>
            </button>
          </div>
        </div>

        {/* Test Alert Feedback */}
        {testSuccessMessage && (
          <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs flex items-center gap-2.5 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="space-y-0.5">
              <span className="font-bold">{testSuccessMessage}</span>
              <div className="text-[10px] text-gray-300 font-mono">
                Dispatched to: {formData.billingEmail} • Timestamp: {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        )}

        {testErrorMessage && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2.5 animate-fadeIn">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{testErrorMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
};
