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

  const violationRef = useRef(0);
  const autoSubmitRef = useRef(onAutoSubmit);
  const activeRef = useRef(false);

  useEffect(() => {
    autoSubmitRef.current = onAutoSubmit;
  }, [onAutoSubmit]);

  // ─────────────────────────────────────────────
  // FULLSCREEN
  // ─────────────────────────────────────────────
  const isFullscreen = () => !!document.fullscreenElement;

  const requestFullscreen = async () => {
    if (!selectedLang) return;

    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }

      activeRef.current = true;
      onLanguageChange(selectedLang);
      setShowPrompt(false);
    } catch (err) {
      console.error("Fullscreen denied", err);
    }
  };

  const exitFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {}
  };

  // ─────────────────────────────────────────────
  // VIOLATION HANDLER
  // ─────────────────────────────────────────────
  const triggerViolation = useCallback(() => {
    if (!enabled || !activeRef.current) return;

    const count = violationRef.current + 1;
    violationRef.current = count;
    setViolations(count);

    if (count > MAX_WARNINGS) {
      activeRef.current = false;
      autoSubmitRef.current();
      exitFullscreen();
      return;
    }

    setShowWarning(true);
  }, [enabled]);

  // ─────────────────────────────────────────────
  // ESSENTIAL SECURITY LISTENERS
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!enabled) return;

    const handleFullscreenChange = () => {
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

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeRef.current) return;

      const blocked =
        e.key === "F12" ||
        (e.ctrlKey &&
          ["c", "v", "x", "u", "s"].includes(e.key.toLowerCase())) ||
        (e.ctrlKey &&
          e.shiftKey &&
          ["i", "j", "c"].includes(e.key.toLowerCase()));

      if (blocked) {
        e.preventDefault();
        triggerViolation();
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (!activeRef.current) return;
      e.preventDefault();
      triggerViolation();
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("contextmenu", handleContextMenu);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [enabled, triggerViolation]);

  useEffect(() => {
    return () => {
      activeRef.current = false;
      exitFullscreen();
    };
  }, []);

  if (!enabled) return null;

  // ─────────────────────────────────────────────
  // START SCREEN
  // ─────────────────────────────────────────────
  if (showPrompt) {
    return (
      <div className="fixed inset-0 z-50 bg-linear-to-br from-blue-100 via-purple-100 to-red-100 flex items-center justify-center p-4 overflow-hidden">
        <Card className="w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl border border-red-300 rounded-2xl overflow-hidden bg-white">
          {/* Scrollable Content */}
          <CardContent className="flex-1 overflow-y-auto px-6 py-8 space-y-6 text-center">
            <ShieldAlert className="w-16 h-16 mx-auto text-red-600 animate-pulse" />

            <h2 className="text-3xl font-bold text-red-700">
              Strict Proctored Mode
            </h2>

            <Badge className="bg-purple-600 text-white px-4 py-1 text-sm">
              {exam} • {questionCount} Questions
            </Badge>

            {/* Rules Section */}
            <div className="grid md:grid-cols-2 gap-6 text-left mt-6">
              <div className="bg-red-50 p-5 rounded-xl border border-red-200">
                <h3 className="font-bold text-red-700 mb-3 text-sm">
                  English Rules
                </h3>
                <ul className="space-y-2 text-sm">
                  <li>• Fullscreen mandatory</li>
                  <li>• Tab switching forbidden</li>
                  <li>• DevTools & copy blocked</li>
                  <li>• 3 warnings allowed</li>
                  <li>• 4th violation auto-submit</li>
                </ul>
              </div>

              <div className="bg-blue-50 p-5 rounded-xl border border-blue-200">
                <h3 className="font-bold text-blue-700 mb-3 text-sm">
                  हिंदी नियम
                </h3>
                <ul className="space-y-2 text-sm">
                  <li>• फुलस्क्रीन अनिवार्य</li>
                  <li>• टैब बदलना मना है</li>
                  <li>• DevTools और कॉपी बंद</li>
                  <li>• 3 चेतावनी मिलेंगी</li>
                  <li>• चौथी बार परीक्षा जमा</li>
                </ul>
              </div>
            </div>

            {/* Language Selection */}
            <div className="space-y-4 mt-6">
              <div className="flex items-center justify-center gap-2 text-lg font-medium">
                <Globe className="w-5 h-5" />
                Select Language / भाषा चुनें
              </div>

              {/* 👇 FIXED BUTTON LAYOUT */}
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button
                  variant={selectedLang === "en" ? "default" : "outline"}
                  onClick={() => setSelectedLang("en")}
                  className="sm:w-40 w-full h-11"
                >
                  English
                </Button>

                <Button
                  variant={selectedLang === "hi" ? "default" : "outline"}
                  onClick={() => setSelectedLang("hi")}
                  className="sm:w-40 w-full h-11"
                >
                  हिन्दी
                </Button>
              </div>
            </div>
          </CardContent>

          {/* Sticky Bottom */}
          <div className="p-5 border-t bg-white">
            <div className="max-w-md mx-auto">
              <Button
                disabled={!selectedLang}
                onClick={requestFullscreen}
                className="w-full h-12 text-base bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl shadow-md"
              >
                🚀 Start Exam
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // ACTIVE BADGE + WARNING
  // ─────────────────────────────────────────────
  return (
    <>
      <div className="fixed top-3 right-3 z-50 flex flex-col gap-2 pointer-events-none select-none">
        <Badge className="bg-red-600 text-white animate-pulse shadow-lg">
          <Lock className="w-3 h-3 mr-1" />
          PROCTORED MODE ACTIVE
        </Badge>

        {violations > 0 && violations <= MAX_WARNINGS && (
          <Badge className="bg-yellow-100 text-yellow-800 border border-yellow-400 font-bold">
            Warning {violations} / {MAX_WARNINGS}
          </Badge>
        )}
      </div>

      {showWarning && violations <= MAX_WARNINGS && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 backdrop-blur-sm">
          <Card className="max-w-md w-full bg-red-950 text-white border-red-500 shadow-2xl">
            <CardContent className="pt-8 text-center space-y-6">
              <AlertTriangle className="w-16 h-16 mx-auto text-red-500 animate-bounce" />

              <h2 className="text-xl font-bold">Violation Detected</h2>

              <p className="text-red-300 text-sm">
                Do not exit fullscreen or switch tabs.
              </p>

              <div className="bg-red-900/40 p-4 rounded-lg">
                Warning {violations} of {MAX_WARNINGS}
              </div>

              <Button
                onClick={() => {
                  setShowWarning(false);
                  requestFullscreen();
                }}
                className="w-full bg-red-600 hover:bg-red-700"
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
