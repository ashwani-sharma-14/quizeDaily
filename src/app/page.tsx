import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
    gradient: "from-blue-500 to-blue-700",
    icon: "⚛️",
  },
  {
    id: "NEET",
    title: "NEET UG",
    description: "Physics, Chemistry & Biology",
    subjects: ["Physics", "Chemistry", "Biology"],
    gradient: "from-emerald-500 to-emerald-700",
    icon: "🧬",
  },
  {
    id: "SSC",
    title: "SSC CGL / CHSL",
    description: "Quantitative, Reasoning & GK",
    subjects: ["Quant", "Reasoning", "GK"],
    gradient: "from-purple-500 to-purple-700",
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
    <div className="space-y-20">

      {/* ───────────── HERO SECTION ───────────── */}
      <section className="relative text-center py-20 px-4 overflow-hidden">

        {/* Background Gradient Glow */}
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-linear-to-br from-blue-200 via-purple-200 to-emerald-200 opacity-40 blur-3xl rounded-full pointer-events-none" />

        <div className="relative max-w-3xl mx-auto">

          <Badge className="mb-5 bg-blue-100 text-blue-700 border border-blue-300 px-4 py-1">
            {isWeekend
              ? "🔥 Weekend Full Mock Test"
              : `📅 ${dayName}'s Daily Quiz`}
          </Badge>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight text-slate-800">
            Crack Competitive Exams
            <br />
            <span className="bg-linear-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
              One Quiz at a Time.
            </span>
          </h1>

          <p className="mt-6 text-lg text-slate-600">
            {isWeekend
              ? "Simulate real exam pressure with full-length mock tests designed to match the latest exam pattern."
              : "Practice fresh AI-generated questions daily and build speed, accuracy, and confidence for JEE, NEET & SSC."}
          </p>

          <p className="mt-3 text-sm text-slate-500">
            {dateStr}
          </p>

          <div className="mt-10 flex justify-center gap-4 flex-wrap">
            <Link href="#exams">
              <Button
                size="lg"
                className="px-8 bg-blue-600 hover:bg-blue-700 text-white shadow-md"
              >
                Start Practicing →
              </Button>
            </Link>

            <Link href="/blogs">
              <Button
                variant="outline"
                size="lg"
                className="border-blue-300 text-blue-700 hover:bg-blue-50"
              >
                Preparation Articles
              </Button>
            </Link>
          </div>

          <p className="mt-6 text-sm text-slate-500">
            🚀 100% Free • 📊 Performance Analytics • 🧠 AI-Powered Questions
          </p>

        </div>
      </section>

      <AdSlot slot="header" />

      {/* ───────────── EXAM SECTION ───────────── */}
      <section id="exams" className="max-w-6xl mx-auto px-4">        <div className="text-center mb-12">
        <h2 className="text-3xl font-semibold text-slate-800">
          Choose Your Target Exam
        </h2>
        <p className="text-slate-600 mt-3 max-w-xl mx-auto">
          Structured quizzes tailored for India’s most competitive exams.
          Practice consistently and stay ahead of the competition.
        </p>
      </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {exams.map((exam) => (
            <Link href={`/quiz/${exam.id}`} key={exam.id}>
              <Card className="h-full flex flex-col justify-between rounded-2xl shadow-md hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 flex items-center justify-center rounded-xl text-white bg-linear-to-br ${exam.gradient} shadow-md`}
                    >
                      <span className="text-2xl">{exam.icon}</span>
                    </div>

                    <div>
                      <CardTitle className="text-lg text-slate-800">
                        {exam.title}
                      </CardTitle>
                      <CardDescription>
                        {exam.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col flex-1 justify-between">                  <div className="flex flex-wrap gap-2 mb-6">
                  {exam.subjects.map((s) => (
                    <Badge
                      key={s}
                      className="bg-slate-100 text-slate-700 border border-slate-300"
                    >
                      {s}
                    </Badge>
                  ))}
                </div>

                  <Button
                    className={`w-full bg-linear-to-r ${exam.gradient} text-white hover:opacity-90 shadow-md`}
                  >                    {isWeekend
                    ? "Start Mock Test"
                    : "Start Today's Quiz"} →
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <AdSlot slot="between" />

      <Separator className="max-w-6xl mx-auto" />

      {/* ───────────── WHY SECTION ───────────── */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-semibold text-slate-800">
            Why Students Choose Daily Quizzes
          </h2>
          <p className="text-slate-600 mt-3 max-w-xl mx-auto">
            Designed to help you practice smarter, not just harder.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {[
            {
              icon: "🤖",
              title: "AI Generated",
              desc: "Fresh exam-pattern questions every single day.",
            },
            {
              icon: "📊",
              title: "Performance Analytics",
              desc: "Detailed topic-wise breakdown & improvement tracking.",
            },
            {
              icon: "📱",
              title: "Mobile Friendly",
              desc: "Practice anytime, anywhere, seamlessly.",
            },
            {
              icon: "🎯",
              title: "Exam-Focused",
              desc: "Questions aligned with real exam patterns.",
            },
          ].map((item) => (
            <Card
              key={item.title}
              className="text-center border bg-linear-to-br from-white to-blue-50 hover:shadow-lg transition rounded-2xl"
            >
              <CardContent className="pt-10 pb-8">
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="font-semibold text-slate-800">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 mt-3">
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