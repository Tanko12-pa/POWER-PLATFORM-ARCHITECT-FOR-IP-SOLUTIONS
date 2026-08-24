import React from "react";
import {
  Keyboard,
  X,
  Search,
  Bot,
  Scale,
  Mic,
  FileDown,
  Layers,
  Sparkles,
  Command,
  CornerDownLeft,
} from "lucide-react";

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const shortcutGroups = [
    {
      group: "Navigation & Global Actions",
      shortcuts: [
        {
          keys: ["Ctrl", "K"],
          macKeys: ["⌘", "K"],
          description: "Focus global search bar & open command palette",
          icon: Search,
        },
        {
          keys: ["Ctrl", "B"],
          macKeys: ["⌘", "B"],
          description: "Toggle Gemini AI Architecture Chatbot",
          icon: Bot,
        },
        {
          keys: ["Ctrl", "J"],
          macKeys: ["⌘", "J"],
          description: "Toggle A2A Judge Self-Healing Arbitration Drawer",
          icon: Scale,
        },
        {
          keys: ["Ctrl", "M"],
          macKeys: ["⌘", "M"],
          description: "Open AI Voice Transcriber & Spec Injector",
          icon: Mic,
        },
        {
          keys: ["?"],
          macKeys: ["?"],
          description: "Show this Keyboard Shortcuts reference guide",
          icon: Keyboard,
        },
        {
          keys: ["Esc"],
          macKeys: ["Esc"],
          description: "Close active modal, drawer, or clear search focus",
          icon: X,
        },
      ],
    },
    {
      group: "AI Chat & Input Shortcuts",
      shortcuts: [
        {
          keys: ["Ctrl", "Enter"],
          macKeys: ["⌘", "Enter"],
          description: "Instantly submit prompt / message in AI Chatbot",
          icon: CornerDownLeft,
        },
        {
          keys: ["Shift", "Enter"],
          macKeys: ["Shift", "Enter"],
          description: "Insert new line inside prompt inputs",
          icon: CornerDownLeft,
        },
      ],
    },
    {
      group: "Quick Tab Jump (Alt + Number)",
      shortcuts: [
        { keys: ["Alt", "1"], macKeys: ["⌥", "1"], description: "IP Architecture Canvas", icon: Layers },
        { keys: ["Alt", "2"], macKeys: ["⌥", "2"], description: "Dataverse Multi-Table Schema", icon: Layers },
        { keys: ["Alt", "3"], macKeys: ["⌥", "3"], description: "Compliance & DLP Governance", icon: Layers },
        { keys: ["Alt", "4"], macKeys: ["⌥", "4"], description: "Copilot Studio Topics", icon: Layers },
        { keys: ["Alt", "5"], macKeys: ["⌥", "5"], description: "Power Automate Flows", icon: Layers },
        { keys: ["Alt", "6"], macKeys: ["⌥", "6"], description: "AI Builder & Models Hub", icon: Layers },
        { keys: ["Alt", "7"], macKeys: ["⌥", "7"], description: "IP Document Intelligence OCR", icon: Layers },
        { keys: ["Alt", "8"], macKeys: ["⌥", "8"], description: "Power BI Semantic Analytics", icon: Layers },
        { keys: ["Alt", "9"], macKeys: ["⌥", "9"], description: "Subscription Billing & Plans", icon: Layers },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-2xl bg-[#19091a] border-2 border-[#8B0000] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-[#8B0000] via-[#722F37] to-[#1a081a] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-black/30 border border-white/20 text-white">
              <Keyboard className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">
                Keyboard Shortcuts & Power Navigation
              </h3>
              <p className="text-xs text-rose-200">
                Hotkeys to navigate, trigger AI analysis, and manage IP records with maximum speed.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar text-xs">
          {shortcutGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5 border-b border-[#3d1430] pb-1">
                <span>{group.group}</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {group.shortcuts.map((item, sIdx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={sIdx}
                      className="bg-[#240e25] border border-[#48183a] hover:border-[#8B0000] rounded-xl p-2.5 flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Icon className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span className="text-gray-200 truncate">{item.description}</span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {item.keys.map((k, kIdx) => (
                          <React.Fragment key={kIdx}>
                            <kbd className="px-2 py-0.5 rounded bg-[#160617] border border-[#5a1c43] text-white font-mono font-bold text-[11px] shadow-inner">
                              {k}
                            </kbd>
                            {kIdx < item.keys.length - 1 && (
                              <span className="text-gray-500 text-[10px]">+</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Quick Tip Footer Strip */}
          <div className="p-3 rounded-xl bg-[#2a0e23] border border-[#5a1c43] text-rose-200 text-[11px] flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Press <kbd className="px-1.5 py-0.2 rounded bg-black/40 border border-white/20 font-mono text-white">?</kbd> anywhere anytime to open this guide.</span>
            </span>
            <span className="text-white/60 font-mono text-[10px]">Power Platform IP Hub v4.2</span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#160617] border-t border-[#3d1430] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#8B0000] hover:bg-[#a60505] text-white text-xs font-bold shadow-md cursor-pointer transition-colors"
          >
            Got it, close
          </button>
        </div>
      </div>
    </div>
  );
};
