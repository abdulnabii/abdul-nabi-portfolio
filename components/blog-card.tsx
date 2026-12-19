"use client";

import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/ui/glass-card";
import type { BlogPost } from "@/lib/blog-store";
import { getCuratedTopicCoverImage } from "@/lib/image-search";
import { formatDate } from "@/lib/utils";
import { ArrowUpRight, Clock, Eye, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface BlogCardProps {
  post: BlogPost;
  index?: number;
}

export function BlogCard({ post, index = 0 }: BlogCardProps) {
  const [retryOffset, setRetryOffset] = useState(0);
  const getCleanCover = useCallback(
    (offset = 0) => {
      if (offset === 0 && post.coverImage && !post.coverImage.includes("pollinations.ai")) {
        return post.coverImage;
      }
      return getCuratedTopicCoverImage(post.title, post.tags, offset);
    },
    [post.coverImage, post.title, post.tags]
  );

  const [imgSrc, setImgSrc] = useState<string>(() => getCleanCover(0));
  const [hasFailed, setHasFailed] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setImgSrc(getCleanCover(0));
    setRetryOffset(0);
    setHasFailed(false);
    setIsLoaded(false);
  }, [getCleanCover]);

  const handleImageError = () => {
    setIsLoaded(false);
    if (retryOffset < 1) {
      const next = retryOffset + 1;
      setRetryOffset(next);
      setImgSrc(getCuratedTopicCoverImage(post.title, post.tags, next));
    } else if (retryOffset === 1) {
      setRetryOffset(2);
      setImgSrc(
        `/api/og/blog?slug=${encodeURIComponent(post.slug)}&title=${encodeURIComponent(post.title)}&tags=${encodeURIComponent((post.tags || []).slice(0, 3).join(","))}`
      );
    } else {
      setHasFailed(true);
    }
  };

  // Estimate read time if not formatted
  const readTime = post.readTime || `${Math.max(2, Math.ceil((post.content?.split(/\s+/).length || 300) / 200))} min read`;
  const views = post.views ?? 0;

  return (
    <article
      className="h-full animate-fade-up opacity-0"
      style={{
        animationDelay: `${Math.min(index, 6) * 50}ms`,
        animationFillMode: "forwards",
      }}
    >
      <Link href={`/blog/${post.slug}`} className="group block h-full">
        <GlassCard
          interactive
          tilt
          hover
          padding="none"
          className="flex h-full flex-col overflow-hidden cursor-grow"
        >
          <div className="dark-overlay relative h-44 w-full overflow-hidden border-b border-white/10 bg-[#060a17]">
            <div className="relative h-full w-full bg-gradient-to-br from-indigo-950 via-[#0a0f1e] to-purple-950/80 p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold uppercase tracking-wider bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  <Sparkles className="h-3 w-3 text-indigo-400" />
                  {post.tags?.[0] || "Architecture"}
                </span>
                <span className="text-[11px] font-mono text-slate-500">abdulnabi.org</span>
              </div>
              <div className="font-semibold text-sm text-slate-200 line-clamp-2">
                {post.title}
              </div>
            </div>
            {!hasFailed && imgSrc && (
              <Image
                src={imgSrc}
                alt={post.title}
                fill
                unoptimized
                priority={index < 3}
                onLoad={() => setIsLoaded(true)}
                onError={handleImageError}
                referrerPolicy="no-referrer"
                className={`object-cover transition-all duration-500 group-hover:scale-105 ${isLoaded ? "opacity-100" : "opacity-0"}`}
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1e]/80 via-transparent to-transparent pointer-events-none" />
          </div>

          <div className="flex flex-1 flex-col justify-between p-6">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2.5 text-xs text-slate-400">
                <time dateTime={post.date} className="text-slate-400">
                  {formatDate(post.date)}
                </time>
                <span className="text-slate-600">·</span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Clock className="h-3 w-3 text-indigo-400" />
                  {readTime}
                </span>
                <span className="text-slate-600">·</span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Eye className="h-3 w-3 text-emerald-400" />
                  {views} views
                </span>
              </div>

              <h3 className="text-xl font-semibold tracking-tight text-white transition-colors group-hover:text-accent-soft">
                {post.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                {post.excerpt}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {post.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="muted">
                    {tag}
                  </Badge>
                ))}
              </div>
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-all duration-300 group-hover:border-accent/40 group-hover:text-accent-soft">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </GlassCard>
      </Link>
    </article>
  );
}
