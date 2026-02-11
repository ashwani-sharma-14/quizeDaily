"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AdSlot } from "@/components/ad-slot";
import { ProctoredMode } from "@/components/proctored-mode";
import { QuizLocked } from "@/components/quiz-locked";
import { Quiz, ExamType } from "@/lib/types";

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
  useEffect(() => { examRef.current = exam; }, [exam]);

  const fetchQuiz = useCallback(() => {
    fetch(`/api/quiz?exam=${examRef.current}`)
      .then((r) => r.json())
      .then((data: Quiz) => {
        setQuiz(data);
        setAnswers(new Array(data.questions.length).fill(-1));
        setLoading(false);
      })
      .catch(() => router.push("/"));
  }, [router]);

  // Check if already attempted today - using ref to avoid double-execution and strict mode issues
  const checkedStorage = useRef(false);
  
  useEffect(() => {
    if (!exam || !["JEE", "NEET", "SSC"].includes(exam)) {
      router.push("/");
      return;
    }

    if (checkedStorage.current) return;
    checkedStorage.current = true;

    // Check localStorage first (instant)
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

    // Check server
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
          localStorage.setItem(localKey, JSON.stringify({
            scorePercentage: data.scorePercentage,
            correctCount: data.correctCount,
            totalQuestions: data.totalQuestions,
            timeTakenSeconds: data.timeTakenSeconds,
          }));
          setLoading(false);
        } else {
          fetchQuiz();
        }
      })
      .catch(() => fetchQuiz());
  }, [exam, router, fetchQuiz]);

  // Timer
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
    [currentQ, submitting]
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

      // Build result for display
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

      // Mark as attempted in localStorage
      const localKey = `attempted_${exam}_${quiz.date}`;
      localStorage.setItem(localKey, JSON.stringify({
        scorePercentage: data.percentage,
        correctCount: data.correct,
        totalQuestions: data.total,
        timeTakenSeconds: timeElapsed,
      }));

      sessionStorage.setItem("quizResult", JSON.stringify(result));

      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => {});
      }

      router.push(`/quiz/${exam.toLowerCase()}/result`);
    } catch (error) {
      console.error("Submit failed:", error);
      setSubmitting(false);
    }
  }, [quiz, answers, timeElapsed, exam, router, submitting]);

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

      <div className="space-y-4 max-w-3xl mx-auto">
        {/* Quiz header bar */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-blue-700 border-blue-300 bg-blue-50">
              {exam}
            </Badge>
            <Badge variant="secondary">{quiz.date}</Badge>
            <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50 text-xs">
              🛡️ Proctored
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="font-mono text-base px-3 py-1">
              ⏱ {formatTime(timeElapsed)}
            </Badge>
            <Badge variant="secondary">
              {answeredCount}/{quiz.questions.length} answered
            </Badge>
          </div>
        </div>

        <Progress value={progressPercent} className="h-2" />
        <AdSlot slot="header" />

        {/* Question card */}
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-base font-semibold leading-relaxed">
                <span className="text-blue-600 mr-2">Q{currentQ + 1}.</span>
                {quizLang === "hi" && question.questionHi ? question.questionHi : question.question}
              </CardTitle>
              <Badge variant="outline" className="shrink-0 text-xs">
                {question.topic}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {(quizLang === "hi" && question.optionsHi ? question.optionsHi : question.options).map((option, idx) => {
              const isSelected = answers[currentQ] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => selectAnswer(idx)}
                  disabled={submitting}
                  className={`w-full text-left p-3 rounded-lg border transition-all text-sm ${
                    isSelected
                      ? "border-blue-500 bg-blue-50 text-blue-900 font-medium"
                      : "border-border hover:border-blue-300 hover:bg-slate-50"
                  } ${submitting ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs mr-3 ${
                    isSelected ? "bg-blue-600 text-white" : "bg-muted text-muted-foreground"
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {option}
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Fresh ad on every question — key forces remount = new impression */}
        <AdSlot slot="between" key={`q-ad-${currentQ}`} />

        {/* Navigation */}
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentQ((q) => Math.max(0, q - 1))}
            disabled={currentQ === 0}
          >
            ← Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            {currentQ + 1} of {quiz.questions.length}
          </span>
          {currentQ < quiz.questions.length - 1 ? (
            <Button onClick={() => setCurrentQ((q) => q + 1)}>Next →</Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {submitting ? "Submitting..." : "Submit Quiz ✓"}
            </Button>
          )}
        </div>
        <Separator />

        {/* Question grid navigator */}
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-2">Question Navigator</p>
          <div className="flex flex-wrap gap-2">
            {quiz.questions.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentQ(i)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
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
        </div>

        <div className="pt-2">
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-12 text-base"
          >
            {submitting
              ? "Submitting..."
              : `Submit Quiz (${answeredCount}/${quiz.questions.length} answered)`}
          </Button>
        </div>

        <AdSlot slot="between" />
      </div>
    </>
  );
}
