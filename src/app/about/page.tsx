import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Daily Quizzes",
  description:
    "Learn more about Daily Quizzes and our mission to help students prepare for competitive exams through structured daily practice.",
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-4xl font-bold tracking-tight mb-6">
        About Daily Quizzes
      </h1>

      <p className="text-lg text-muted-foreground mb-8">
        Helping students practice consistently, improve accuracy, and prepare
        confidently for competitive examinations.
      </p>

      <div className="space-y-8 text-base leading-relaxed">

        {/* Introduction */}
        <section>
          <p>
            <strong>Daily Quizzes</strong> is an online practice platform built
            for students preparing for competitive exams such as JEE, NEET,
            SSC, and other objective-based tests. Our platform focuses on
            structured daily practice to help learners build speed, accuracy,
            and confidence.
          </p>
        </section>

        {/* Mission */}
        <section>
          <h2 className="text-2xl font-semibold mb-3">
            Our Mission
          </h2>
          <p>
            We believe that consistent practice is the foundation of exam
            success. Our mission is to provide a focused, fair, and accessible
            environment where students can test themselves daily and track
            their performance over time.
          </p>
        </section>

        {/* What We Offer */}
        <section>
          <h2 className="text-2xl font-semibold mb-3">
            What We Offer
          </h2>

          <ul className="list-disc pl-6 space-y-2">
            <li>Daily quizzes across multiple exam categories</li>
            <li>Topic-wise performance analysis and score tracking</li>
            <li>Ranking system for performance comparison</li>
            <li>Proctored mode for serious self-assessment</li>
            <li>Clean, mobile-friendly interface for distraction-free learning</li>
          </ul>
        </section>

        {/* How It Works */}
        <section>
          <h2 className="text-2xl font-semibold mb-3">
            How the Platform Works
          </h2>

          <p>
            Each day, new quizzes are made available for different exam
            categories. Students can attempt the quiz once per day and review
            detailed results including accuracy, time spent, and topic-wise
            performance.
          </p>

          <p className="mt-3">
            This daily repetition encourages discipline and continuous
            improvement — key factors in competitive exam preparation.
          </p>
        </section>

        {/* Commitment */}
        <section>
          <h2 className="text-2xl font-semibold mb-3">
            Our Commitment
          </h2>

          <p>
            We are committed to continuously improving question quality,
            analytics, and overall user experience. Our goal is to make
            structured exam practice accessible to every learner.
          </p>
        </section>

      </div>
    </div>
  );
}