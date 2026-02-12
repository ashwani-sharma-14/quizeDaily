"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signIn } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { AdSlot } from "@/components/ad-slot";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface DashboardData {
  hasData: boolean;
  totalAttempts: number;
  avgScore: number;
  bestScore: number;
  avgTime: number;
  accuracy: number;
  last7: Array<{ date: string; exam: string; score: number; time: number }>;
  examStats: Record<
    string,
    { attempts: number; avgScore: number; bestScore: number }
  >;
  breakdown: { correct: number; wrong: number; skipped: number };
}

const PIE_COLORS = ["#10b981", "#ef4444", "#94a3b8"];

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) return;
    fetch("/api/dashboard/summary")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [session, status]);

  // Not logged in — show sign-in prompt
  if (status !== "loading" && !session) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-5">
        <div className="text-5xl">🔒</div>
        <h1 className="text-2xl font-bold">Sign in to View Dashboard</h1>
        <p className="text-muted-foreground">
          Track your scores, view analytics, and compete on leaderboards by
          signing in.
        </p>
        <Button
          className="bg-blue-600 hover:bg-blue-700 text-white px-8"
          onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
        >
          Sign in with Google
        </Button>
        <p className="text-xs text-muted-foreground">
          You can still take quizzes without an account.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!data || !data.hasData) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16 space-y-4">
        <div className="text-5xl">📊</div>
        <h1 className="text-2xl font-bold">No Quiz Data Yet</h1>
        <p className="text-muted-foreground">
          Take your first quiz to see analytics here.
        </p>
        <Link href="/">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            Start a Quiz
          </Button>
        </Link>
      </div>
    );
  }

  const examBarData = Object.entries(data.examStats).map(([exam, stats]) => ({
    exam,
    avgScore: stats.avgScore,
    bestScore: stats.bestScore,
    attempts: stats.attempts,
  }));

  const pieData = [
    { name: "Correct", value: data.breakdown.correct },
    { name: "Wrong", value: data.breakdown.wrong },
    { name: "Skipped", value: data.breakdown.skipped },
  ].filter((d) => d.value > 0);

  const lineData = [...data.last7].reverse().map((d) => ({
    date: d.date.slice(5), // MM-DD
    score: d.score,
    exam: d.exam,
  }));

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">📊 Your Dashboard</h1>
        <Badge variant="secondary">{data.totalAttempts} quizzes taken</Badge>
      </div>

      <AdSlot slot="header" />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-sm text-muted-foreground">Avg Score</p>
            <p className="text-3xl font-bold text-blue-600">{data.avgScore}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-sm text-muted-foreground">Best Score</p>
            <p className="text-3xl font-bold text-emerald-600">
              {data.bestScore}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-sm text-muted-foreground">Accuracy</p>
            <p className="text-3xl font-bold text-purple-600">
              {data.accuracy}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-sm text-muted-foreground">Avg Time</p>
            <p className="text-3xl font-bold text-foreground">
              {Math.floor(data.avgTime / 60)}m
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Score Trend (Line Chart) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">📈 Score Trend (Last 7)</CardTitle>
        </CardHeader>
        <CardContent>
          {lineData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis domain={[0, 100]} fontSize={12} />
                <Tooltip
                  contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={{ fill: "#2563eb", r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              More data needed
            </p>
          )}
        </CardContent>
      </Card>

      <AdSlot slot="between" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Exam-wise Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">📊 Exam Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            {examBarData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={examBarData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="exam" fontSize={12} />
                  <YAxis domain={[0, 100]} fontSize={12} />
                  <Tooltip
                    contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
                  />
                  <Legend />
                  <Bar
                    dataKey="avgScore"
                    name="Avg"
                    fill="#2563eb"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="bestScore"
                    name="Best"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No data yet
              </p>
            )}
          </CardContent>
        </Card>

        {/* Answer Breakdown Pie */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">🎯 Answer Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {pieData.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No data yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Exam-wise Stats Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Exam-Wise Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(data.examStats).map(([exam, stats]) => (
              <div key={exam}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{exam}</Badge>
                    <span className="text-sm text-muted-foreground">
                      {stats.attempts}{" "}
                      {stats.attempts === 1 ? "attempt" : "attempts"}
                    </span>
                  </div>
                  <span className="text-sm font-medium">
                    Avg: {stats.avgScore}% · Best: {stats.bestScore}%
                  </span>
                </div>
                <Progress value={stats.avgScore} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {["JEE", "NEET", "SSC"].map((e) => (
          <Link key={e} href={`/analytics/${e.toLowerCase()}`}>
            <Button variant="outline" className="w-full">
              📊 {e} Analytics
            </Button>
          </Link>
        ))}
      </div>

      <AdSlot slot="between" />
    </div>
  );
}
