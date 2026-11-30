import Link from "next/link";
import { cn } from "@/lib/cn";
import { APP_NAME } from "@/lib/config";

/** The product mark: a frame on a strip of film, the picked one lit by the safelight. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-6", className)} aria-hidden="true">
      <rect x="1" y="1" width="22" height="22" rx="6" className="fill-ink" />
      <rect x="5.5" y="6.5" width="13" height="11" rx="1.5" className="fill-accent" />
      <g className="fill-ground">
        <rect x="5.5" y="3" width="2" height="1.8" rx=".4" />
        <rect x="11" y="3" width="2" height="1.8" rx=".4" />
        <rect x="16.5" y="3" width="2" height="1.8" rx=".4" />
        <rect x="5.5" y="19.2" width="2" height="1.8" rx=".4" />
        <rect x="11" y="19.2" width="2" height="1.8" rx=".4" />
        <rect x="16.5" y="19.2" width="2" height="1.8" rx=".4" />
      </g>
    </svg>
  );
}

/**
 * The studio logo (public/logo): black on light pages, white in dark mode, or
 * always white (tone="white") on surfaces that are dark in both themes. Size it by height.
 */
export function Logo({ className, tone = "auto" }: { className?: string; tone?: "auto" | "white" }) {
  if (tone === "white") {
    return <img src="/logo/logo-white.png" alt={APP_NAME} width={962} height={190} className={cn("h-4 w-auto", className)} />;
  }
  return (
    <>
      <img src="/logo/logo-black.png" alt={APP_NAME} width={962} height={190} className={cn("h-4 w-auto dark:hidden", className)} />
      <img src="/logo/logo-white.png" alt={APP_NAME} width={962} height={190} className={cn("hidden h-4 w-auto dark:block", className)} />
    </>
  );
}

export function Wordmark({ href = "/dashboard", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} aria-label={APP_NAME} className={cn("inline-flex items-center", className)}>
      <Logo />
    </Link>
  );
}

const INITIAL_SIZES = {
  sm: "size-8 text-[13px]",
  md: "size-9 text-sm",
  lg: "size-14 text-xl",
} as const;

/**
 * The photographer's brand on client pages: their initial in the accent, or
 * (tone="ink") in an ink circle like the account avatar of the app bar.
 */
export function BrandInitial({
  name,
  className,
  tone = "accent",
  size = "md",
}: {
  name: string;
  className?: string;
  tone?: "accent" | "ink";
  size?: keyof typeof INITIAL_SIZES;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold",
        INITIAL_SIZES[size],
        tone === "ink" ? "bg-ink text-ground" : "bg-accent text-on-accent",
        className,
      )}
    >
      {name.trim().charAt(0).toUpperCase() || "·"}
    </span>
  );
}
