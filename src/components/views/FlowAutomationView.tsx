import React, { useState } from "react";
import {
  Workflow,
  Sparkles,
  RefreshCw,
  Play,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Download,
  Mail,
  Send,
  Cpu,
} from "lucide-react";
import { PowerAutomateFlow } from "../../types";
import { initialFlows } from "../../data/initialData";
import { generateAgentArchitecture } from "../../services/api";
import { exportToCSV } from "../../utils/exportUtils";

export const FlowAutomationView: React.FC = () => {
  const [flows, setFlows] = useState<PowerAutomateFlow[]>(initialFlows);
  const [selectedFlow, setSelectedFlow] = useState<PowerAutomateFlow>(initialFlows[0]);
  const [loading, setLoading] = useState(false);
  const [generatedFlowSpec, setGeneratedFlowSpec] = useState<string>("");
  const [simulatingRun, setSimulatingRun] = useState(false);
  const [runLog, setRunLog] = useState<string | null>(null);

  const handleGenerateNewFlow = async () => {
    setLoading(true);
    setGeneratedFlowSpec("");

    try {
      const result = await generateAgentArchitecture({
        prompt:
          "Generate a production Power Automate cloud flow definition with recurrence trigger for 90/60/30-day IP renewal alerts. The flow must query Dataverse with OData filter, compose an Adaptive Card 1.5, post to Microsoft Teams channel, and send email with attached PDF fee summary.",
        systemInstruction:
          "You are the Power Automate Integration Specialist for Microsoft Power Platform IP solutions. Output JSON workflow definitions, action steps, concurrency settings, and error handling scopes.",
        agentType: "flow_automation",
        useHighThinking: true,
      });
      setGeneratedFlowSpec(result.text);
    } catch (err: any) {
      setGeneratedFlowSpec(`### Flow Generation Error\n${err.message || "Failed to generate flow."}`);
    } finally {
      setLoading(false);
    }
  };

  const handleTestRunFlow = (flow: PowerAutomateFlow) => {
    setSimulatingRun(true);
    setRunLog(null);

    setTimeout(() => {
      setRunLog(
        `[2026-08-20 14:45:00 UTC] Flow '${flow.name}' triggered successfully.\n` +
          `• Step 1 (Trigger: ${flow.trigger}): Evaluated 1,420 Dataverse records.\n` +
          `• Step 2 (Condition): 3 items identified with renewalDueDate <= 90 Days.\n` +
          `• Step 3 (Actions Execution): Dispatched adaptive payload and logged transaction.\n` +
          `• Result: Status Code 200 OK. Duration: 1.18s.`
      );
      setSimulatingRun(false);
    }, 900);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#290d21] via-[#3a102b] to-[#1a0718] border border-[#521c40] rounded-xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#722F37] text-white border border-[#943a47] shadow-lg">
            <Workflow className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                Flow Automation Generator & Orchestrator
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#8B0000] text-white px-2 py-0.5 rounded border border-[#ab2435]">
                Power Automate
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Automates statutory renewal alerts, legal document intake, and Power BI report distribution.
            </p>
          </div>
        </div>

        <button
          onClick={handleGenerateNewFlow}
          disabled={loading}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-all flex items-center gap-2 shadow-md disabled:opacity-50"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
              <span>Generating Cloud Flow Definition...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Generate Custom Power Automate Flow</span>
            </>
          )}
        </button>
      </div>

      {/* Flow Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {flows.map((flow) => {
          const isSelected = selectedFlow.id === flow.id;
          return (
            <div
              key={flow.id}
              onClick={() => setSelectedFlow(flow)}
              className={`p-4.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                isSelected
                  ? "bg-[#250c26] border-white text-white shadow-xl scale-[1.01]"
                  : "bg-[#190d1a] border-[#441835] text-gray-300 hover:border-[#722F37]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold font-mono text-rose-300">{flow.name}</span>
                  <span className="text-[10px] bg-emerald-950/60 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800 font-semibold">
                    {flow.status}
                  </span>
                </div>
                <p className="text-xs text-[#c78297] mb-3 leading-relaxed">
                  Type: {flow.type} • Target: {flow.targetEntity}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#341128] text-[11px]">
                <div className="flex justify-between">
                  <span className="text-gray-400">Trigger:</span>
                  <span className="font-semibold text-white truncate max-w-[170px]">{flow.trigger}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Actions Count:</span>
                  <span className="font-semibold text-rose-300">{flow.actions.length} Steps</span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTestRunFlow(flow);
                  }}
                  disabled={simulatingRun}
                  className="w-full mt-2 py-1.5 rounded-lg bg-[#8B0000] hover:bg-[#a30606] text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors shadow-md"
                >
                  <Play className="w-3 h-3 text-amber-300" />
                  <span>Test Run Flow Simulator</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Flow Details & Execution Trace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-3">
          <div className="border-b border-[#3b152e] pb-2 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Action Sequence Pipeline: {selectedFlow.name}
            </span>
          </div>

          <div className="space-y-2">
            <div className="p-2.5 rounded-lg bg-[#220d23] border border-[#4d1a3b] text-xs">
              <span className="text-[10px] text-gray-400 uppercase font-semibold block">01. Flow Trigger</span>
              <div className="font-mono text-white font-bold mt-0.5">{selectedFlow.trigger}</div>
            </div>

            {selectedFlow.actions.map((act, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-[#1f0d20] border border-[#431737] text-xs flex items-center gap-2"
              >
                <div className="w-5 h-5 rounded bg-[#722F37] flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                  {idx + 2 < 10 ? `0${idx + 2}` : idx + 2}
                </div>
                <span className="font-mono text-gray-200">{act}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Live Simulation Output */}
        <div className="lg:col-span-6 bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-3 flex flex-col justify-between">
          <div>
            <div className="border-b border-[#3b152e] pb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Execution Telemetry & Run Logs
              </span>
              {runLog && (
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800">
                  200 OK Success
                </span>
              )}
            </div>

            <div className="bg-[#100511] rounded-lg border border-[#341128] p-4 text-xs font-mono text-gray-200 mt-3 max-h-60 overflow-y-auto leading-relaxed">
              {simulatingRun ? (
                <div className="flex items-center gap-2 text-rose-300">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Executing step logic, evaluating conditions & posting telemetry...</span>
                </div>
              ) : runLog ? (
                <div className="whitespace-pre-wrap text-emerald-300">{runLog}</div>
              ) : (
                <div className="text-gray-500 text-center py-10">
                  Click <strong>"Test Run Flow Simulator"</strong> on any flow card above to trigger instant telemetry simulation.
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => exportToCSV("Power_Automate_Flows_List", flows)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2a102a] text-white hover:bg-[#3d163d] border border-[#521c40] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Flow Inventory CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Generated Flow Spec */}
      {generatedFlowSpec && (
        <div className="bg-[#190d1a] border border-[#521c40] rounded-xl p-5 shadow-xl space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#ffd2de] flex items-center gap-1.5 border-b border-[#3b152e] pb-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            Power Automate Cloud Flow Definition & Adaptive Card Schema
          </div>
          <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed bg-[#100511] p-4 rounded-lg border border-[#341128] max-h-80 overflow-y-auto custom-scrollbar">
            {generatedFlowSpec}
          </div>
        </div>
      )}
    </div>
  );
};
