import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
  eyebrow?: string;
  as?: "h1" | "h2";
}

export function SectionHeading({
  title,
  subtitle,
  align = "left",
  className,
  eyebrow,
  as = "h2",
}: SectionHeadingProps) {
  const HeadingTag = as;
  return (
    <div
      className={cn(
        "mb-12 md:mb-16 max-w-2xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      {eyebrow && (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-accent-soft font-mono">
          {eyebrow}
        </p>
      )}
      <HeadingTag className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] leading-tight">
        {title}
      </HeadingTag>
      {subtitle && (
        <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
          {subtitle}
        </p>
      )}
      <div
        className={cn(
          "mt-6 h-px w-16 bg-gradient-to-r from-accent via-accent-cyan/60 to-transparent",
          align === "center" && "mx-auto"
        )}
      />
    </div>
  );
}
