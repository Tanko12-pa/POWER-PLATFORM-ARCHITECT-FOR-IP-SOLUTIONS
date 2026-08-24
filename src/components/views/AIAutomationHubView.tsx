import React, { useState } from "react";
import {
  Cpu,
  Sparkles,
  RefreshCw,
  Zap,
  FileSearch,
  CheckCircle2,
  Layers,
  ArrowRight,
  Play,
} from "lucide-react";
import { generateAgentArchitecture } from "../../services/api";
import { initialAgents, initialAIModels } from "../../data/initialData";
import { AIBuilderModel } from "../../types";

export const AIAutomationHubView: React.FC = () => {
  const automationAgent = initialAgents[2];
  const [models, setModels] = useState<AIBuilderModel[]>(initialAIModels);
  const [loading, setLoading] = useState(false);
  const [orchestrationSpec, setOrchestrationSpec] = useState<string>("");
  const [testDocumentText, setTestDocumentText] = useState(
    `UNITED STATES PATENT AND TRADEMARK OFFICE\nApplication No: 18/492,019\nExaminer: Dr. Sarah Lin (Art Unit 2145)\nTitle: Multi-Agent Orchestration Architecture for Enterprise Knowledge Graphs\nNotice of Non-Final Rejection: Claims 1-14 rejected under 35 U.S.C. 103 as unpatentable over US Patent Pub 2021/0192812 in view of European Patent 3,114,892. Statutory response deadline is 3 months from mail date (Nov 20, 2026).`
  );
  const [extractedEntities, setExtractedEntities] = useState<any>(null);
  const [analyzingDoc, setAnalyzingDoc] = useState(false);

  const handleRecommendOrchestration = async () => {
    setLoading(true);
    setOrchestrationSpec("");

    try {
      const result = await generateAgentArchitecture({
        prompt:
          "Recommend enterprise AI Builder models, Copilot Studio hybrid plugin topics, and Power Automate flows for automating high-volume IP document processing (Office Actions, Patent Claims, Trademark Opposition Filings, and Annuity Defaults).",
        systemInstruction: automationAgent.systemPrompt,
        agentType: "automation_intelligence",
        useHighThinking: true,
      });
      setOrchestrationSpec(result.text);
    } catch (err: any) {
      setOrchestrationSpec(
        `### AI Orchestration Notice\n${err.message || "Failed to generate recommendation."}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRunModelExtraction = () => {
    setAnalyzingDoc(true);
    setTimeout(() => {
      setExtractedEntities({
        applicationNumber: "18/492,019",
        examiner: "Dr. Sarah Lin (Art Unit 2145)",
        statutoryGrounds: "35 U.S.C. 103 (Obviousness)",
        priorArtCitations: ["US Pub 2021/0192812", "EP 3,114,892"],
        statutoryDeadline: "2026-11-20 (3 Months from mail date)",
        aiConfidence: "98.6%",
        recommendedFlow: "Trigger IP_Renewal_Alert_Teams + Assign Outside Counsel Task",
      });
      setAnalyzingDoc(false);
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#290d21] via-[#3d112e] to-[#1b0819] border border-[#521c40] rounded-xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#9E2A2B] text-white border border-[#b83c3e] shadow-lg">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                AI & Automation Hub
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#9E2A2B]/80 text-white px-2 py-0.5 rounded border border-[#bd393b]">
                Agent 03
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Orchestrates AI Builder models (Classification, Extraction, OCR) and low-code plugins across Dataverse.
            </p>
          </div>
        </div>

        <button
          onClick={handleRecommendOrchestration}
          disabled={loading}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-all flex items-center gap-2 shadow-md disabled:opacity-50"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
              <span>Synthesizing AI Hub Strategy...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Recommend AI Builder & Orchestration Patterns</span>
            </>
          )}
        </button>
      </div>

      {/* AI Builder Models Catalog */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {models.map((model) => (
          <div
            key={model.id}
            className="bg-[#190d1a] border border-[#441835] rounded-xl p-4.5 shadow-xl hover:border-[#8B0000] transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-white truncate">{model.name}</span>
                <span className="text-[10px] font-semibold bg-emerald-950/60 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                  {model.accuracy}% Acc
                </span>
              </div>
              <p className="text-xs text-[#c78297] mb-3 leading-relaxed">{model.description}</p>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#341128] text-[11px]">
              <div className="flex justify-between text-gray-300">
                <span className="text-gray-400">Task Type:</span>
                <span className="font-semibold text-white">{model.taskType}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span className="text-gray-400">Input Data:</span>
                <span className="font-semibold text-rose-300">{model.dataType}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span className="text-gray-400">Status:</span>
                <span className="font-semibold text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  {model.status}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Live AI Builder Model Tester & Entity Extraction Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-[#3b152e] pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-200 flex items-center gap-1.5">
              <FileSearch className="w-4 h-4 text-rose-400" />
              AI Builder Entity Extraction Sandbox (Legal OCR)
            </span>
          </div>

          <p className="text-xs text-[#b88c9e]">
            Paste incoming office action notice or patent disclosure text to test real-time entity recognition:
          </p>

          <textarea
            rows={6}
            value={testDocumentText}
            onChange={(e) => setTestDocumentText(e.target.value)}
            className="w-full bg-[#100511] border border-[#3c1330] rounded-lg p-3 text-xs text-white font-mono leading-relaxed focus:outline-none focus:border-[#8B0000]"
          />

          <button
            onClick={handleRunModelExtraction}
            disabled={analyzingDoc}
            className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-[#722F37] hover:bg-[#8f3a47] text-white border border-[#9b3a49] transition-all flex items-center justify-center gap-2 shadow-md"
          >
            {analyzingDoc ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Running AI Builder Model Inference...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-amber-300" />
                <span>Execute Model Inference on Document</span>
              </>
            )}
          </button>
        </div>

        {/* Results of Inference */}
        <div className="lg:col-span-6 bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl space-y-3 flex flex-col">
          <div className="flex items-center justify-between border-b border-[#3b152e] pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Extracted Legal Metadata & Actionable Telemetry
            </span>
            {extractedEntities && (
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800">
                Confidence: {extractedEntities.aiConfidence}
              </span>
            )}
          </div>

          <div className="flex-1 bg-[#100511] rounded-lg border border-[#341128] p-4 text-xs">
            {extractedEntities ? (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded bg-[#1f0d20] border border-[#431737]">
                    <span className="text-gray-400 block text-[10px]">Application No:</span>
                    <span className="font-mono font-bold text-rose-300">{extractedEntities.applicationNumber}</span>
                  </div>
                  <div className="p-2 rounded bg-[#1f0d20] border border-[#431737]">
                    <span className="text-gray-400 block text-[10px]">Statutory Deadline:</span>
                    <span className="font-bold text-amber-300">{extractedEntities.statutoryDeadline}</span>
                  </div>
                </div>

                <div className="p-2.5 rounded bg-[#1f0d20] border border-[#431737] space-y-1">
                  <span className="text-gray-400 block text-[10px]">Examiner & Grounds:</span>
                  <div className="font-medium text-white">{extractedEntities.examiner}</div>
                  <div className="text-[11px] text-rose-200">{extractedEntities.statutoryGrounds}</div>
                </div>

                <div className="p-2.5 rounded bg-[#1f0d20] border border-[#431737] space-y-1">
                  <span className="text-gray-400 block text-[10px]">Identified Prior Art:</span>
                  <div className="font-mono text-white text-[11px]">
                    {extractedEntities.priorArtCitations.join(", ")}
                  </div>
                </div>

                <div className="p-2.5 rounded bg-emerald-950/40 border border-emerald-800 text-[11px] text-emerald-200">
                  <strong>Triggered Power Automate Action:</strong> {extractedEntities.recommendedFlow}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500 text-xs">
                Click <strong>"Execute Model Inference on Document"</strong> to parse legal clauses, deadlines, and prior art citations.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recommended Orchestration Specification Output */}
      {orchestrationSpec && (
        <div className="bg-[#190d1a] border border-[#521c40] rounded-xl p-5 shadow-xl space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#ffd2de] flex items-center gap-1.5 border-b border-[#3b152e] pb-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            AI Hub & Copilot Studio Orchestration Blueprint
          </div>
          <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed bg-[#100511] p-4 rounded-lg border border-[#341128] max-h-80 overflow-y-auto custom-scrollbar">
            {orchestrationSpec}
          </div>
        </div>
      )}
    </div>
  );
};
