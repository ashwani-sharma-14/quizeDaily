import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AdSlot } from "@/components/ad-slot";

const exams = [
  {
    id: "JEE",
    title: "JEE Main & Advanced",
    description: "Physics, Chemistry & Mathematics",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    color: "bg-blue-600",
    lightColor: "bg-blue-50 border-blue-200",
    textColor: "text-blue-700",
    icon: "⚛️",
  },
  {
    id: "NEET",
    title: "NEET UG",
    description: "Physics, Chemistry & Biology",
    subjects: ["Physics", "Chemistry", "Biology"],
    color: "bg-emerald-600",
    lightColor: "bg-emerald-50 border-emerald-200",
    textColor: "text-emerald-700",
    icon: "🧬",
  },
  {
    id: "SSC",
    title: "SSC CGL / CHSL",
    description: "Quantitative, Reasoning & GK",
    subjects: ["Quant", "Reasoning", "GK"],
    color: "bg-purple-600",
    lightColor: "bg-purple-50 border-purple-200",
    textColor: "text-purple-700",
    icon: "📊",
  },
];

function getTodayInfo() {
  const now = new Date();
  const day = now.getDay();
  const isWeekend = day === 0 || day === 6;
  const dayName = now.toLocaleDateString("en-IN", { weekday: "long" });
  const dateStr = now.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return { isWeekend, dayName, dateStr };
}

export default function HomePage() {
  const { isWeekend, dayName, dateStr } = getTodayInfo();

  return (
    <div className="space-y-8">
      {/* Hero section */}
      <section className="text-center py-8 md:py-12">
        <Badge
          variant="secondary"
          className="mb-4 text-sm font-medium px-4 py-1"
        >
          {isWeekend
            ? "🔥 Weekend Full Mock Test"
            : `📅 ${dayName}'s Daily Quiz`}
        </Badge>
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
          Daily AI-Generated Quizzes
          <br />
          <span className="text-blue-600">for JEE, NEET & SSC</span>
        </h1>
        <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
          {isWeekend
            ? "Take a full-length mock test this weekend. 40 exam-pattern questions to test your preparation."
            : "Practice 20 fresh exam-pattern questions every day. Track your progress topic-wise."}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">{dateStr}</p>
      </section>

      <AdSlot slot="header" />

      {/* Exam Cards */}
      <section>
        <h2 className="text-xl font-semibold text-foreground mb-4">
          Choose Your Exam
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {exams.map((exam) => (
            <Link href={`/quiz/${exam.id}`} key={exam.id}>
              <Card
                className={`${exam.lightColor} border hover:shadow-md transition-shadow cursor-pointer h-full`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{exam.icon}</span>
                    <div>
                      <CardTitle className="text-lg">{exam.title}</CardTitle>
                      <CardDescription>{exam.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 flex-wrap mb-4">
                    {exam.subjects.map((s) => (
                      <Badge
                        key={s}
                        variant="outline"
                        className={exam.textColor}
                      >
                        {s}
                      </Badge>
                    ))}
                  </div>
                  <Button
                    className={`w-full ${exam.color} text-white hover:opacity-90`}
                  >
                    {isWeekend ? "Start Mock Test" : "Start Today's Quiz"} →
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <AdSlot slot="between" />

      <Separator />

      {/* Why section */}
      <section className="py-4">
        <h2 className="text-xl font-semibold text-foreground mb-4 text-center">
          Why QuizDaily?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              icon: "🤖",
              title: "AI Generated",
              desc: "Fresh questions daily using AI",
            },
            {
              icon: "📱",
              title: "Mobile Friendly",
              desc: "Practice anywhere, anytime",
            },
            {
              icon: "📊",
              title: "Topic Analysis",
              desc: "Know your strong & weak areas",
            },
            {
              icon: "🆓",
              title: "100% Free",
              desc: "No signup needed to practice",
            },
          ].map((item) => (
            <Card
              key={item.title}
              className="text-center border-none shadow-none bg-white"
            >
              <CardContent className="pt-6">
                <span className="text-3xl">{item.icon}</span>
                <h3 className="font-semibold mt-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {item.desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <AdSlot slot="between" />
    </div>
  );
}
