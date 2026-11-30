"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Heart, Images, Send } from "lucide-react";
import { AuthScene } from "@/components/auth-scene";
import { Wordmark } from "@/components/brand";
import { Panel } from "@/components/ui/panel";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { APP_NAME } from "@/lib/config";

/**
 * Guest pages: a 3D darkroom fills the page, the pitch sits bottom-left, and
 * the form rides in a card on the right (centred on phones). The layers drift
 * against the pointer at different depths.
 */
export function AuthShell({ title, description, children, footer }: { title: string; description?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  const root = useParallax();

  return (
    <div ref={root} className="relative isolate min-h-dvh overflow-hidden bg-ground">
      <AuthScene className="absolute inset-0 -z-10" />
      {/* Scrims keep the copy legible over the prints. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,var(--ground)_12%,color-mix(in_srgb,var(--ground)_75%,transparent)_30%,transparent_58%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_100%_50%,var(--ground)_0%,transparent_70%)] max-lg:hidden" />

      <div className="mx-auto flex min-h-dvh max-w-[1320px] flex-col px-4 sm:px-8">
        <header className="flex h-16 items-center justify-between">
          <Wordmark href="/login" className="[&_img]:h-[18px]" />
          <ThemeToggle />
        </header>

        <main className="grid flex-1 items-center gap-12 py-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:py-12">
          <section className="hidden self-end pb-4 lg:block" style={depth(-18)}>
            <p className="eyebrow">Studio workspace</p>
            <h2 className="mt-4 max-w-[560px] text-[46px] font-bold leading-[1.06] tracking-[-0.035em] text-ink short:max-w-[480px] short:text-[38px]">
              Every frame, from the shoot to the final delivery.
            </h2>
            <p className="mt-5 max-w-[440px] text-[15px] leading-6 text-muted short:hidden">
              Upload the shoot, let clients heart their favourites, and hand over the finals, all from one place.
            </p>
            <ul className="mt-7 flex flex-wrap gap-2" style={depth(-8)}>
              {FEATURES.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-[13px] font-medium text-ink backdrop-blur-md"
                >
                  <Icon className="size-3.5 text-muted" />
                  {label}
                </li>
              ))}
            </ul>
          </section>

          <div className="mx-auto w-full max-w-[420px] lg:mx-0" style={depth(6)}>
            <Panel className="bg-surface/88 p-6 shadow-float backdrop-blur-xl sm:p-8">
              <p className="eyebrow">Studio access</p>
              <h1 className="mt-2 text-title font-bold tracking-[-0.02em] text-ink">{title}</h1>
              {description && <p className="mt-2 text-sm text-muted">{description}</p>}
              <div className="mt-7">{children}</div>
              {footer && <div className="mt-7 border-t border-line pt-5 text-sm text-muted">{footer}</div>}
            </Panel>
          </div>
        </main>

        <footer className="flex h-14 items-center justify-between gap-4 text-xs text-faint">
          <span>© {new Date().getFullYear()} {APP_NAME}</span>
          <span className="hidden font-mono uppercase tracking-[0.12em] sm:inline">Proofing · Selection · Delivery</span>
        </footer>
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: Images, label: "Client proofing" },
  { icon: Heart, label: "Favourite picks" },
  { icon: Send, label: "Final delivery" },
];

/** Offset a layer by the pointer: negative moves against it (far), positive with it (near). */
function depth(px: number): CSSProperties {
  return {
    transform: `translate3d(calc(var(--px, 0) * ${px}px), calc(var(--py, 0) * ${px * 0.7}px), 0)`,
    willChange: "transform",
  };
}

/** Eases --px/--py (−1…1) on the root toward the pointer, for depth() layers. */
function useParallax() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let frame = 0;
    const step = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--px", x.toFixed(4));
      el.style.setProperty("--py", y.toFixed(4));
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(step) : 0;
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      tx = (event.clientX / window.innerWidth) * 2 - 1;
      ty = (event.clientY / window.innerHeight) * 2 - 1;
      kick();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return ref;
}
