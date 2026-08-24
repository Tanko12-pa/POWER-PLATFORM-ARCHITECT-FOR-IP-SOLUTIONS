import React, { useEffect, useState } from "react";

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
  interactive?: boolean;
  onClick?: () => void;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = "sm",
  interactive = false,
  onClick,
  className = "",
}) => {
  const [prevStatus, setPrevStatus] = useState<string>(status);
  const [isJustUpdated, setIsJustUpdated] = useState<boolean>(false);

  // Trigger brief visual feedback animation when status changes
  useEffect(() => {
    if (status !== prevStatus) {
      setIsJustUpdated(true);
      setPrevStatus(status);
      const timer = setTimeout(() => {
        setIsJustUpdated(false);
      }, 1400);
      return () => clearTimeout(timer);
    }
  }, [status, prevStatus]);

  // Color styles mapping based on status
  const getStatusStyles = (st: string) => {
    const s = (st || "").toLowerCase();
    if (
      s === "granted" ||
      s === "approved" ||
      s === "registered" ||
      s === "active"
    ) {
      return {
        bg: "bg-emerald-950/80 hover:bg-emerald-900/90",
        text: "text-emerald-300",
        border: "border-emerald-700/80",
        glow: "ring-emerald-500/40 shadow-emerald-900/40",
        dot: "bg-emerald-400",
        dotGlow: "animate-ping bg-emerald-400",
      };
    }

    if (
      s === "pending" ||
      s === "under review" ||
      s === "filed" ||
      s === "published" ||
      s === "draft"
    ) {
      return {
        bg: "bg-amber-950/80 hover:bg-amber-900/90",
        text: "text-amber-300",
        border: "border-amber-700/80",
        glow: "ring-amber-500/40 shadow-amber-900/40",
        dot: "bg-amber-400",
        dotGlow: "animate-ping bg-amber-400",
      };
    }

    if (s === "expired" || s === "opposed" || s === "rejected" || s === "abandoned") {
      return {
        bg: "bg-rose-950/80 hover:bg-rose-900/90",
        text: "text-rose-300",
        border: "border-rose-800/80",
        glow: "ring-rose-500/40 shadow-rose-900/40",
        dot: "bg-rose-400",
        dotGlow: "animate-ping bg-rose-400",
      };
    }

    if (s === "renewed" || s === "licensed" || s === "assigned") {
      return {
        bg: "bg-purple-950/80 hover:bg-purple-900/90",
        text: "text-purple-300",
        border: "border-purple-800/80",
        glow: "ring-purple-500/40 shadow-purple-900/40",
        dot: "bg-purple-400",
        dotGlow: "animate-ping bg-purple-400",
      };
    }

    return {
      bg: "bg-gray-900/80 hover:bg-gray-800/90",
      text: "text-gray-300",
      border: "border-gray-700",
      glow: "ring-gray-500/30",
      dot: "bg-gray-400",
      dotGlow: "animate-ping bg-gray-400",
    };
  };

  const style = getStatusStyles(status);

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 font-bold uppercase tracking-wider rounded-md border select-none transition-all duration-500 ease-out transform ${
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"
      } ${style.bg} ${style.text} ${style.border} ${
        interactive ? "cursor-pointer hover:scale-105 active:scale-95" : ""
      } ${
        isJustUpdated
          ? `scale-110 ring-2 ${style.glow} shadow-lg animate-pulse`
          : "hover:shadow-sm"
      } ${className}`}
      title={`Current Status: ${status}${isJustUpdated ? " (Recently Updated)" : ""}`}
    >
      {/* Animated Indicator Dot */}
      <span className="relative flex h-1.5 w-1.5">
        {isJustUpdated && (
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${style.dotGlow}`}
          ></span>
        )}
        <span
          className={`relative inline-flex rounded-full h-1.5 w-1.5 ${style.dot} transition-colors duration-500`}
        ></span>
      </span>

      {/* Label with smooth text transitions */}
      <span className="whitespace-nowrap transition-colors duration-500">
        {status}
      </span>
    </span>
  );
};
