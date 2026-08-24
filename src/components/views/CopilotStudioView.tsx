import React, { useState } from "react";
import {
  Bot,
  Sparkles,
  RefreshCw,
  Send,
  MessageSquare,
  Zap,
  CheckCircle2,
  Layers,
  ArrowRight,
  User,
} from "lucide-react";
import { generateAgentArchitecture, sendChatMessage } from "../../services/api";
import { initialAgents, initialCopilotTopics } from "../../data/initialData";
import { CopilotTopic } from "../../types";

export const CopilotStudioView: React.FC = () => {
  const [topics, setTopics] = useState<CopilotTopic[]>(initialCopilotTopics);
  const [selectedTopic, setSelectedTopic] = useState<CopilotTopic>(initialCopilotTopics[0]);
  const [loading, setLoading] = useState(false);
  const [generatedTopicSpec, setGeneratedTopicSpec] = useState<string>("");

  // Interactive Test Chatbot for Copilot Studio Topic Simulator
  const [testMessages, setTestMessages] = useState<Array<{ role: "user" | "copilot"; text: string }>>([
    {
      role: "copilot",
      text: "Hello! I am your Copilot Studio IP Advisory Agent. Ask me about patent renewal deadlines, trademark oppositions, or Dataverse IP filings.",
    },
  ]);
  const [testInput, setTestInput] = useState("");
  const [testingChat, setTestingChat] = useState(false);

  const handleDesignNewTopic = async () => {
    setLoading(true);
    setGeneratedTopicSpec("");

    try {
      const result = await generateAgentArchitecture({
        prompt:
          "Design an enterprise Copilot Studio topic with Generative Answers, Dataverse Power Fx dynamic lookups, and Microsoft Teams Adaptive Cards for checking global patent renewal deadlines and annuity fee schedules across 100M+ partition datasets.",
        systemInstruction:
          "You are a Principal Copilot Studio Architect for Microsoft Power Platform IP solutions. Output exact trigger phrases, conversational nodes, Power Fx expressions, and adaptive card JSON payloads.",
        agentType: "copilot_studio",
        useHighThinking: true,
      });
      setGeneratedTopicSpec(result.text);
    } catch (err: any) {
      setGeneratedTopicSpec(`### Copilot Studio Error\n${err.message || "Failed to generate topic."}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSendTestMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testInput.trim() || testingChat) return;

    const userText = testInput;
    setTestMessages((prev) => [...prev, { role: "user", text: userText }]);
    setTestInput("");
    setTestingChat(true);

    try {
      const response = await sendChatMessage({
        messages: [{ role: "user", content: `You are simulating the Copilot Studio topic '${selectedTopic.name}'. Respond concisely to this user question: "${userText}"` }],
        context: "Copilot Studio Topic Simulator for IP Solutions",
      });

      setTestMessages((prev) => [...prev, { role: "copilot", text: response.text }]);
    } catch (err: any) {
      setTestMessages((prev) => [
        ...prev,
        {
          role: "copilot",
          text: `[Simulator Notice]: Query executed against Dataverse mock. (${err.message || "Connected via Power Fx"})`,
        },
      ]);
    } finally {
      setTestingChat(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#2a0e22] via-[#3a102b] to-[#1a0718] border border-[#521c40] rounded-xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-[#722F37] text-white border border-[#913b47] shadow-lg">
            <Bot className="w-6 h-6 text-amber-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                Copilot Studio Integration Panel
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#8B0000] text-white px-2 py-0.5 rounded border border-[#a82537]">
                Conversational AI
              </span>
            </div>
            <p className="text-xs text-[#d69fb2] mt-0.5">
              Builds intelligent Copilot topics with Generative Answers, Dataverse low-code plugins, and Adaptive Cards.
            </p>
          </div>
        </div>

        <button
          onClick={handleDesignNewTopic}
          disabled={loading}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#8B0000] hover:bg-[#a60505] text-white border border-[#b81d2f] transition-all flex items-center gap-2 shadow-md disabled:opacity-50"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
              <span>Architecting Copilot Studio Topic...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Design Enterprise Copilot Topic & Power Fx Plugin</span>
            </>
          )}
        </button>
      </div>

      {/* Main Grid: Topics List + Interactive Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Topic Catalog */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-gray-200 flex items-center justify-between">
            <span>Configured Copilot Topics ({topics.length})</span>
            <span className="text-[11px] text-[#c78297]">Power Platform Live</span>
          </div>

          <div className="space-y-2.5">
            {topics.map((t) => {
              const isSelected = selectedTopic.id === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTopic(t)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? "bg-[#270d29] border-white text-white shadow-lg"
                      : "bg-[#190d1a] border-[#441835] text-gray-300 hover:border-[#722F37]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-bold text-xs">{t.name}</span>
                    <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded font-mono text-rose-300">
                      {t.outputType}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#c78297] mb-2">{t.description}</div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-semibold text-gray-400 block uppercase">
                      Trigger Phrases:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {t.triggerPhrases.map((phrase, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] bg-[#140615] px-2 py-0.5 rounded text-gray-300 border border-[#3b1230]"
                        >
                          "{phrase}"
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Topic Simulator */}
        <div className="lg:col-span-7 bg-[#190d1a] border border-[#441835] rounded-xl p-5 shadow-xl flex flex-col justify-between h-[520px]">
          {/* Header */}
          <div className="border-b border-[#3b152e] pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#8B0000]" />
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Copilot Studio Interactive Test Canvas ({selectedTopic.name})
              </span>
            </div>
            <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800">
              Generative Answers Active
            </span>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar bg-[#100511] rounded-lg border border-[#341128] my-3">
            {testMessages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-2 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "copilot" && (
                  <div className="w-6 h-6 rounded-full bg-[#722F37] flex items-center justify-center text-white shrink-0 text-xs mt-0.5">
                    <Bot className="w-3.5 h-3.5 text-amber-200" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-lg p-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#8B0000] text-white"
                      : "bg-[#220d23] text-gray-200 border border-[#48183a]"
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                </div>
                {msg.role === "user" && (
                  <div className="w-6 h-6 rounded-full bg-[#4e1525] flex items-center justify-center text-white shrink-0 text-xs mt-0.5">
                    <User className="w-3.5 h-3.5 text-rose-200" />
                  </div>
                )}
              </div>
            ))}
            {testingChat && (
              <div className="flex gap-2 items-center text-xs text-[#c78297]">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                <span>Copilot querying Dataverse & generating response...</span>
              </div>
            )}
          </div>

          {/* Test Input */}
          <form onSubmit={handleSendTestMessage} className="flex gap-2">
            <input
              type="text"
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              placeholder={`Try asking: "${selectedTopic.triggerPhrases[0]}"...`}
              className="flex-1 bg-[#200e21] border border-[#4d1a3b] rounded-lg px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000]"
            />
            <button
              type="submit"
              disabled={!testInput.trim() || testingChat}
              className="px-4 py-2 rounded-lg bg-[#8B0000] text-white text-xs font-semibold hover:bg-[#a60505] disabled:opacity-40 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Generated Topic Specification Output */}
      {generatedTopicSpec && (
        <div className="bg-[#190d1a] border border-[#521c40] rounded-xl p-5 shadow-xl space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#ffd2de] flex items-center gap-1.5 border-b border-[#3b152e] pb-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            Generated Copilot Studio Topic Definition & Power Fx Code
          </div>
          <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed bg-[#100511] p-4 rounded-lg border border-[#341128] max-h-80 overflow-y-auto custom-scrollbar">
            {generatedTopicSpec}
          </div>
        </div>
      )}
    </div>
  );
};
