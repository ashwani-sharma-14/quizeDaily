import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | Daily Quizzes",
  description:
    "Learn how Daily Quizzes collects, uses, and protects your personal information.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      {/* Header */}
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-muted-foreground mt-3 text-sm">
          Last updated: {new Date().toLocaleDateString()}
        </p>
      </div>

      {/* Content */}
      <div className="space-y-10 text-base leading-relaxed">

        {/* Introduction */}
        <section className="space-y-4">
          <p>
            At <strong>Daily Quizzes</strong>, we value your privacy and are
            committed to protecting your personal information. This Privacy
            Policy explains how we collect, use, store, and safeguard your data
            when you use our platform.
          </p>
          <p>
            By accessing or using Daily Quizzes, you agree to the practices
            described in this Privacy Policy.
          </p>
        </section>

        {/* Information We Collect */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">
            1. Information We Collect
          </h2>

          <p className="mb-3">
            We may collect the following categories of information:
          </p>

          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Account Information:</strong> When you sign in (for
              example, via Google authentication), we may receive your name,
              email address, and basic profile details.
            </li>
            <li>
              <strong>Quiz & Performance Data:</strong> Your answers, scores,
              time spent, ranking information, and topic-wise analytics.
            </li>
            <li>
              <strong>Usage Data:</strong> Information about how you interact
              with our platform, including pages visited and features used.
            </li>
            <li>
              <strong>Device & Technical Information:</strong> IP address,
              browser type, device type, and approximate location data for
              security, analytics, and fraud prevention purposes.
            </li>
          </ul>
        </section>

        {/* How We Use Information */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">
            2. How We Use Your Information
          </h2>

          <ul className="list-disc pl-6 space-y-2">
            <li>To operate and maintain the Daily Quizzes platform</li>
            <li>To track progress and provide performance analytics</li>
            <li>To ensure fair use and prevent cheating or abuse</li>
            <li>To improve platform performance and user experience</li>
            <li>To send important updates, security notifications, or support responses</li>
          </ul>
        </section>

        {/* Advertising & Cookies */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">
            3. Advertising & Cookies
          </h2>

          <p className="mb-3">
            We may use third-party advertising partners such as Google AdSense
            to display advertisements on our website.
          </p>

          <ul className="list-disc pl-6 space-y-2">
            <li>
              These partners may use cookies or similar technologies to serve
              ads based on your previous visits to this and other websites.
            </li>
            <li>
              Google may use advertising cookies to personalize ad content.
            </li>
            <li>
              You may opt out of personalized advertising by adjusting your
              preferences in your Google Ads Settings.
            </li>
          </ul>

          <p className="mt-3">
            We do not control third-party cookies and encourage users to review
            the privacy policies of advertising providers.
          </p>
        </section>

        {/* Data Storage & Security */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">
            4. Data Storage & Security
          </h2>

          <p>
            We implement reasonable technical and organizational safeguards to
            protect your information against unauthorized access, alteration,
            disclosure, or destruction.
          </p>

          <p className="mt-3">
            However, no internet-based service can guarantee absolute security.
            By using our platform, you acknowledge and accept this inherent risk.
          </p>
        </section>

        {/* Your Rights */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">
            5. Your Rights & Choices
          </h2>

          <ul className="list-disc pl-6 space-y-2">
            <li>You may request access to your stored quiz data.</li>
            <li>You may request deletion of your account and associated data.</li>
            <li>You may discontinue use of the platform at any time.</li>
          </ul>
        </section>

        {/* Third Party Services */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">
            6. Third-Party Services
          </h2>

          <p>
            Our platform may rely on trusted third-party providers for
            authentication, hosting, analytics, and advertising services.
            These services operate under their own privacy policies, which we
            encourage you to review.
          </p>
        </section>

        {/* Policy Updates */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">
            7. Updates to This Privacy Policy
          </h2>

          <p>
            We may update this Privacy Policy from time to time to reflect
            changes in legal requirements, technology, or platform features.
            Updates will be posted on this page along with a revised date.
          </p>
        </section>

        {/* Contact */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">
            8. Contact Information
          </h2>

          <p>
            If you have any questions or concerns regarding this Privacy Policy
            or how your information is handled, please contact us through our
            official contact page.
          </p>

          <p className="mt-3 font-medium text-blue-600 hover:underline">
            <Link href="/contact">
              Visit Our Contact Page
            </Link>
          </p>

          <p className="mt-4 text-sm text-muted-foreground">
            We strive to respond to all legitimate inquiries within a reasonable
            timeframe.
          </p>
        </section>
      </div>
    </div>
  );
}