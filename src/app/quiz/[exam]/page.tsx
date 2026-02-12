"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
// import { Separator } from "@/components/ui/separator";
import { AdSlot } from "@/components/ad-slot";
import { ProctoredMode } from "@/components/proctored-mode";
import { QuizLocked } from "@/components/quiz-locked";
import { Quiz, ExamType } from "@/lib/types";
import { toast } from "sonner";
export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const exam = (params.exam as string)?.toUpperCase() as ExamType;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizLang, setQuizLang] = useState<"en" | "hi">("en");
  const [error, setError] = useState<string | null>(null);

  // Re-attempt check state
  const [alreadyAttempted, setAlreadyAttempted] = useState(false);
  const [prevResult, setPrevResult] = useState<{
    scorePercentage: number;
    correctCount: number;
    totalQuestions: number;
    timeTakenSeconds: number;
  } | null>(null);

  // Hide navbar during quiz
  useEffect(() => {
    if (quizStarted) {
      document.body.classList.add("quiz-active");
    }
    return () => {
      document.body.classList.remove("quiz-active");
    };
  }, [quizStarted]);

  // Ref for fetchQuiz to avoid hoisting issues
  const examRef = useRef(exam);
  useEffect(() => {
    examRef.current = exam;
  }, [exam]);

  const fetchQuiz = useCallback(() => {
    setLoading(true);
    setError(null);

    fetch(`/api/quiz?exam=${examRef.current}`)
      .then(async (r) => {
        if (!r.ok) {
          const data = await r.json().catch(() => ({}));
          // throw new Error(data.error || "Failed to load quiz");
          toast.error(data.error || "Failed to load quiz");
        }
        return r.json();
      })
      .then((data: Quiz) => {
        if (!data?.questions) {
          toast.error("Invalid quiz data");
        }

        setQuiz(data);
        setAnswers(new Array(data.questions.length).fill(-1));
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Something went wrong");
        toast.error(err.message || "Something went wrong");
        setLoading(false);
      });
  }, []);

  const checkedStorage = useRef(false);

  useEffect(() => {
    if (!exam || !["JEE", "NEET", "SSC"].includes(exam)) {
      router.push("/");
      return;
    }

    if (checkedStorage.current) return;
    checkedStorage.current = true;

    const localKey = `attempted_${exam}_${new Date().toISOString().split("T")[0]}`;
    const cached = localStorage.getItem(localKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      setTimeout(() => {
        setAlreadyAttempted(true);
        setPrevResult(parsed);
        setLoading(false);
      }, 0);
      return;
    }

    fetch(`/api/attempt/check?exam=${exam}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.attempted) {
          setAlreadyAttempted(true);
          setPrevResult({
            scorePercentage: data.scorePercentage,
            correctCount: data.correctCount,
            totalQuestions: data.totalQuestions,
            timeTakenSeconds: data.timeTakenSeconds,
          });
          localStorage.setItem(
            localKey,
            JSON.stringify({
              scorePercentage: data.scorePercentage,
              correctCount: data.correctCount,
              totalQuestions: data.totalQuestions,
              timeTakenSeconds: data.timeTakenSeconds,
            }),
          );
          setLoading(false);
        } else {
          fetchQuiz();
        }
      })
      .catch(() => fetchQuiz());
  }, [exam, router, fetchQuiz]);

  useEffect(() => {
    if (loading || !quizStarted || submitting) return;
    const timer = setInterval(() => setTimeElapsed((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [loading, quizStarted, submitting]);

  const selectAnswer = useCallback(
    (optionIndex: number) => {
      if (submitting) return;
      setAnswers((prev) => {
        const newAnswers = [...prev];
        newAnswers[currentQ] = optionIndex;
        return newAnswers;
      });
    },
    [currentQ, submitting],
  );

  const handleSubmit = useCallback(async () => {
    if (!quiz || submitting) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/attempt/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          exam,
          answers,
          questions: quiz.questions.map((q) => ({
            correctIndex: q.correctIndex,
            topic: q.topic,
          })),
          timeSpent: timeElapsed,
        }),
      });

      const data = await res.json();

      if (res.status === 409) {
        setAlreadyAttempted(true);
        setPrevResult({
          scorePercentage: data.scorePercentage,
          correctCount: 0,
          totalQuestions: quiz.questions.length,
          timeTakenSeconds: timeElapsed,
        });
        return;
      }

      const topicWise: Record<string, { correct: number; total: number }> = {};
      quiz.questions.forEach((q, i) => {
        if (!topicWise[q.topic]) topicWise[q.topic] = { correct: 0, total: 0 };
        topicWise[q.topic].total++;
        if (answers[i] === q.correctIndex) topicWise[q.topic].correct++;
      });

      const result = {
        exam,
        date: quiz.date,
        score: data.correct,
        total: data.total,
        correct: data.correct,
        incorrect: data.incorrect,
        unanswered: data.unanswered,
        percentage: data.percentage,
        timeSpent: timeElapsed,
        topicWise,
        answers,
        questions: quiz.questions,
      };

      const localKey = `attempted_${exam}_${quiz.date}`;
      localStorage.setItem(
        localKey,
        JSON.stringify({
          scorePercentage: data.percentage,
          correctCount: data.correct,
          totalQuestions: data.total,
          timeTakenSeconds: timeElapsed,
        }),
      );

      sessionStorage.setItem("quizResult", JSON.stringify(result));

      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => {
          toast.error("Failed to exit fullscreen");
        });
      }

      router.push(`/quiz/${exam.toLowerCase()}/result`);
    } catch {
      toast.error("Failed to submit quiz");
      setSubmitting(false);
    }
  }, [quiz, answers, timeElapsed, exam, router, submitting]);

  const handleConfirmSubmit = useCallback(() => {
    if (!quiz || submitting) return;

    const unanswered = answers.filter((a) => a === -1).length;

    if (unanswered > 0) {
      const confirmSubmit = confirm(
        `You still have ${unanswered} unanswered question(s).\n\nAre you sure you want to submit the test?`,
      );

      if (!confirmSubmit) return;
    } else {
      const confirmSubmit = confirm(
        "Are you sure you want to submit the test?",
      );

      if (!confirmSubmit) return;
    }

    handleSubmit();
  }, [quiz, submitting, answers, handleSubmit]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading quiz...</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <Card className="max-w-md w-full text-center border-red-200 bg-red-50">
          <CardContent className="py-8 space-y-4">
            <h2 className="text-xl font-semibold text-red-700">
              Quiz Unavailable
            </h2>

            <p className="text-sm text-red-600">{error}</p>

            <Button
              onClick={fetchQuiz}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Retry
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push("/")}
              className="w-full"
            >
              Go Back Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (alreadyAttempted && prevResult) {
    return (
      <QuizLocked
        exam={exam}
        scorePercentage={prevResult.scorePercentage}
        correctCount={prevResult.correctCount}
        totalQuestions={prevResult.totalQuestions}
        timeTakenSeconds={prevResult.timeTakenSeconds}
      />
    );
  }

  if (!quiz) return null;

  const answeredCount = answers.filter((a) => a !== -1).length;
  const progressPercent = (answeredCount / quiz.questions.length) * 100;
  const question = quiz.questions[currentQ];

  return (
    <>
      <ProctoredMode
        enabled={true}
        onAutoSubmit={handleSubmit}
        exam={exam}
        questionCount={quiz.questions.length}
        onLanguageChange={(lang) => {
          setQuizLang(lang);
          setQuizStarted(true);
        }}
      />

      <div className="max-w-6xl mx-auto px-4 lg:px-6 py-4">
        {/* ───────────────── HEADER BAR ───────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-blue-100 text-blue-800 border border-blue-300">
              {exam}
            </Badge>

            <Badge variant="secondary">{quiz.date}</Badge>

            <Badge className="bg-emerald-100 text-emerald-700 border border-emerald-300 text-xs">
              🛡️ Proctored
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <Badge variant="outline" className="font-mono px-3 py-1">
              ⏱ {formatTime(timeElapsed)}
            </Badge>

            <Badge variant="secondary">
              {answeredCount}/{quiz.questions.length}
            </Badge>

            <Button
              onClick={handleConfirmSubmit}
              disabled={submitting}
              variant="destructive"
              className="h-9 text-xs sm:text-sm"
            >
              Finish Test
            </Button>
          </div>
        </div>

        <Progress value={progressPercent} className="h-2 mb-6" />

        {/* ───────────────── MAIN LAYOUT ───────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* ───────────── QUESTION AREA ───────────── */}
          <div className="lg:col-span-3 space-y-5">
            <AdSlot slot="header" />

            <Card className="border shadow-sm">
              <CardHeader className="pb-3 space-y-3">
                {/* TOPIC BADGE - Full width */}
                <div className="flex justify-between items-center">
                  <Badge
                    variant="outline"
                    className="text-xs bg-purple-50 text-purple-700 border-purple-200"
                  >
                    📘 {question.topic}
                  </Badge>

                  <span className="text-xs text-muted-foreground">
                    Question {currentQ + 1} / {quiz.questions.length}
                  </span>
                </div>

                {/* QUESTION TEXT */}
                <CardTitle className="text-base sm:text-lg font-semibold leading-relaxed">
                  <span className="text-blue-600 mr-2 font-bold">
                    Q{currentQ + 1}.
                  </span>

                  {quizLang === "hi" && question.questionHi
                    ? question.questionHi
                    : question.question}
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-3 pt-2">
                {(quizLang === "hi" && question.optionsHi
                  ? question.optionsHi
                  : question.options
                ).map((option, idx) => {
                  const isSelected = answers[currentQ] === idx;

                  return (
                    <button
                      key={idx}
                      onClick={() => selectAnswer(idx)}
                      disabled={submitting}
                      className={`w-full text-left p-3 sm:p-4 rounded-xl border transition-all text-sm sm:text-base
          ${
            isSelected
              ? "border-blue-500 bg-blue-50 text-blue-900 font-medium shadow-sm"
              : "border-border hover:border-blue-300 hover:bg-slate-50"
          }
          ${submitting ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`min-w-[28px] h-7 flex items-center justify-center rounded-full text-xs font-semibold
              ${
                isSelected
                  ? "bg-blue-600 text-white"
                  : "bg-muted text-muted-foreground"
              }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="leading-relaxed">{option}</span>
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            {/* ───────────── NAVIGATION BUTTONS ───────────── */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <Button
                variant="outline"
                onClick={() => setCurrentQ((q) => Math.max(0, q - 1))}
                disabled={currentQ === 0}
                className="w-full sm:w-auto"
              >
                ← Previous
              </Button>

              <span className="text-sm text-muted-foreground">
                {currentQ + 1} / {quiz.questions.length}
              </span>

              {currentQ < quiz.questions.length - 1 ? (
                <Button
                  onClick={() => setCurrentQ((q) => q + 1)}
                  className="w-full sm:w-auto"
                >
                  Next →
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white w-full sm:w-auto"
                >
                  {submitting ? "Submitting..." : "Submit Quiz ✓"}
                </Button>
              )}
            </div>

            {/* 💻 Desktop Ad (below navigation buttons) */}
            <div className="hidden lg:block mt-4">
              <AdSlot slot="between" key={`desktop-q-ad-${currentQ}`} />
            </div>
          </div>

          {/* ───────────── SIDEBAR (DESKTOP NAVIGATOR) ───────────── */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-6 space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold">
                    Question Navigator
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-4 gap-2">
                    {quiz.questions.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentQ(i)}
                        className={`h-9 rounded-md text-sm font-medium transition-all
                    ${
                      i === currentQ
                        ? "bg-blue-600 text-white"
                        : answers[i] !== -1
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <AdSlot slot="sidebar" />
            </div>
          </div>
        </div>

        <AdSlot slot="sidebar" />
      </div>
    </>
  );
}
