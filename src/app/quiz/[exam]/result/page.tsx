"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdSlot } from "@/components/ad-slot";

interface QuizResultData {
  exam: string;
  date: string;
  score: number;
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  percentage: number;
  timeSpent: number;
  topicWise: Record<string, { correct: number; total: number }>;
  answers: number[];
  questions: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    topic: string;
  }>;
}

interface RankData {
  totalParticipants: number;
  rank: number | null;
  percentile: number | null;
  score: number;
  timeTaken: number;
}

function getMotivation(percentage: number) {
  if (percentage >= 90)
    return { message: "Outstanding! You're exam ready!", emoji: "🏆" };
  if (percentage >= 75)
    return { message: "Great job! Keep this momentum going!", emoji: "🌟" };
  if (percentage >= 60)
    return {
      message: "Good effort! A little more practice will get you there.",
      emoji: "💪",
    };
  if (percentage >= 40)
    return {
      message: "Keep going! Focus on weak topics and try again tomorrow.",
      emoji: "📚",
    };
  return {
    message: "Don't worry! Every attempt makes you stronger.",
    emoji: "🎯",
  };
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export default function ResultPage() {
  const params = useParams();
  const router = useRouter();
  const exam = (params.exam as string)?.toUpperCase();

  const { data: session, status } = useSession();

  const [result, setResult] = useState<QuizResultData | null>(null);
  const [rankData, setRankData] = useState<RankData | null>(null);
  const [showLogin, setShowLogin] = useState(false);

  // Load result from sessionStorage
  useEffect(() => {
    if (result) return;

    try {
      const stored = sessionStorage.getItem("quizResult");
      if (stored) {
        // Use setTimeout to avoid "setting state synchronously within an effect" warning
        setTimeout(() => setResult(JSON.parse(stored)), 0);
      } else {
        router.push("/");
      }
    } catch {
      router.push("/");
    }
  }, [result, router]);
  useEffect(() => {
    if (!result) return;

    fetch(`/api/rank/today?exam=${exam}`)
      .then((r) => r.json())
      .then((d) => setRankData(d))
      .catch(() => {});

    const timer = setTimeout(() => setShowLogin(true), 3000);
    return () => clearTimeout(timer);
  }, [exam, result]);

  if (!result) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const motivation = getMotivation(result.percentage);
  const topics = Object.entries(result.topicWise);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <Card className="border-t-4 border-t-blue-500">
        <CardHeader className="text-center pb-2">
          <Badge variant="outline" className="mx-auto mb-2 px-4">
            {exam} · {result.date}
          </Badge>
          <CardTitle className="text-2xl">Quiz Results</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="text-6xl font-bold text-blue-600">
            {result.percentage}%
          </div>

          <p className="text-lg text-muted-foreground">
            {result.score} out of {result.total} correct
          </p>

          <div className="flex justify-center gap-4 text-sm">
            <span className="text-emerald-600">✓ {result.correct}</span>
            <span className="text-red-500">✗ {result.incorrect}</span>
            <span className="text-muted-foreground">○ {result.unanswered}</span>
          </div>

          <Badge variant="secondary" className="font-mono">
            ⏱ {formatTime(result.timeSpent)}
          </Badge>

          {rankData && rankData.rank !== null && (
            <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
              🏅 Rank: <strong>{rankData.rank}</strong> /{" "}
              {rankData.totalParticipants}
            </div>
          )}

          <Alert className="bg-blue-50 border-blue-200">
            <AlertTitle>
              {motivation.emoji} {motivation.message}
            </AlertTitle>
            <AlertDescription>
              Come back tomorrow for a fresh set of questions!
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <AdSlot slot="header" />
      {showLogin && status === "unauthenticated" && (
        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="py-4 flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="font-medium text-purple-900">
                Save your progress & compare with others
              </p>
              <p className="text-sm text-purple-700">
                Sign in to track your daily scores
              </p>
            </div>

            <Button
              onClick={() =>
                signIn("google", {
                  callbackUrl: `/quiz/${exam?.toLowerCase()}/result`,
                })
              }
              className="bg-white text-black border border-gray-300 hover:bg-gray-100 w-full sm:w-auto"
            >
              Sign in with Google
            </Button>
          </CardContent>
        </Card>
      )}

      {showLogin && status === "authenticated" && (
        <Card className="border-emerald-200 bg-emerald-50">
          <CardContent className="py-4">
            <p className="font-medium text-emerald-900">
              ✅ Your progress is saved
            </p>
            <p className="text-sm text-emerald-700">
              Logged in as {session?.user?.email}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Topic Analysis */}
      <Tabs defaultValue="analysis">
        <TabsList className="grid grid-cols-2 w-full">
          <TabsTrigger value="analysis">Topic Analysis</TabsTrigger>
          <TabsTrigger value="review">Review Answers</TabsTrigger>
        </TabsList>

        <TabsContent value="analysis" className="space-y-4">
          {topics.map(([topic, data]) => {
            const pct = Math.round((data.correct / data.total) * 100);
            return (
              <div key={topic}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{topic}</span>
                  <span>
                    {data.correct}/{data.total} ({pct}%)
                  </span>
                </div>
                <Progress value={pct} />
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="review" className="space-y-3">
          {result.questions.map((q, i) => {
            const userAnswer = result.answers[i];
            const isCorrect = userAnswer === q.correctIndex;

            return (
              <Card key={i}>
                <CardContent className="pt-4 space-y-2">
                  <p className="text-sm font-medium">
                    Q{i + 1}. {q.question}
                  </p>

                  {q.options.map((opt, oi) => (
                    <div
                      key={oi}
                      className={`text-xs p-2 rounded ${
                        oi === q.correctIndex
                          ? "bg-emerald-50"
                          : oi === userAnswer && !isCorrect
                            ? "bg-red-50"
                            : ""
                      }`}
                    >
                      {String.fromCharCode(65 + oi)}. {opt}
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>

      <Separator />

      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/" className="flex-1">
          <Button className="w-full">Try Another Exam</Button>
        </Link>
      </div>

      <AdSlot slot="between" />
    </div>
  );
}
