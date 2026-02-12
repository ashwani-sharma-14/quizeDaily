"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AdSlot } from "@/components/ad-slot";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface AnalyticsData {
  exam: string;
  date: string;
  totalToday: number;
  avgScore: number;
  avgTime: number;
  distribution: Record<string, number>;
  myScore: number | null;
  percentile: number | null;
}

const DIST_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#10b981"];

export default function ExamAnalyticsPage() {
  const params = useParams();
  const exam = (params.exam as string)?.toUpperCase();

  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!exam) return;
    fetch(`/api/analytics/${exam}`)
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [exam]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Failed to load analytics.</p>
      </div>
    );
  }

  const distData = Object.entries(data.distribution).map(([range, count]) => ({
    range,
    count,
  }));

  const formatTime = (s: number) => `${Math.floor(s / 60)}m ${s % 60}s`;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">📊 {exam} Analytics</h1>
        <Badge variant="secondary">{data.date}</Badge>
      </div>

      <AdSlot slot="header" />

      {/* Percentile highlight */}
      {data.myScore !== null && data.percentile !== null && (
        <Alert className="bg-blue-50 border-blue-200">
          <AlertTitle className="text-lg">
            🏆 You scored {data.myScore}%
          </AlertTitle>
          <AlertDescription className="text-blue-800">
            You performed better than <strong>{data.percentile}%</strong> of all
            users who attempted today&apos;s {exam} quiz!
          </AlertDescription>
        </Alert>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-sm text-muted-foreground">Attempts Today</p>
            <p className="text-3xl font-bold text-blue-600">
              {data.totalToday}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-sm text-muted-foreground">Avg Score</p>
            <p className="text-3xl font-bold text-emerald-600">
              {data.avgScore}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-sm text-muted-foreground">Avg Time</p>
            <p className="text-3xl font-bold text-purple-600">
              {data.avgTime > 0 ? formatTime(data.avgTime) : "—"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Score Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Score Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          {data.totalToday > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={distData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="range" fontSize={12} />
                  <YAxis fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
                    formatter={(value: number | undefined) => [
                      `${value ?? 0} users`,
                      "Count",
                    ]}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {distData.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={DIST_COLORS[idx % DIST_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>

              {/* Text breakdown */}
              <div className="mt-4 space-y-2">
                {distData.map((d, idx) => {
                  const pct =
                    data.totalToday > 0
                      ? Math.round((d.count / data.totalToday) * 100)
                      : 0;
                  return (
                    <div key={d.range} className="flex items-center gap-2">
                      <span className="text-sm w-16 font-medium">
                        {d.range}%
                      </span>
                      <Progress
                        value={pct}
                        className="flex-1 h-2"
                        style={
                          {
                            "--progress-color": DIST_COLORS[idx],
                          } as React.CSSProperties
                        }
                      />
                      <span className="text-sm text-muted-foreground w-20 text-right">
                        {d.count} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              No attempts yet today. Be the first!
            </p>
          )}
        </CardContent>
      </Card>

      <AdSlot slot="between" />

      <Separator />

      {/* Quick links */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link href={`/quiz/${exam.toLowerCase()}`} className="flex-1">
          <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
            Take Today&apos;s {exam} Quiz
          </Button>
        </Link>
        <Link href="/dashboard" className="flex-1">
          <Button variant="outline" className="w-full">
            📈 Full Dashboard
          </Button>
        </Link>
      </div>

      <AdSlot slot="between" />
    </div>
  );
}
