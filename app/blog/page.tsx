import { BlogGridClient } from "@/components/blog/blog-grid-client";
import { SectionHeading } from "@/components/ui/section-heading";
import { getPublishedBlogs } from "@/lib/blog-store";
import type { Metadata } from "next";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Blog — Abdul Nabi | Next.js, AI & Full-Stack Engineering",
  description:
    "Articles on Next.js App Router, TypeScript, AI engineering, Application Security, and full-stack product development — written by Abdul Nabi, developer based in Karachi, Pakistan.",
  alternates: {
    canonical: "https://www.abdulnabi.org/blog",
  },
  openGraph: {
    title: "Blog — Abdul Nabi | Next.js, AI & Full-Stack Engineering",
    description:
      "Practical notes on Next.js, TypeScript, AI engineering, and application security by Abdul Nabi.",
    url: "https://www.abdulnabi.org/blog",
    type: "website",
    images: [
      {
        url: "https://www.abdulnabi.org/profile.jpg",
        width: 1200,
        height: 630,
        alt: "Abdul Nabi Blog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog — Abdul Nabi | Next.js, AI & Full-Stack Engineering",
    description:
      "Practical notes on Next.js, TypeScript, AI engineering, and application security by Abdul Nabi.",
    images: ["https://www.abdulnabi.org/profile.jpg"],
  },
};

export default async function BlogPage() {
  const posts = await getPublishedBlogs();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://www.abdulnabi.org",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: "https://www.abdulnabi.org/blog",
          },
        ],
      },
      {
        "@type": "Blog",
        "@id": "https://www.abdulnabi.org/blog#blog",
        name: "Abdul Nabi Blog",
        url: "https://www.abdulnabi.org/blog",
        description: "Articles on Next.js, AI engineering, TypeScript, and Application Security by Abdul Nabi.",
        author: {
          "@type": "Person",
          "@id": "https://www.abdulnabi.org/#person",
          name: "Abdul Nabi",
        },
        blogPost: posts.slice(0, 10).map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          url: `https://www.abdulnabi.org/blog/${post.slug}`,
          datePublished: post.date,
          description: post.excerpt,
          image: post.coverImage || "https://www.abdulnabi.org/profile.jpg",
          author: { "@type": "Person", name: "Abdul Nabi" },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="section-padding pt-32 md:pt-36">
        <div className="container-narrow">
          <SectionHeading
            as="h1"
            eyebrow="Journal"
            title="Blog"
            subtitle="Practical notes on product UI, application security, App Router architecture, and shipping discipline."
          />

          <BlogGridClient initialPosts={posts} />
        </div>
      </div>
    </>
  );
}
