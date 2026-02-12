"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ShieldAlert, Lock, Globe } from "lucide-react";

interface ProctoredModeProps {
  enabled: boolean;
  exam: string;
  questionCount: number;
  onAutoSubmit: () => void;
  onLanguageChange: (lang: "en" | "hi") => void;
}

const MAX_WARNINGS = 3;

export function ProctoredMode({
  enabled,
  exam,
  questionCount,
  onAutoSubmit,
  onLanguageChange,
}: ProctoredModeProps) {
  const [violations, setViolations] = useState(0);
  const [showPrompt, setShowPrompt] = useState(true);
  const [showWarning, setShowWarning] = useState(false);
  const [selectedLang, setSelectedLang] = useState<"en" | "hi" | null>(null);

  // Refs for stable access inside event listeners
  const violationRef = useRef(0);
  const autoSubmitRef = useRef(onAutoSubmit);
  const activeRef = useRef(false); // Tracks strict mode status independent of render cycles

  // Update autoSubmit ref if prop changes
  useEffect(() => {
    autoSubmitRef.current = onAutoSubmit;
  }, [onAutoSubmit]);

  // ─────────────────────────────────────────────
  // FULLSCREEN & SETUP HANDLER
  // ─────────────────────────────────────────────
  const isFullscreen = () => {
    return !!(
      document.fullscreenElement ||
      (document as Document & { webkitFullscreenElement?: Element })
        .webkitFullscreenElement
    );
  };

  const requestFullscreen = async () => {
    if (!selectedLang) return;

    try {
      // 1. Request fullscreen first (needs user gesture)
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }

      // 2. Set the Ref to TRUE immediately.
      // This ensures event listeners will catch violations even if React is slow to re-render.
      activeRef.current = true;

      // 3. Trigger Language Change (Parent Update)
      // We do this AFTER securing the environment
      onLanguageChange(selectedLang);

      // 4. Update UI State
      setShowPrompt(false);
    } catch (err) {
      console.error("Fullscreen failed or was denied:", err);
      // Optional: Show an error toast here
    }
  };

  const exitFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error("Exit fullscreen failed", err);
    }
  };

  // ─────────────────────────────────────────────
  // VIOLATION HANDLER
  // ─────────────────────────────────────────────
  // Logic updated to use activeRef instead of state dependency
  const triggerViolation = useCallback(() => {
    // Crucial fix: Check activeRef instead of showPrompt state
    // This prevents stale closures and race conditions during language switching
    if (!enabled || !activeRef.current) return;

    const count = violationRef.current + 1;
    violationRef.current = count;
    setViolations(count);

    if (count > MAX_WARNINGS) {
      // Disable the check to prevent infinite loops during submit
      activeRef.current = false;
      autoSubmitRef.current();
      exitFullscreen();
      return;
    }

    setShowWarning(true);
  }, [enabled]); // Removed showPrompt from dependencies

  // ─────────────────────────────────────────────
  // STRICT EVENT LISTENERS
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!enabled) return;

    // Helper to filter valid events
    const handleFullscreenChange = () => {
      // Only check if we are supposed to be active
      if (activeRef.current && !isFullscreen()) {
        triggerViolation();
      }
    };

    const handleVisibility = () => {
      if (activeRef.current && document.visibilityState !== "visible") {
        triggerViolation();
      }
    };

    const handleBlur = () => {
      if (activeRef.current) triggerViolation();
    };

    const handleFocus = () => {
      if (activeRef.current && !isFullscreen()) {
        triggerViolation();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeRef.current) return;
      // Allow specific keys if needed, otherwise block everything
      e.preventDefault();
      e.stopPropagation();
      triggerViolation();
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (activeRef.current) {
        e.preventDefault();
        triggerViolation();
      }
    };

    const preventDefault = (e: Event) => {
      if (activeRef.current) {
        e.preventDefault();
      }
    };

    const handlePopState = () => {
      if (activeRef.current) triggerViolation();
    };

    // Push history state to detect back button
    window.history.pushState(null, "", window.location.href);

    // Attach all listeners
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    // Capture phase (true) is important for keydown to prevent shortcuts
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("copy", preventDefault);
    window.addEventListener("paste", preventDefault);
    window.addEventListener("cut", preventDefault);
    window.addEventListener("dragstart", preventDefault);
    window.addEventListener("selectstart", preventDefault);
    window.addEventListener("popstate", handlePopState);

    return () => {
      // Cleanup
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("copy", preventDefault);
      window.removeEventListener("paste", preventDefault);
      window.removeEventListener("cut", preventDefault);
      window.removeEventListener("dragstart", preventDefault);
      window.removeEventListener("selectstart", preventDefault);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [enabled, triggerViolation]); // Stable dependencies

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      activeRef.current = false;
      exitFullscreen();
    };
  }, []);

  if (!enabled) return null;

  // ─────────────────────────────────────────────
  // INITIAL SCREEN
  // ─────────────────────────────────────────────
  if (showPrompt) {
    return (
      <div className="fixed inset-0 z-50 bg-linear-to-br from-blue-100 via-purple-100 to-red-100 flex items-center justify-center p-3">
        <Card className="w-full max-w-2xl h-full max-h-[95vh] flex flex-col shadow-2xl border-2 border-red-400 rounded-2xl overflow-hidden">
          {/* Scrollable Content Area */}
          <CardContent className="flex-1 overflow-y-auto pt-6 px-5 space-y-5 text-center">
            <ShieldAlert className="w-14 h-14 mx-auto text-red-600 animate-pulse" />

            <h2 className="text-2xl md:text-3xl font-bold text-red-700">
              Strict Proctored Mode
            </h2>

            <Badge className="bg-purple-600 text-white text-xs md:text-sm px-3 py-1">
              {exam} • {questionCount} Questions
            </Badge>

            <div className="grid gap-4 text-sm text-left mt-2">
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <h3 className="font-bold text-red-700 mb-2">English Rules</h3>
                <ul className="space-y-1 text-xs md:text-sm">
                  <li>• Fullscreen is mandatory</li>
                  <li>• Tab switching is forbidden</li>
                  <li>• Keyboard & shortcuts disabled</li>
                  <li>• 3 warnings allowed</li>
                  <li>• 4th violation auto-submits</li>
                </ul>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h3 className="font-bold text-blue-700 mb-2">हिंदी नियम</h3>
                <ul className="space-y-1 text-xs md:text-sm">
                  <li>• फुलस्क्रीन अनिवार्य है</li>
                  <li>• टैब बदलना मना है</li>
                  <li>• कीबोर्ड व शॉर्टकट बंद हैं</li>
                  <li>• 3 चेतावनी मिलेंगी</li>
                  <li>• चौथी बार परीक्षा स्वतः जमा होगी</li>
                </ul>
              </div>
            </div>

            <div className="space-y-3 mt-4">
              <div className="flex items-center justify-center gap-2 text-base font-medium">
                <Globe className="w-5 h-5" />
                Select Language / भाषा चुनें
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant={selectedLang === "en" ? "default" : "outline"}
                  onClick={() => setSelectedLang("en")}
                  className="h-11 text-sm md:text-base"
                >
                  English
                </Button>
                <Button
                  variant={selectedLang === "hi" ? "default" : "outline"}
                  onClick={() => setSelectedLang("hi")}
                  className="h-11 text-sm md:text-base"
                >
                  हिन्दी
                </Button>
              </div>
            </div>
          </CardContent>

          {/* Sticky Bottom Button (Always Visible) */}
          <div className="p-4 border-t bg-white">
            <Button
              disabled={!selectedLang}
              onClick={requestFullscreen}
              className="w-full h-12 text-base bg-red-600 hover:bg-red-700 text-white font-bold"
            >
              Start Exam
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // ACTIVE BADGE & WARNINGS
  // ─────────────────────────────────────────────
  return (
    <>
      <div className="fixed top-3 right-3 z-50 flex flex-col gap-2 pointer-events-none select-none">
        <Badge className="bg-red-600 text-white animate-pulse shadow-lg">
          <Lock className="w-3 h-3 mr-1" />
          PROCTORED MODE ACTIVE
        </Badge>

        {violations > 0 && violations <= MAX_WARNINGS && (
          <Badge
            variant="outline"
            className="bg-yellow-100 text-yellow-800 border-yellow-500 font-bold"
          >
            Warning {violations} / {MAX_WARNINGS}
          </Badge>
        )}
      </div>

      {showWarning && violations <= MAX_WARNINGS && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-100 backdrop-blur-sm">
          <Card className="max-w-md w-full bg-red-950 text-white border-red-500 shadow-2xl">
            <CardContent className="pt-8 text-center space-y-6">
              <AlertTriangle className="w-20 h-20 mx-auto text-red-500 animate-bounce" />

              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-red-100">
                  Violation Detected!
                </h2>
                <p className="text-red-300">
                  You attempted to exit fullscreen or switch tabs.
                </p>
              </div>

              <div className="bg-red-900/50 p-4 rounded-lg border border-red-800">
                <p className="font-mono text-xl font-bold text-yellow-400">
                  Warning {violations} of {MAX_WARNINGS}
                </p>
                {violations === MAX_WARNINGS && (
                  <p className="text-red-300 font-bold mt-2 text-sm uppercase tracking-wider">
                    Final Warning! Next violation will submit your quiz.
                  </p>
                )}
              </div>

              <Button
                onClick={() => {
                  setShowWarning(false);
                  requestFullscreen();
                }}
                className="w-full h-12 text-lg bg-red-600 hover:bg-red-700 transition-colors"
              >
                Return to Exam
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
