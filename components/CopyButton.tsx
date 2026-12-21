"use client";

import { useState } from "react";

type Props = { value: string; label: string; doneLabel: string };

export default function CopyButton({ value, label, doneLabel }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="copy" onClick={handleCopy} disabled={!value}
      aria-label={label} title={label}>
      <span aria-live="polite">{copied ? doneLabel : ""}</span>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
        strokeWidth="2" aria-hidden="true">
        {copied ? (
          <path d="M4 12l5 5L20 6" />
        ) : (
          <>
            <rect x="9" y="9" width="11" height="11" rx="1" />
            <path d="M15 5V4H4v11h1" />
          </>
        )}
      </svg>
    </button>
  );
}