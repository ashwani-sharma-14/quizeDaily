import type { Metadata } from "next";

import { Geist, Geist_Mono } from "next/font/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

import { AuthProvider } from "@/components/auth-provider";
import { Analytics } from "@vercel/analytics/react";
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
  title: {
    default: "Daily Quizzes – Daily AI-Generated Quizzes for JEE, NEET & SSC",
    template: "%s | Daily Quizzes"
  },
  description:
    "Master your exam preparation with Daily Quizzes. Free, daily AI-generated mock tests for JEE Main, NEET UG, and SSC CGL. Get instant results and topic-wise analysis.",
  keywords: [
    "JEE Main mock test", "NEET UG practice", "SSC CGL quiz", "daily current affairs", "AI quiz generator", "free online test series", "competitive exams India", "exam preparation", "previous year questions"
  ],
  authors: [{ name: "Daily Quizzes" }],
  creator: "Daily Quizzes",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://daily-quizzes.vercel.app/",
    title: "Daily Quizzes – Daily AI-Generated Quizzes",
    description: "Free, AI-generated daily mock tests for JEE, NEET, and SSC with instant detailed analysis.",
    siteName: "Daily Quizzes",
    images: [
      {
        url: "https://daily-quizzes.vercel.app/og-image.png",
        width: 800,
        height: 600,
        alt: "Daily Quizzes Logo",
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Daily Quizzes – AI Quizzes for JEE, NEET & SSC",
    description: "Free daily mock tests for Indian competitive exams.",
    images: ["https://daily-quizzes.vercel.app/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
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
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
          ></script>
        )}
        <AuthProvider>
          <Header />
          <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
          <Toaster position="top-center" richColors />
          <Footer />
        </AuthProvider>
      </body>
      <Analytics />
    </html>
  );
}
