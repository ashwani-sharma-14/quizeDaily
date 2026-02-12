"use client";

import { useEffect, useRef } from "react";

interface AdSlotProps {
  slot: "header" | "between" | "sidebar";
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const SLOT_IDS: Record<string, string> = {
  header: "5135739460",   // replace with real IDs
  between: "1885925440",
  sidebar: "2509576128",
};

export function AdSlot({ slot, className = "" }: AdSlotProps) {
  const adRef = useRef<HTMLModElement>(null);
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;
    if (!adRef.current) return;

    // ✅ If ad already initialized, don't push again
    if (
      adRef.current.getAttribute("data-adsbygoogle-status") === "done"
    ) {
      return;
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error("AdSense push error:", err);
    }
  }, [clientId]);

  // Check if the current slot uses a placeholder ID
  const isPlaceholderId = SLOT_IDS[slot] === "1234567890";

  // Dev fallback or placeholder check
  if (!clientId || process.env.NODE_ENV !== "production" || isPlaceholderId) {
    return (
      <div className="w-full h-[120px] bg-muted/40 border border-dashed rounded-lg flex items-center justify-center my-4">
        <span className="text-xs text-muted-foreground">
          Advertisement (Test Mode{isPlaceholderId ? " - Placeholder ID" : ""})
        </span>
      </div>
    );
  }

  return (
    <div className={`w-full my-4 ${className}`}>
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={clientId}
        data-ad-slot={SLOT_IDS[slot]}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
