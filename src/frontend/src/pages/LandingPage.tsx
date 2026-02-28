import { useNavigate } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { useActor } from "../hooks/useActor";

export default function LandingPage() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const visitRecorded = useRef(false);

  useEffect(() => {
    if (!actor || visitRecorded.current) return;
    visitRecorded.current = true;
    actor.recordVisit().catch(() => {});
  }, [actor]);

  return (
    <div className="relative flex flex-col items-center justify-between min-h-screen bg-obsidian overflow-hidden">
      {/* Background image */}
      <img
        src="/assets/generated/hirs-bg.dim_1920x1080.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        style={{ opacity: 0.35 }}
      />
      {/* Atmospheric overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.14 0.02 85 / 0.35) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 100%, oklch(0.10 0.012 85 / 0.2) 0%, transparent 60%)",
        }}
      />

      {/* Header */}
      <header className="w-full flex flex-col items-center pt-16 pb-8 px-4 z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="flex flex-col items-center gap-5"
        >
          {/* Thin rule above */}
          <div className="gold-rule w-32 md:w-56" />

          <h1 className="hirs-brand-title text-center text-2xl md:text-4xl lg:text-5xl gold-glow-text px-4">
            REAL.HIRS
          </h1>

          <p className="hirs-subtitle text-center text-[10px] md:text-xs tracking-[0.45em] px-4">
            OFFICIAL WEBSITE
          </p>

          {/* Thin rule below */}
          <div className="gold-rule w-32 md:w-56" />
        </motion.div>
      </header>

      {/* Center nav element */}
      <main className="flex-1 flex flex-col items-center justify-center z-10 gap-8">
        <motion.button
          onClick={() => navigate({ to: "/gallery" })}
          aria-label="Navigate to gallery"
          className="flex flex-col items-center gap-6 group cursor-pointer focus-visible:outline-none"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 1,
            delay: 0.6,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
        >
          {/* Circular chevron icon */}
          <motion.div
            className="relative flex items-center justify-center w-24 h-24 md:w-28 md:h-28 rounded-full border border-gold-dim animate-pulse-gold transition-all duration-700 group-hover:border-gold group-hover:gold-glow"
            style={{
              borderColor: "oklch(var(--gold-dim))",
            }}
            animate={{
              boxShadow: [
                "0 0 0 0 oklch(0.78 0.12 85 / 0), 0 0 15px oklch(0.78 0.12 85 / 0.08)",
                "0 0 0 10px oklch(0.78 0.12 85 / 0.04), 0 0 30px oklch(0.78 0.12 85 / 0.18)",
                "0 0 0 0 oklch(0.78 0.12 85 / 0), 0 0 15px oklch(0.78 0.12 85 / 0.08)",
              ],
            }}
            transition={{
              duration: 3.5,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            {/* Outer ring */}
            <div
              className="absolute inset-0 rounded-full border opacity-30 group-hover:opacity-60 transition-opacity duration-700"
              style={{
                borderColor: "oklch(var(--gold-dim))",
                transform: "scale(1.18)",
              }}
            />
            <motion.div
              animate={{ y: [0, 4, 0] }}
              transition={{
                duration: 2.5,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
            >
              <ChevronDown
                className="transition-colors duration-500"
                style={{
                  width: 28,
                  height: 28,
                  color: "oklch(var(--gold))",
                  strokeWidth: 1.5,
                }}
              />
            </motion.div>
          </motion.div>

          {/* "NEXT PAGE" label */}
          <motion.span
            className="hirs-subtitle text-[11px] md:text-xs tracking-[0.5em] group-hover:text-gold-bright transition-colors duration-500"
            style={{ color: "oklch(var(--gold-dim))" }}
          >
            NEXT PAGE
          </motion.span>
        </motion.button>
      </main>

      {/* Footer */}
      <footer className="w-full flex flex-col items-center pb-8 pt-4 z-10 gap-3 px-4">
        <div className="gold-rule w-24" />
        <p
          className="text-center text-[10px] tracking-widest uppercase opacity-40"
          style={{
            color: "oklch(var(--gold-dim))",
            fontFamily: "Satoshi, sans-serif",
          }}
        >
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-80 transition-opacity"
          >
            Built with love using caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
