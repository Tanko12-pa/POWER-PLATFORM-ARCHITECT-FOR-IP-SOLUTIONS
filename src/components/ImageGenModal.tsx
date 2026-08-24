import React, { useState } from "react";
import {
  Image as ImageIcon,
  X,
  Sparkles,
  RefreshCw,
  Download,
  Maximize2,
  Layers,
} from "lucide-react";
import { generateAIImage } from "../services/api";

interface ImageGenModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ImageGenModal: React.FC<ImageGenModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [prompt, setPrompt] = useState(
    "Dataverse architecture diagram connecting IP_Patent, IP_Trademark, Copilot Studio agent and Power BI semantic model with 100M+ partition boundaries, Microsoft Fluent Design, dark red and purple wine accents"
  );
  const [imageSize, setImageSize] = useState<"1K" | "2K" | "4K">("2K");
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "1:1" | "4:3">("16:9");
  const [loading, setLoading] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError(null);
    setGeneratedImageUrl(null);

    try {
      const result = await generateAIImage({
        prompt,
        imageSize,
        aspectRatio,
      });

      if (result.imageUrl) {
        setGeneratedImageUrl(result.imageUrl);
      } else {
        setError("No image data was returned. Please try again.");
      }
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to generate image. Please verify your GEMINI_API_KEY."
      );
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = [
    "Enterprise Power Platform Solution architecture diagram showing Dataverse tables, Power Automate flows, and Power BI dashboards with dark theme",
    "Patent invention visual illustration of multi-agent orchestration architecture with neural graph nodes in dark red and purple wine palette",
    "Trademark commercial specimen mockup for COGNIPORTAL enterprise SaaS platform",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-2xl bg-[#180a19] border border-[#521c40] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-[#8B0000] to-[#722F37] text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-white/15 border border-white/20">
              <ImageIcon className="w-5 h-5 text-purple-200" />
            </div>
            <div>
              <h2 className="font-bold text-sm">
                AI Architecture & Patent Visual Generator (1K / 2K / 4K)
              </h2>
              <p className="text-xs text-[#ffd2de]">
                Powered by Gemini Visual Generation with resolution scaling
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-black/20 hover:bg-black/40 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4 custom-scrollbar">
          {/* Prompt */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-300">
              Visual Prompt / Diagram Specifications:
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the architectural diagram, patent visual claim, or trademark specimen..."
              className="w-full bg-[#1e0a20] border border-[#48183a] rounded-lg p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#8B0000]"
            />
          </div>

          {/* Quick Prompts */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {samplePrompts.map((sp, idx) => (
              <button
                key={idx}
                onClick={() => setPrompt(sp)}
                className="text-[10px] bg-[#270d29] hover:bg-[#3d153f] text-[#f7cad0] border border-[#4f1a3f] px-2.5 py-1 rounded-full whitespace-nowrap transition-colors"
              >
                Sample {idx + 1}
              </button>
            ))}
          </div>

          {/* Configuration Controls (Resolution + Aspect Ratio) */}
          <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#220d23] border border-[#4d1a3b]">
            <div>
              <label className="block text-[11px] font-semibold text-gray-300 mb-1.5">
                Resolution (imageSize):
              </label>
              <div className="flex gap-1.5">
                {(["1K", "2K", "4K"] as const).map((size) => (
                  <button
                    key={size}
                    onClick={() => setImageSize(size)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                      imageSize === size
                        ? "bg-[#8B0000] text-white border-[#b01e30] shadow-md"
                        : "bg-[#2f1230] text-[#c78297] border-[#4d1a3b] hover:bg-[#3d183f]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-300 mb-1.5">
                Aspect Ratio:
              </label>
              <div className="flex gap-1.5">
                {(["16:9", "1:1", "4:3"] as const).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                      aspectRatio === ratio
                        ? "bg-[#722F37] text-white border-[#993b47] shadow-md"
                        : "bg-[#2f1230] text-[#c78297] border-[#4d1a3b] hover:bg-[#3d183f]"
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Generate Action */}
          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || loading}
            className="w-full py-2.5 px-4 rounded-lg text-xs font-bold bg-gradient-to-r from-[#8B0000] to-[#722F37] text-white border border-[#a82e44] hover:brightness-110 disabled:opacity-40 transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                <span>Rendering High-Res Architecture Diagram ({imageSize})...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Generate High-Resolution Architecture Visual</span>
              </>
            )}
          </button>

          {error && (
            <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-xs text-rose-300">
              {error}
            </div>
          )}

          {/* Rendered Image Output */}
          {generatedImageUrl && (
            <div className="bg-[#140615] border border-[#48183a] rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                  <Maximize2 className="w-3.5 h-3.5 text-purple-300" />
                  Generated Architecture Visual ({imageSize} • {aspectRatio})
                </span>
                <a
                  href={generatedImageUrl}
                  download={`IP_Architecture_${imageSize}.png`}
                  className="flex items-center gap-1 text-[11px] px-2.5 py-1 rounded bg-[#722F37] text-white hover:bg-[#8B0000] transition-colors"
                >
                  <Download className="w-3 h-3" />
                  <span>Download Image</span>
                </a>
              </div>
              <div className="rounded-lg overflow-hidden border border-[#3b1230] bg-black flex items-center justify-center">
                <img
                  src={generatedImageUrl}
                  alt="Generated IP Architecture"
                  className="w-full h-auto max-h-80 object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
