"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AdSlot } from "./ad-slot";

interface QuizLockedProps {
  exam: string;
  scorePercentage: number;
  correctCount?: number;
  totalQuestions?: number;
  timeTakenSeconds?: number;
}

export function QuizLocked({
  exam,
  scorePercentage,
  correctCount,
  totalQuestions,
  timeTakenSeconds,
}: QuizLockedProps) {
  const [countdown, setCountdown] = useState("");

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      const diff = tomorrow.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      setCountdown(`${hours}h ${mins}m ${secs}s`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-lg mx-auto space-y-6 py-8">
      <Card className="border-t-4 border-t-amber-500">
        <CardHeader className="text-center">
          <div className="text-5xl mb-2">🔒</div>
          <CardTitle className="text-xl">Quiz Already Attempted</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-muted-foreground">
            You have already attempted today&apos;s <strong>{exam}</strong>{" "}
            quiz.
          </p>

          <div className="bg-slate-50 rounded-lg p-4 space-y-2">
            <div className="text-3xl font-bold text-blue-600">
              {scorePercentage}%
            </div>
            {correctCount !== undefined && totalQuestions !== undefined && (
              <p className="text-sm text-muted-foreground">
                {correctCount}/{totalQuestions} correct
              </p>
            )}
            {timeTakenSeconds !== undefined && (
              <Badge variant="secondary" className="font-mono">
                ⏱ {Math.floor(timeTakenSeconds / 60)}m {timeTakenSeconds % 60}s
              </Badge>
            )}
          </div>

          <Separator />

          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">
              Next quiz in
            </p>
            <p className="text-2xl font-bold font-mono text-foreground">
              {countdown}
            </p>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <Link href={`/analytics/${exam.toLowerCase()}`}>
              <Button variant="outline" className="w-full">
                📊 View Analytics
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" className="w-full">
                📈 Dashboard
              </Button>
            </Link>
            <Link href="/">
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                Try Another Exam
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      <AdSlot slot="between" />
    </div>
  );
}
