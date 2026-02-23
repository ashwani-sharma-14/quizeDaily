import Link from "next/link";
import { blogs } from "@/lib/blogs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/ad-slot";

export const metadata = {
  title: "Blogs | Daily Quizzes",
  description:
    "Read expert articles on JEE, NEET & SSC preparation strategies, study plans, and exam analysis.",
};

export default function BlogsPage() {
  if (!blogs.length) return null;

  const featured = blogs[0];
  const rest = blogs.slice(1);

  const createSlug = (title: string) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

  const getExcerpt = (content: string) =>
    content.replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .substring(0, 180) + "...";

  const getCategoryColor = (type: string) => {
    switch (type?.toLowerCase()) {
      case "jee":
        return "bg-blue-100 text-blue-700 border-blue-300";
      case "neet":
        return "bg-emerald-100 text-emerald-700 border-emerald-300";
      case "ssc":
        return "bg-purple-100 text-purple-700 border-purple-300";
      default:
        return "bg-orange-100 text-orange-700 border-orange-300";
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-14 space-y-16">

      {/* ───────────── HEADER ───────────── */}
      <section className="text-center max-w-2xl mx-auto">
        <div className="inline-block px-6 py-2 rounded-full bg-blue-100 text-blue-700 font-medium mb-6">
          📚 Exam Preparation Resources
        </div>

        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-800">
          Preparation Insights & Strategies
        </h1>

        <p className="mt-5 text-lg text-slate-600">
          Smart study techniques, exam breakdowns, and practical advice
          for JEE, NEET & SSC aspirants.
        </p>
      </section>

      {/* ───────────── FEATURED BLOG ───────────── */}
      <section>
        <Card className="overflow-hidden border bg-linear-to-br from-blue-50 via-white to-emerald-50 shadow-md hover:shadow-xl transition-all">
          <CardContent className="p-10 space-y-6">

            <Badge className="bg-blue-600 text-white">
              ⭐ Featured Article
            </Badge>

            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 leading-tight">
              {featured.title}
            </h2>

            <p className="text-slate-600 text-base">
              {getExcerpt(featured.content)}
            </p>

            <Link href={`/blogs/${createSlug(featured.title)}`}>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                Read Full Article →
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      <AdSlot slot="between" />

      {/* ───────────── BLOG GRID ───────────── */}
      <section>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">

          {rest.map((blog, idx) => (
            <Card
              key={idx}
              className="flex flex-col h-full border bg-white shadow-sm hover:shadow-lg transition-all duration-300 rounded-xl"
            >
              <CardHeader className="space-y-4">

                <Badge
                  variant="outline"
                  className={`w-fit text-xs font-medium ${getCategoryColor(blog.type)}`}
                >
                  {blog.type}
                </Badge>

                <CardTitle className="text-lg text-slate-800 line-clamp-2 leading-snug">
                  {blog.title}
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col">
                <p className="text-slate-600 text-sm mb-6 flex-1 line-clamp-3">
                  {getExcerpt(blog.content)}
                </p>

                <Link
                  href={`/blogs/${createSlug(blog.title)}`}
                  className="mt-auto block"
                >
                  <Button
                    variant="outline"
                    className="w-full border-blue-300 text-blue-700 hover:bg-blue-50 group"
                  >
                    Read More
                    <span className="ml-2 group-hover:translate-x-1 transition-transform">
                      →
                    </span>
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}

        </div>
      </section>

      <AdSlot slot="between" />
    </div>
  );
}