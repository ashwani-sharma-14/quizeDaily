import { blogs } from "@/lib/blogs";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/ad-slot";

type Props = {
  params: Promise<{ slug: string }>;
};

function createSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function getBlogFromSlug(slugParam: string) {
  return blogs.find((b) => createSlug(b.title) === slugParam);
}

function getCategoryColor(type?: string) {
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
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const blog = getBlogFromSlug(resolvedParams.slug);

  if (!blog) return { title: "Blog Not Found" };

  return {
    title: `${blog.title} | Daily Quizzes`,
    description: blog.content
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .substring(0, 160),
  };
}

export function generateStaticParams() {
  return blogs.map((blog) => ({
    slug: createSlug(blog.title),
  }));
}

export default async function BlogPostPage({ params }: Props) {
  const resolvedParams = await params;
  const blog = getBlogFromSlug(resolvedParams.slug);

  if (!blog) notFound();

  const tags = blog.tags || ["Exam Strategy", "Preparation", "Study Tips"];

  return (
    <div className="max-w-6xl mx-auto px-4 py-14 space-y-12">

      {/* Back Button */}
      <Link href="/blogs">
        <Button
          variant="ghost"
          className="text-muted-foreground hover:text-blue-600"
        >
          ← Back to Articles
        </Button>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">

        {/* ───────────── MAIN CONTENT ───────────── */}
        <div className="lg:col-span-3 space-y-10">

          {/* Article Header */}
          <header className="space-y-6 p-8 rounded-2xl bg-linear-to-br from-blue-50 via-white to-emerald-50 border shadow-sm">

            <Badge
              variant="outline"
              className={`w-fit font-medium ${getCategoryColor(blog.type)}`}
            >
              {blog.type || "Strategy"}
            </Badge>

            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 leading-tight tracking-tight">
              {blog.title}
            </h1>

            <div className="flex flex-wrap gap-4 text-sm text-slate-500">
              <span>
                {new Date().toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <span>•</span>
              <span>5 min read</span>
            </div>

            {/* TAGS */}
            <div className="flex flex-wrap gap-2 pt-2">
              {tags.map((tag: string, i: number) => (
                <Badge
                  key={i}
                  className="bg-slate-100 text-slate-700 border border-slate-300"
                >
                  #{tag}
                </Badge>
              ))}
            </div>
          </header>

          <AdSlot slot="between" />

          {/* Article Content */}
          <article
            className="prose prose-lg max-w-none
                       prose-headings:text-slate-800
                       prose-headings:font-semibold
                       prose-p:text-slate-700
                       prose-p:leading-relaxed
                       prose-a:text-blue-600
                       hover:prose-a:text-blue-500
                       prose-strong:text-slate-800
                       prose-img:rounded-xl
                       prose-hr:border-slate-200"
            dangerouslySetInnerHTML={{ __html: blog.content }}
          />

          {/* CTA */}
          <div className="mt-16 p-10 rounded-2xl bg-linear-to-br from-blue-100 to-purple-100 border text-center shadow-sm">
            <h3 className="text-xl font-semibold text-slate-800 mb-3">
              Ready to Improve Your Score?
            </h3>

            <p className="text-slate-600 mb-6">
              Practice daily with structured quizzes and detailed analytics
              to stay ahead of your competition.
            </p>

            <Link href="/">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                Start Daily Quiz →
              </Button>
            </Link>
          </div>

          <AdSlot slot="between" />
        </div>

        {/* ───────────── SIDEBAR ───────────── */}
        <aside className="space-y-8 lg:sticky lg:top-24 h-fit">

          <AdSlot slot="sidebar" />

          <div className="p-6 rounded-xl border bg-linear-to-br from-emerald-50 to-white shadow-sm space-y-4">
            <h3 className="font-semibold text-lg text-slate-800">
              Daily Quizzes Platform
            </h3>

            <p className="text-sm text-slate-600">
              Structured daily practice for JEE, NEET & SSC aspirants.
              Build speed, accuracy, and confidence.
            </p>

            <Link href="/">
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                Start Practicing
              </Button>
            </Link>
          </div>

          <AdSlot slot="sidebar" />
        </aside>
      </div>
    </div>
  );
}