"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdSlot } from "@/components/ad-slot";
import { signIn } from "next-auth/react";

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

function getMotivation(percentage: number): { message: string; emoji: string } {
  if (percentage >= 90) return { message: "Outstanding! You're exam ready! 🏆", emoji: "🏆" };
  if (percentage >= 75) return { message: "Great job! Keep this momentum going!", emoji: "🌟" };
  if (percentage >= 60) return { message: "Good effort! A little more practice will get you there.", emoji: "💪" };
  if (percentage >= 40) return { message: "Keep going! Focus on weak topics and try again tomorrow.", emoji: "📚" };
  return { message: "Don't worry! Every attempt makes you stronger. Review your answers.", emoji: "🎯" };
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export default function ResultPage() {
  const params = useParams();
  const router = useRouter();
  const exam = (params.exam as string)?.toUpperCase();

  const [result, setResult] = useState<QuizResultData | null>(null);
  const [rankData, setRankData] = useState<RankData | null>(null);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    // Client-side only: load result from session storage
    try {
      const stored = sessionStorage.getItem("quizResult");
      if (stored) {
        // Parse and set state asynchronously to avoid synchronous setState warning
        const parsed = JSON.parse(stored);
        setTimeout(() => setResult(parsed), 0);
      } else {
        // If no result found, redirect home
        router.push("/");
      }
    } catch (err) {
      console.error("Failed to load quiz result:", err);
      router.push("/");
    }
  }, [router]);

  useEffect(() => {
    if (!result) return;

    // Fetch rank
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
      {/* Score card */}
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
            <span className="text-emerald-600 font-medium">✓ {result.correct} correct</span>
            <span className="text-red-500 font-medium">✗ {result.incorrect} wrong</span>
            <span className="text-muted-foreground">○ {result.unanswered} skipped</span>
          </div>
          <Badge variant="secondary" className="font-mono">
            ⏱ Time: {formatTime(result.timeSpent)}
          </Badge>

          {/* Rank info */}
          {rankData && rankData.rank !== null && (
            <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
              <p className="text-sm font-medium text-purple-800">
                🏅 Rank: <strong>{rankData.rank}</strong> / {rankData.totalParticipants}
              </p>
              {rankData.percentile !== null && rankData.percentile > 0 && (
                <p className="text-xs text-purple-600 mt-1">
                  Better than {rankData.percentile}% of participants
                </p>
              )}
            </div>
          )}

          {/* Motivation */}
          <Alert className="text-left mt-4 bg-blue-50 border-blue-200">
            <AlertTitle className="text-base">
              {motivation.emoji} {motivation.message}
            </AlertTitle>
            <AlertDescription className="text-sm text-muted-foreground mt-1">
              Come back tomorrow for a fresh set of questions!
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <AdSlot slot="header" />

      {/* Login prompt */}
      {showLogin && (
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
  <svg
    className="w-4 h-4 mr-2"
    viewBox="0 0 24 24"
  >
    <path
      fill="#4285F4"
      d="M21.35 11.1H12v2.8h5.35c-.23 1.2-1.36 3.5-5.35 3.5-3.23 0-5.87-2.67-5.87-5.96s2.64-5.96 5.87-5.96c1.84 0 3.07.78 3.78 1.46l2.58-2.5C16.86 2.88 14.62 2 12 2 6.48 2 2 6.48 2 12s4.48 10 10 10c5.77 0 9.59-4.05 9.59-9.75 0-.65-.07-1.15-.24-1.65z"
    />
  </svg>
  Sign in with Google
</Button>

          </CardContent>
        </Card>
      )}

      {/* Tabs: Analysis & Review */}
      <Tabs defaultValue="analysis" className="w-full">
        <TabsList className="w-full grid grid-cols-2">
          <TabsTrigger value="analysis">Topic Analysis</TabsTrigger>
          <TabsTrigger value="review">Review Answers</TabsTrigger>
        </TabsList>

        <TabsContent value="analysis" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Topic-Wise Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {topics.map(([topic, data]) => {
                const pct = Math.round((data.correct / data.total) * 100);
                return (
                  <div key={topic}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{topic}</span>
                      <span className="text-sm text-muted-foreground">
                        {data.correct}/{data.total} ({pct}%)
                      </span>
                    </div>
                    <Progress
                      value={pct}
                      className={`h-2 ${
                        pct >= 70 ? "[&>div]:bg-emerald-500" : pct >= 40 ? "[&>div]:bg-yellow-500" : "[&>div]:bg-red-500"
                      }`}
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <AdSlot slot="between" />

          <Card>
            <CardContent className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Topic</TableHead>
                    <TableHead className="text-center">Correct</TableHead>
                    <TableHead className="text-center">Total</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topics.map(([topic, data]) => (
                    <TableRow key={topic}>
                      <TableCell className="font-medium">{topic}</TableCell>
                      <TableCell className="text-center text-emerald-600">{data.correct}</TableCell>
                      <TableCell className="text-center">{data.total}</TableCell>
                      <TableCell className="text-right">
                        {Math.round((data.correct / data.total) * 100)}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="review" className="space-y-3">
          {result.questions.map((q, i) => {
            const userAnswer = result.answers[i];
            const isCorrect = userAnswer === q.correctIndex;
            const isSkipped = userAnswer === -1;

            return (
              <Card
                key={i}
                className={`border-l-4 ${
                  isSkipped
                    ? "border-l-gray-300"
                    : isCorrect
                    ? "border-l-emerald-500"
                    : "border-l-red-500"
                }`}
              >
                <CardContent className="pt-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium">
                      <span className="text-muted-foreground mr-1">Q{i + 1}.</span>
                      {q.question}
                    </p>
                    {isSkipped ? (
                      <Badge variant="secondary" className="shrink-0">Skipped</Badge>
                    ) : isCorrect ? (
                      <Badge className="bg-emerald-100 text-emerald-800 shrink-0">✓ Correct</Badge>
                    ) : (
                      <Badge className="bg-red-100 text-red-800 shrink-0">✗ Wrong</Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {q.options.map((opt, oi) => (
                      <div
                        key={oi}
                        className={`text-xs p-2 rounded ${
                          oi === q.correctIndex
                            ? "bg-emerald-50 text-emerald-800 font-medium"
                            : oi === userAnswer && !isCorrect
                            ? "bg-red-50 text-red-800"
                            : "text-muted-foreground"
                        }`}
                      >
                        {String.fromCharCode(65 + oi)}. {opt}
                        {oi === q.correctIndex && " ✓"}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}

          <AdSlot slot="between" />
        </TabsContent>
      </Tabs>

      <Separator />

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link href={`/analytics/${exam.toLowerCase()}`} className="flex-1">
          <Button variant="outline" className="w-full">
            📊 View {exam} Analytics
          </Button>
        </Link>
        <Link href="/dashboard" className="flex-1">
          <Button variant="outline" className="w-full">
            📈 Dashboard
          </Button>
        </Link>
        <Link href="/" className="flex-1">
          <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
            Try Another Exam
          </Button>
        </Link>
      </div>

      <AdSlot slot="between" />
    </div>
  );
}
