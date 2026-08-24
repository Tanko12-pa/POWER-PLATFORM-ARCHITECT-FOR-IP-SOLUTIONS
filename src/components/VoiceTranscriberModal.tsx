import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  X,
  Sparkles,
  RefreshCw,
  FileText,
  Copy,
  Check,
  Volume2,
  UploadCloud,
  Radio,
  Download,
  ArrowRight,
  ShieldCheck,
  Bot,
  Layers,
  Sliders,
} from "lucide-react";
import { transcribeAudioSpec } from "../services/api";

interface VoiceTranscriberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplySpec?: (spec: string) => void;
  onSendToChat?: (text: string) => void;
}

export const VoiceTranscriberModal: React.FC<VoiceTranscriberModalProps> = ({
  isOpen,
  onClose,
  onApplySpec,
  onSendToChat,
}) => {
  const [activeMode, setActiveMode] = useState<"live_mic" | "audio_file" | "audio_stream">("live_mic");
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimText, setInterimText] = useState("");
  const [structuredSpec, setStructuredSpec] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [recognitionError, setRecognitionError] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [audioStreamUrl, setAudioStreamUrl] = useState("");
  const [selectedActionType, setSelectedActionType] = useState("patent_meeting_transcription");

  const recognitionRef = useRef<any>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Setup Web Speech API & Audio Visualizer
  useEffect(() => {
    if (!isOpen) {
      cleanupAudio();
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event: any) => {
        let finalTranscript = "";
        let currentInterim = "";

        for (let i = 0; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + " ";
          } else {
            currentInterim += event.results[i][0].transcript + " ";
          }
        }

        if (finalTranscript) {
          setTranscript((prev) => (prev ? `${prev} ${finalTranscript}` : finalTranscript).trim());
        }
        setInterimText(currentInterim.trim());
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        if (event.error !== "no-speech") {
          setRecognitionError(`Audio feed notice (${event.error}). You can continue or edit notes directly.`);
        }
      };

      recognition.onend = () => {
        if (isRecording) {
          try {
            recognition.start();
          } catch (e) {
            setIsRecording(false);
          }
        }
      };

      recognitionRef.current = recognition;
    } else {
      setRecognitionError(
        "Web Speech API recognition is not natively available in this browser. You can record audio via MediaRecorder or upload audio files to transcribe with Gemini AI directly."
      );
    }

    return () => {
      cleanupAudio();
    };
  }, [isOpen]);

  const cleanupAudio = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch (e) {}
      audioContextRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    setIsRecording(false);
    setAudioLevel(0);
  };

  const startAudioVisualizer = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateMeter = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
        animationFrameRef.current = requestAnimationFrame(updateMeter);
      };
      updateMeter();

      // Also setup MediaRecorder for direct audio stream capture
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };
      recorder.start(1000);
      mediaRecorderRef.current = recorder;
    } catch (err: any) {
      console.warn("Could not start visualizer/stream:", err);
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      cleanupAudio();
    } else {
      setRecognitionError("");
      try {
        await startAudioVisualizer();
        recognitionRef.current?.start();
        setIsRecording(true);
      } catch (err: any) {
        console.error(err);
        setRecognitionError("Failed to access microphone audio feed. Please allow microphone permissions.");
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setTranscript(`[Audio File Selected: ${file.name} (${Math.round(file.size / 1024)} KB)]`);
    }
  };

  const handleProcessTranscript = async () => {
    setLoading(true);
    setStructuredSpec("");

    try {
      // If an audio file was uploaded, convert to base64 and transcribe directly via Gemini Multimodal
      if (selectedFile) {
        const reader = new FileReader();
        reader.onload = async () => {
          const base64Data = (reader.result as string).split(",")[1];
          try {
            const response = await transcribeAudioSpec({
              audioBase64: base64Data,
              mimeType: selectedFile.type || "audio/mp3",
              actionType: selectedActionType,
            });
            setStructuredSpec(response.formattedSpec);
          } catch (err: any) {
            setStructuredSpec(`### Transcription Error\n${err.message || "Failed to process audio feed"}`);
          } finally {
            setLoading(false);
          }
        };
        reader.readAsDataURL(selectedFile);
        return;
      }

      // If recorded chunks exist and transcript is empty or needs deep analysis
      if (audioChunksRef.current.length > 0 && !transcript.trim()) {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onload = async () => {
          const base64Data = (reader.result as string).split(",")[1];
          try {
            const response = await transcribeAudioSpec({
              audioBase64: base64Data,
              mimeType: "audio/webm",
              actionType: selectedActionType,
            });
            setStructuredSpec(response.formattedSpec);
          } catch (err: any) {
            setStructuredSpec(`### Audio Stream Error\n${err.message || "Failed to analyze audio stream"}`);
          } finally {
            setLoading(false);
          }
        };
        reader.readAsDataURL(audioBlob);
        return;
      }

      if (!transcript.trim()) {
        setLoading(false);
        return;
      }

      const response = await transcribeAudioSpec({
        transcript: `${transcript} ${interimText}`.trim(),
        actionType: selectedActionType,
      });
      setStructuredSpec(response.formattedSpec);
    } catch (err: any) {
      setStructuredSpec(
        `### Transcription Processing Error\n${err.message || "Failed to process transcript with Gemini."}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(structuredSpec || transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTranscript = () => {
    const textContent = `Power Platform Architect - Live Audio Transcription Log\nTimestamp: ${new Date().toISOString()}\nAction Type: ${selectedActionType}\n\n=== LIVE TRANSCRIPT ===\n${transcript}\n\n=== SYNTHESIZED BLUEPRINT ===\n${structuredSpec || "Not synthesized yet."}`;
    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Audio_Transcript_Specification_${new Date().toISOString().split("T")[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const sampleFeeds = [
    {
      title: "Patent Invention Disclosure (Dataverse Partitioning)",
      text: "We are filing a patent disclosure for high-throughput Dataverse partition indexing across 100M rows. The system requires an automated Power Automate trigger when filing status changes to Office Action Received, a 90-day alert for USPTO Section 102 response, and restricted access for outside counsel.",
    },
    {
      title: "Trademark Opposition Brief (EUIPO)",
      text: "Notice of opposition filed in EUIPO against trademark application 'FlowMatrix' in Class 42. We need a Copilot Studio advisory workflow to pull evidence from SharePoint and assign legal counsel tasks via Microsoft Planner.",
    },
    {
      title: "Copyright Licensing Agreement Audit",
      text: "Quarterly audit of enterprise ML model training datasets. Need automated audit logs pushed to Azure Log Analytics, DLP policy enforcement for proprietary training data, and a Power BI compliance scorecard.",
    },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in select-none">
      <div className="w-full max-w-3xl bg-[#180f11] border border-[#722F37]/60 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="p-5 bg-gradient-to-r from-[#8B0000] via-[#722F37] to-[#36131d] text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 border border-white/20 shadow-inner">
              <Mic className="w-6 h-6 text-rose-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-base tracking-tight">Live Audio Transcription & Multi-Feed Intel</h2>
                <span className="bg-white/20 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                  Gemini 3.7 Audio
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                Real-time speech-to-text dictation, live audio feed ingestion, and automated Power Platform blueprint synthesis.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-black/20 hover:bg-black/40 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 custom-scrollbar">
          {/* Feed Mode Selector */}
          <div className="flex items-center gap-2 border-b border-[#722F37]/30 pb-3">
            <button
              onClick={() => {
                setActiveMode("live_mic");
                setSelectedFile(null);
              }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border ${
                activeMode === "live_mic"
                  ? "bg-[#8B0000] text-white border-white/40 shadow-sm"
                  : "bg-white/5 text-white/70 border-white/10 hover:bg-white/10"
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Live Mic Feed</span>
            </button>

            <button
              onClick={() => {
                setActiveMode("audio_file");
                cleanupAudio();
              }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border ${
                activeMode === "audio_file"
                  ? "bg-[#8B0000] text-white border-white/40 shadow-sm"
                  : "bg-white/5 text-white/70 border-white/10 hover:bg-white/10"
              }`}
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Upload Audio Feed</span>
            </button>
          </div>

          {/* Live Mic Panel */}
          {activeMode === "live_mic" && (
            <div className="bg-[#241a1b] border border-[#722F37]/30 rounded-xl p-4.5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={toggleRecording}
                    className={`p-4 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-95 ${
                      isRecording
                        ? "bg-red-600 text-white animate-pulse shadow-[0_0_20px_rgba(220,38,38,0.8)]"
                        : "bg-[#8B0000] hover:bg-[#a10d0d] text-white border border-white/20"
                    }`}
                    title={isRecording ? "Stop Live Transcription" : "Start Live Transcription"}
                  >
                    {isRecording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                  </button>
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      <span>{isRecording ? "Live Audio Stream Ingesting..." : "Click Mic to Stream Live Speech"}</span>
                      {isRecording && (
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
                      )}
                    </div>
                    <div className="text-xs text-white/50">
                      Dictate patent disclosures, trademark review notes, or client meeting proceedings.
                    </div>
                  </div>
                </div>

                {/* Audio Level Meter */}
                {isRecording && (
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-rose-300 font-mono">
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Level: {audioLevel}%</span>
                    </div>
                    <div className="w-28 h-2 bg-black/40 rounded-full overflow-hidden border border-white/10">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 transition-all duration-75"
                        style={{ width: `${audioLevel}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Audio File Upload Panel */}
          {activeMode === "audio_file" && (
            <div className="bg-[#241a1b] border border-[#722F37]/30 rounded-xl p-5 text-center">
              <label className="flex flex-col items-center justify-center gap-2.5 cursor-pointer p-4 border-2 border-dashed border-[#722F37]/50 rounded-xl hover:border-white/40 transition-colors">
                <UploadCloud className="w-8 h-8 text-rose-300" />
                <div className="text-xs font-semibold text-white">
                  {selectedFile ? `Selected: ${selectedFile.name}` : "Click or Drag Audio Recording (.mp3, .wav, .m4a, .webm)"}
                </div>
                <div className="text-[11px] text-white/40">
                  Multimodal Gemini 3.7 audio model transcribes and parses legal & technical IP feeds.
                </div>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {recognitionError && (
            <div className="p-3 rounded-lg bg-amber-950/40 border border-amber-500/40 text-xs text-amber-300">
              {recognitionError}
            </div>
          )}

          {/* Action Destination Selector */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Sliders className="w-3.5 h-3.5 text-white/50" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Synthesis Target:
              </span>
            </div>
            <select
              value={selectedActionType}
              onChange={(e) => setSelectedActionType(e.target.value)}
              className="bg-[#241a1b] border border-[#722F37]/50 text-white text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#8B0000]"
            >
              <option value="patent_meeting_transcription">IP Architecture & Dataverse Entities</option>
              <option value="compliance_audit_notes">Compliance & Governance Audit Directive</option>
              <option value="copilot_studio_intent">Copilot Studio Trigger & Topics</option>
              <option value="flow_automation_trigger">Power Automate Flow Trigger Rules</option>
              <option value="document_extraction_summary">IP Document OCR & Claim Extraction</option>
            </select>
          </div>

          {/* Live Transcript / Spoken Stream Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-white/80">
                Live Transcript Stream:
              </label>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-white/40 uppercase">Sample Feeds:</span>
                {sampleFeeds.map((feed, idx) => (
                  <button
                    key={idx}
                    onClick={() => setTranscript(feed.text)}
                    className="text-[10px] text-rose-300 hover:text-white underline font-semibold"
                  >
                    Preset {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <textarea
                rows={4}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Real-time speech transcript will render here automatically. You can also paste audio transcripts directly..."
                className="w-full bg-[#140a0c] border border-[#722F37]/40 rounded-xl p-4 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#8B0000] font-sans leading-relaxed"
              />
              {interimText && (
                <div className="absolute bottom-3 left-4 right-4 text-[11px] text-rose-300/80 italic pointer-events-none truncate">
                  Speaking: {interimText}
                </div>
              )}
            </div>
          </div>

          {/* Synthesize Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleProcessTranscript}
              disabled={(!transcript.trim() && !selectedFile) || loading}
              className="flex-1 py-3 px-5 rounded-xl text-xs font-bold uppercase tracking-wider bg-white text-[#8B0000] hover:bg-gray-100 disabled:opacity-40 transition-all flex items-center justify-center gap-2 shadow-lg active:scale-98"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#8B0000]" />
                  <span>Gemini Transcribing & Synthesizing Blueprint...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#8B0000]" />
                  <span>Synthesize into Power Platform Blueprint</span>
                </>
              )}
            </button>

            {transcript && (
              <button
                onClick={handleDownloadTranscript}
                title="Download transcript and specification log as .txt"
                className="px-4 py-3 rounded-xl border border-white/20 hover:bg-white/5 text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4 text-white/70" />
                <span className="hidden sm:inline">Save Log</span>
              </button>
            )}
          </div>

          {/* Structured Output Specification */}
          {structuredSpec && (
            <div className="bg-[#241a1b] border border-[#722F37]/40 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-rose-400" />
                  Synthesized Specification
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 text-xs text-white/80 hover:text-white px-3 py-1.5 rounded-lg bg-white/5 border border-white/10"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed max-h-72 overflow-y-auto bg-[#140a0c] p-4 rounded-xl border border-[#722F37]/30 custom-scrollbar">
                {structuredSpec}
              </div>

              {/* Destination Dispatchers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {onApplySpec && (
                  <button
                    onClick={() => {
                      onApplySpec(structuredSpec);
                      onClose();
                    }}
                    className="py-2.5 px-4 rounded-lg bg-[#8B0000] hover:bg-[#a10d0d] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow transition-colors"
                  >
                    <Layers className="w-4 h-4" />
                    <span>Apply to Architecture Designer</span>
                  </button>
                )}

                {onSendToChat && (
                  <button
                    onClick={() => {
                      onSendToChat(`[Voice Dictation Spec]:\n${structuredSpec}`);
                      onClose();
                    }}
                    className="py-2.5 px-4 rounded-lg border border-white/30 hover:bg-white/10 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <Bot className="w-4 h-4 text-rose-300" />
                    <span>Consult IP Copilot on Spec</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
