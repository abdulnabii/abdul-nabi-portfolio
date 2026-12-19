import { DraftPreviewBanner } from "@/components/draft-preview-banner";
import { SiteChrome } from "@/components/site-chrome";
import { siteContent } from "@/data/content";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#050814",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.abdulnabi.org"
  ),
  title: {
    default: "Abdul Nabi — Full-Stack Developer & AI/ML Engineer | Karachi",
    template: `%s · Abdul Nabi`,
  },
  description:
    "Portfolio of Abdul Nabi — Full-Stack Engineer & AI/ML Developer specializing in Next.js 14, TypeScript, Python ML, Supabase, REST APIs, and Application Security. Based in Karachi, Pakistan. Open to remote work.",
  keywords: [
    "Abdul Nabi",
    "Abdul Nabi developer",
    "Abdul Nabi portfolio",
    "Abdul Nabi Khaskheli",
    "abdulnabi.org",
    "Full-Stack Developer Karachi",
    "Full-Stack Engineer Pakistan",
    "Next.js Developer Pakistan",
    "TypeScript developer",
    "React developer Pakistan",
    "Python ML Engineer",
    "AI engineer Pakistan",
    "Machine Learning developer",
    "Application Security developer",
    "AppSec engineer",
    "Supabase developer",
    "Postgres Database Engineer",
    "Next.js 14 app router",
    "hire full stack developer Pakistan",
    "freelance developer Karachi",
    "Blood Sugar Tracker FYP",
    "30 days 30 AI projects",
    "AI blog generator",
    "web developer portfolio",
    "software engineer portfolio Pakistan",
  ],
  authors: [{ name: "Abdul Nabi", url: "https://www.abdulnabi.org" }],
  creator: "Abdul Nabi",
  publisher: "Abdul Nabi",
  alternates: {
    canonical: "https://www.abdulnabi.org",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.abdulnabi.org",
    title: "Abdul Nabi — Full-Stack Developer & AI/ML Engineer",
    description:
      "Portfolio of Abdul Nabi — Next.js, TypeScript, Python ML, Supabase, REST APIs, and Application Security. Based in Karachi, Pakistan.",
    siteName: "Abdul Nabi — abdulnabi.org",
    images: [
      {
        url: "https://www.abdulnabi.org/profile.jpg",
        width: 1200,
        height: 630,
        alt: "Abdul Nabi — Full-Stack Developer & AI/ML Engineer",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Abdul Nabi — Full-Stack Developer & AI/ML Engineer",
    description:
      "Portfolio of Abdul Nabi — Next.js, TypeScript, Python ML, Supabase, REST APIs, and AppSec. Based in Karachi, Pakistan.",
    images: ["https://www.abdulnabi.org/profile.jpg"],
    creator: "@abdulnabii",
    site: "@abdulnabii",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/icon.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  category: "technology",
};

import { SettingsProvider } from "@/components/settings-provider";
import {
  getSiteSettings,
  getAboutData,
  getSkillsData,
  getExperienceData,
  getEducationData,
  getSectionVisibility,
} from "@/lib/settings-store";
import { getBackgroundThemeSettings } from "@/lib/theme-store";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const about = await getAboutData();
  const skills = await getSkillsData();
  const experience = await getExperienceData();
  const education = await getEducationData();
  const sectionVisibility = await getSectionVisibility();
  const bgTheme = await getBackgroundThemeSettings();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://www.abdulnabi.org/#person",
        name: "Abdul Nabi",
        alternateName: "Abdul Nabi Khaskheli",
        jobTitle: "Full-Stack Developer & AI/ML Engineer",
        description:
          "Full-Stack Engineer & AI/ML Developer specializing in Next.js 14, TypeScript, Python, Supabase, and Application Security. Based in Karachi, Pakistan.",
        url: "https://www.abdulnabi.org",
        image: {
          "@type": "ImageObject",
          url: "https://www.abdulnabi.org/profile.jpg",
          width: 400,
          height: 400,
        },
        email: "abdulnabi@abdulnabi.org",
        sameAs: [
          "https://github.com/abdulnabii",
          "https://linkedin.com/in/abdul-nabi-95391a3b0",
        ],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Karachi",
          addressRegion: "Sindh",
          addressCountry: "PK",
        },
        alumniOf: {
          "@type": "EducationalOrganization",
          name: "University of Sindh",
        },
        knowsAbout: [
          "Next.js",
          "TypeScript",
          "React",
          "Full-Stack Web Development",
          "Python",
          "Machine Learning",
          "Application Security",
          "Supabase",
          "PostgreSQL",
          "REST APIs",
          "AI Engineering",
        ],
        hasOccupation: {
          "@type": "Occupation",
          name: "Full-Stack Software Engineer",
          occupationLocation: {
            "@type": "City",
            name: "Karachi",
          },
          skills: "Next.js, TypeScript, React, Python, Machine Learning, Supabase, PostgreSQL, Application Security",
        },
      },
      {
        "@type": "WebSite",
        "@id": "https://www.abdulnabi.org/#website",
        url: "https://www.abdulnabi.org",
        name: "Abdul Nabi — Portfolio & Blog",
        description: "Portfolio and blog of Abdul Nabi, Full-Stack Developer & AI/ML Engineer based in Karachi, Pakistan.",
        publisher: { "@id": "https://www.abdulnabi.org/#person" },
        inLanguage: "en-US",
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: "https://www.abdulnabi.org/blog?q={search_term_string}",
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "ProfilePage",
        "@id": "https://www.abdulnabi.org/#profilepage",
        url: "https://www.abdulnabi.org",
        name: "Abdul Nabi — Official Developer Profile",
        mainEntity: { "@id": "https://www.abdulnabi.org/#person" },
      },
      {
        "@type": "FAQPage",
        "@id": "https://www.abdulnabi.org/#faq",
        mainEntity: [
          {
            "@type": "Question",
            name: "Who is Abdul Nabi?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Abdul Nabi (Abdul Nabi Khaskheli) is a Full-Stack Software Engineer and AI/ML Developer based in Karachi, Pakistan, specializing in Next.js 14, TypeScript, Python ML, Supabase, and Application Security.",
            },
          },
          {
            "@type": "Question",
            name: "What is Blood Sugar Tracker FYP?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Blood Sugar Tracker is a clinical healthcare machine learning web application engineered by Abdul Nabi that predicts diabetes risk probability and glucose trends using patient biological markers and Scikit-Learn models.",
            },
          },
          {
            "@type": "Question",
            name: "What is Abdul Nabi's core tech stack?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Abdul Nabi specializes in Next.js 14/16 (App Router), React 19, TypeScript, Python (Scikit-Learn, FastAPI), Supabase (PostgreSQL, Row Level Security), Tailwind CSS, and Application Security (AppSec).",
            },
          },
          {
            "@type": "Question",
            name: "Where can I explore Abdul Nabi's free AI tools and projects?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "You can explore 30+ interactive AI tools and live developer labs at https://www.abdulnabi.org/mini-projects and full project case studies at https://www.abdulnabi.org/projects.",
            },
          },
        ],
      },
    ],
  };

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Abdul Nabi — Full-Stack & AI/ML Engineering Blog RSS Feed"
          href="https://www.abdulnabi.org/feed.xml"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var def="${bgTheme.defaultMode || 'dark'}";var t=localStorage.getItem("app_theme")||def;if(t==="light"){document.documentElement.classList.add("light");document.documentElement.classList.remove("dark");}else{document.documentElement.classList.add("dark");document.documentElement.classList.remove("light");}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className={`${inter.variable} font-sans bg-ambient antialiased`}>
        <SettingsProvider
          initialSettings={settings}
          initialAbout={about}
          initialSkills={skills}
          initialExperience={experience}
          initialEducation={education}
          initialSectionVisibility={sectionVisibility}
        >
          <DraftPreviewBanner />
          <SiteChrome initialBgTheme={bgTheme}>{children}</SiteChrome>
        </SettingsProvider>
      </body>
    </html>
  );
}
