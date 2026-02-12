import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AdSlot } from "@/components/ad-slot";
import { AuthProvider } from "@/components/auth-provider";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "QuizDaily – Daily AI-Generated Quizzes for JEE, NEET & SSC",
  description:
    "Practice daily AI-generated quizzes for JEE, NEET, and SSC exams. Free, exam-pattern questions every day with instant results and topic-wise analysis.",
  keywords:
    "JEE quiz, NEET quiz, SSC quiz, daily quiz, exam preparation, AI quiz",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-50 min-h-screen`}
      >
        {adsenseClientId && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
        <AuthProvider>
          <Header />
          <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
          <Toaster position="top-center" richColors />
          <Footer />
          {/* Mobile sticky ad */}
          <AdSlot slot="sticky" />
        </AuthProvider>
      </body>
    </html>
  );
}
