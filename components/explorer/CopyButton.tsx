"use client";

import { Check, Copy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type CopyButtonProps = {
  text: string;
  /** What is being copied, for screen readers: "Copy request URL" */
  label: string;
  className?: string;
};

type Status = "idle" | "copied" | "failed";

const statusText: Record<Status, string> = {
  idle: "Copy",
  copied: "Copied",
  failed: "Copy failed",
};

const statusIcons = { idle: Copy, copied: Check, failed: X };

/**
 * Copies `text` to the clipboard, and says for two seconds whether it worked
 */
export const CopyButton = ({
  text,
  label,
  className = "",
}: CopyButtonProps) => {
  const [status, setStatus] = useState<Status>("idle");
  const resetTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  //Cancels a pending reset if the button is removed
  useEffect(() => () => clearTimeout(resetTimeout.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      //The browser can refuse clipboard access, or offer none outside HTTPS
      setStatus("failed");
    }
    //Copying again restarts the two seconds
    clearTimeout(resetTimeout.current);
    resetTimeout.current = setTimeout(() => setStatus("idle"), 2000);
  };

  const Icon = statusIcons[status];

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={label}
        className={`flex items-center gap-1.5 text-xs text-slate-300 hover:text-white ${className}`}
      >
        <Icon size={14} aria-hidden />
        {statusText[status]}
      </button>
      {/* Outside the button, since screen readers ignore live regions inside one */}
      <span className="sr-only" aria-live="polite">
        {status === "idle" ? "" : statusText[status]}
      </span>
    </>
  );
};
