// ─────────────────────────────────────────────
// QUESTION
// ─────────────────────────────────────────────

export interface Question {
  question: string;          // English
  questionHi: string;        // Hindi (mandatory now)
  options: string[];         // English options (4)
  optionsHi: string[];       // Hindi options (4)
  correctIndex: number;      // 0–3
  topic: string;
  difficulty?: "Moderate" | "Difficult" | "Very Difficult";
}

// ─────────────────────────────────────────────
// QUIZ META
// ─────────────────────────────────────────────

export interface QuizMeta {
  durationMinutes: number;   // 45 or 90
  totalQuestions: number;    // 25 or 75
  negativeMarking?: number;  // optional future feature
  createdAt: string;
}

// ─────────────────────────────────────────────
// QUIZ
// ─────────────────────────────────────────────

export interface Quiz {
  exam: ExamType;
  date: string;
  meta: QuizMeta;
  questions: Question[];
}

// ─────────────────────────────────────────────
// USER ATTEMPT
// ─────────────────────────────────────────────

export interface QuizAttempt {
  exam: ExamType;
  date: string;
  answers: number[]; // -1 = unanswered
  timeSpent: number; // seconds
  startedAt: string;
  submittedAt: string;
}

// ─────────────────────────────────────────────
// RESULT
// ─────────────────────────────────────────────

export interface QuizResult {
  exam: ExamType;
  date: string;

  score: number;
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  percentage: number;

  timeSpent: number;
  rankEstimate?: number;

  topicWise: Record<
    string,
    {
      correct: number;
      total: number;
      accuracy: number;
    }
  >;

  difficultyBreakdown?: {
    moderate: number;
    difficult: number;
    veryDifficult: number;
  };
}

// ─────────────────────────────────────────────
// EXAM TYPE
// ─────────────────────────────────────────────

export type ExamType = "JEE" | "NEET" | "SSC";
