"use client";

import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { BlogFeedback } from "@/components/blog-feedback";
import { NewsletterSignup } from "@/components/newsletter-signup";
import { BlogContentRenderer } from "./blog-content-renderer";
import type { BlogPost } from "@/lib/blog-store";
import { getCuratedTopicCoverImage } from "@/lib/image-search";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, Clock, Eye, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

function RelatedPostThumb({ item }: { item: BlogPost }) {
  const [src, setSrc] = useState<string>(() =>
    item.coverImage && !item.coverImage.includes("pollinations.ai")
      ? item.coverImage
      : getCuratedTopicCoverImage(item.title, item.tags)
  );
  const [step, setStep] = useState(0);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="dark-overlay relative h-28 w-full overflow-hidden bg-[#060a17]">
      <div className="flex h-full w-full items-end bg-gradient-to-br from-indigo-950 via-[#0a0f1e] to-purple-950/70 p-4">
        <span className="inline-flex items-center gap-1 rounded-md border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-indigo-300">
          <Sparkles className="h-3 w-3 text-indigo-400" />
          {item.tags?.[0] || "Article"}
        </span>
      </div>
      {step < 2 && (
        <Image
          src={src}
          alt={item.title}
          fill
          unoptimized
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setLoaded(false);
            if (step === 0) {
              setStep(1);
              setSrc(
                `/api/og/blog?slug=${encodeURIComponent(item.slug)}&title=${encodeURIComponent(item.title)}&tags=${encodeURIComponent((item.tags || []).slice(0, 3).join(","))}`
              );
            } else {
              setStep(2);
            }
          }}
          className={`object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
          sizes="300px"
        />
      )}
    </div>
  );
}

interface BlogPostClientProps {
  initialPost: BlogPost | null;
  slug: string;
  related: BlogPost[];
}

export function BlogPostClient({ initialPost, slug, related }: BlogPostClientProps) {
  const [post, setPost] = useState<BlogPost | null>(initialPost);
  const [loading, setLoading] = useState(!initialPost);
  const [retryOffset, setRetryOffset] = useState(0);

  const getCleanCover = useCallback((p: BlogPost | null, offset = 0) => {
    if (!p) return "";
    if (offset === 0 && p.coverImage && !p.coverImage.includes("pollinations.ai")) {
      return p.coverImage;
    }
    return getCuratedTopicCoverImage(p.title, p.tags, offset);
  }, []);

  const [imgSrc, setImgSrc] = useState<string>(() => getCleanCover(initialPost, 0));
  const [imageError, setImageError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);

  useEffect(() => {
    if (post) {
      setImgSrc(getCleanCover(post, 0));
      setRetryOffset(0);
      setImageError(false);
      setIsLoaded(false);
    }
  }, [post, getCleanCover]);

  const handleImageError = () => {
    setIsLoaded(false);
    if (post && retryOffset < 1) {
      const next = retryOffset + 1;
      setRetryOffset(next);
      setImgSrc(getCuratedTopicCoverImage(post.title, post.tags, next));
      return;
    }
    if (post && retryOffset === 1) {
      setRetryOffset(2);
      setImgSrc(
        `/api/og/blog?slug=${encodeURIComponent(post.slug)}&title=${encodeURIComponent(post.title)}&tags=${encodeURIComponent((post.tags || []).slice(0, 3).join(","))}`
      );
      return;
    }
    setImageError(true);
  };

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
        setReadingProgress(progress);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [post]);

  useEffect(() => {
    async function loadPost() {
      if (post) return;

      // 1. Try local storage
      try {
        const raw = localStorage.getItem("an_local_blogs");
        if (raw) {
          const localBlogs = JSON.parse(raw) as BlogPost[];
          const match = localBlogs.find((p) => p.slug === slug);
          if (match) {
            const cleanCover = (match.coverImage && !match.coverImage.includes("pollinations.ai"))
              ? match.coverImage
              : getCuratedTopicCoverImage(match.title, match.tags);
            setPost({ ...match, coverImage: cleanCover });
            setLoading(false);
            return;
          }
        }
      } catch {}

      // 2. Fetch from live API backend endpoint
      try {
        const res = await fetch(`/api/blogs/${encodeURIComponent(slug)}`);
        if (res.ok) {
          const data = (await res.json()) as { post?: BlogPost };
          if (data.post) {
            setPost(data.post);
          }
        }
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    }

    loadPost();
  }, [post, slug]);

  useEffect(() => {
    if (post?.title && typeof document !== "undefined") {
      document.title = `${post.title} · Abdul Nabi`;
    }
  }, [post]);

  if (loading) {
    return (
      <div className="section-padding pt-32 md:pt-36 flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin h-8 w-8 border-2 border-accent border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="section-padding pt-32 md:pt-36 text-center">
        <div className="container-narrow max-w-xl space-y-4">
          <h1 className="text-3xl font-bold text-white">Post not found</h1>
          <p className="text-slate-400">The article you are looking for does not exist or has been removed.</p>
          <LinkButton href="/blog" variant="secondary" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Blog
          </LinkButton>
        </div>
      </div>
    );
  }

  const ratingAvg = post.ratingCount ? (post.ratingSum ?? 0) / post.ratingCount : 0;

  return (
    <article className="section-padding pt-32 md:pt-36">
      {/* Top Sticky Reading Progress Bar */}
      <div
        className="fixed top-0 left-0 right-0 h-[3px] bg-white/5 z-50 pointer-events-none"
        role="progressbar"
        aria-valuenow={Math.round(readingProgress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Reading progress"
      >
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 transition-[width] duration-150 ease-out shadow-[0_0_12px_rgba(99,102,241,0.6)]"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      <div className="container-narrow max-w-3xl">
        <LinkButton
          href="/blog"
          variant="ghost"
          size="sm"
          className="mb-8 -ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to blog
        </LinkButton>

        <header className="mb-10">
          <div className="dark-overlay relative mb-8 h-56 overflow-hidden rounded-3xl border border-white/10 sm:h-72 bg-[#060a17]">
            <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-indigo-950 via-[#0a0f1e] to-purple-950/80 p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/15 px-3 py-1 text-xs font-mono font-semibold uppercase tracking-wider text-indigo-300">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                  {post.tags?.[0] || "Engineering Guide"}
                </span>
                <span className="text-xs font-mono text-slate-400">abdulnabi.org</span>
              </div>
              <p className="text-lg sm:text-xl font-semibold text-slate-100 line-clamp-2 max-w-2xl">
                {post.title}
              </p>
            </div>
            {imgSrc && !imageError && (
              <Image
                src={imgSrc}
                alt={post.title}
                fill
                unoptimized
                onLoad={() => setIsLoaded(true)}
                onError={handleImageError}
                referrerPolicy="no-referrer"
                className={`object-cover transition-opacity duration-300 ${isLoaded ? "opacity-100" : "opacity-0"}`}
                priority
                sizes="(max-width: 768px) 100vw, 768px"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#050814]/70 to-transparent pointer-events-none" />
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-slate-400">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Clock className="h-3.5 w-3.5 text-indigo-400" />
              {post.readTime || `${Math.max(2, Math.ceil((post.content?.split(/\s+/).length || 300) / 200))} min read`}
            </span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Eye className="h-3.5 w-3.5 text-emerald-400" />
              {post.views || Math.floor(120 + (post.slug.length * 17) % 350)} views
            </span>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl md:leading-tight">
            {post.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-slate-400">
            {post.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="accent">
                {tag}
              </Badge>
            ))}
          </div>
        </header>

        <GlassCard padding="lg" elevated className="max-w-full overflow-hidden break-words">
          <BlogContentRenderer content={post.content} />
          <BlogFeedback
            slug={post.slug}
            initialHelpful={post.helpfulCount ?? 0}
            initialNotHelpful={post.notHelpfulCount ?? 0}
            initialRatingAvg={ratingAvg}
            initialRatingCount={post.ratingCount ?? 0}
          />
        </GlassCard>

        {/* Newsletter Subscription Opt-In */}
        <NewsletterSignup className="mt-12" />

        {related.length > 0 && (
          <aside className="mt-16">
            <h2 className="mb-6 text-lg font-semibold text-white">
              More reading
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/blog/${item.slug}`}
                  className="group block"
                >
                  <GlassCard hover className="h-full overflow-hidden !p-0">
                    <RelatedPostThumb item={item} />
                    <div className="p-4">
                      <p className="text-xs text-slate-500">
                        {formatDate(item.date)}
                      </p>
                      <h3 className="mt-2 font-medium text-white transition-colors group-hover:text-accent-soft">
                        {item.title}
                      </h3>
                    </div>
                  </GlassCard>
                </Link>
              ))}
            </div>
          </aside>
        )}
      </div>
    </article>
  );
}
