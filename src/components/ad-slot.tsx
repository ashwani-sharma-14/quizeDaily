"use client";

import { useEffect, useRef } from "react";

interface AdSlotProps {
  slot: "header" | "between" | "sticky" | "sidebar";
  className?: string;
}

// Map slot types to AdSense ad formats and sizes
const AD_CONFIG: Record<
  string,
  { format: string; style: React.CSSProperties; responsive: boolean }
> = {
  header: {
    format: "horizontal",
    style: { display: "block", width: "100%", height: "90px" },
    responsive: true,
  },
  between: {
    format: "rectangle",
    style: { display: "block", width: "100%", height: "250px" },
    responsive: true,
  },
  sticky: {
    format: "horizontal",
    style: { display: "block", width: "100%", height: "50px" },
    responsive: false,
  },
  sidebar: {
    format: "vertical",
    style: { display: "block", width: "160px", height: "600px" },
    responsive: false,
  },
};

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

export function AdSlot({ slot, className = "" }: AdSlotProps) {
  const adRef = useRef<HTMLModElement>(null);
  const pushed = useRef(false);
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || pushed.current) return;

    // Check if the ad slot is visible
    if (adRef.current) {
      const { width, height } = adRef.current.getBoundingClientRect();
      if (width === 0 && height === 0) {
        console.log("Ad slot is not visible");
        return;
      }
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch {
      // AdSense not loaded
    }
  }, [clientId]);

  // No AdSense client ID — show placeholder
  if (!clientId) {
    const sizes: Record<string, string> = {
      header: "h-[90px] w-full max-w-[728px]",
      between: "h-[250px] w-full max-w-[336px]",
      sticky: "h-[50px] w-full fixed bottom-0 left-0 right-0 z-50 md:hidden",
      sidebar: "h-[600px] w-[160px] hidden lg:block",
    };

    if (slot === "sticky") {
      return (
        <div
          className={`${sizes[slot]} bg-muted/60 border-t border-border flex items-center justify-center ${className}`}
          data-ad-slot={slot}
        >
          <span className="text-xs text-muted-foreground">Ad</span>
        </div>
      );
    }

    return (
      <div
        className={`${sizes[slot]} mx-auto bg-muted/40 border border-dashed border-border rounded-lg flex items-center justify-center my-4 ${className}`}
        data-ad-slot={slot}
      >
        <span className="text-xs text-muted-foreground font-medium">
          Advertisement
        </span>
      </div>
    );
  }

  // Real AdSense
  const config = AD_CONFIG[slot];

  if (slot === "sticky") {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white border-t border-border">
        <ins
          ref={adRef}
          className="adsbygoogle"
          style={config.style}
          data-ad-client={clientId}
          data-ad-slot={slot}
          data-ad-format={config.format}
        />
      </div>
    );
  }

  return (
    <div className={`my-4 mx-auto flex justify-center ${className}`}>
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={config.style}
        data-ad-client={clientId}
        data-ad-slot={slot}
        data-ad-format={config.format}
        data-full-width-responsive={config.responsive ? "true" : "false"}
      />
    </div>
  );
}
