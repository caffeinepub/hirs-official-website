import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Image as ImageIcon, Play, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { type MediaItem, MediaType } from "../backend";
import { useActor } from "../hooks/useActor";
import { useListMedia } from "../hooks/useQueries";

// ─── Lightbox ─────────────────────────────────────────────
function Lightbox({
  item,
  onClose,
}: {
  item: MediaItem;
  onClose: () => void;
}) {
  const url = item.blob.getDirectURL();

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
        style={{ background: "oklch(0.04 0 0 / 0.95)" }}
      >
        <motion.div
          className="relative max-w-5xl w-full flex flex-col items-center gap-4"
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute -top-10 right-0 text-gold-dim hover:text-gold transition-colors duration-300 focus-visible:outline-none"
            aria-label="Close lightbox"
          >
            <X size={20} />
          </button>

          {item.mediaType === MediaType.photo ? (
            <img
              src={url}
              alt={item.title}
              className="max-h-[80vh] w-auto rounded-sm object-contain"
              style={{ border: "1px solid oklch(var(--border))" }}
            />
          ) : (
            <video
              src={url}
              controls
              autoPlay
              className="max-h-[80vh] w-full rounded-sm"
              style={{ border: "1px solid oklch(var(--border))" }}
            >
              <track kind="captions" />
            </video>
          )}

          <p className="hirs-subtitle text-[11px] tracking-[0.4em]">
            {item.title}
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Media Card ───────────────────────────────────────────
function MediaCard({
  item,
  onClick,
}: { item: MediaItem; onClick: () => void }) {
  const [imgError, setImgError] = useState(false);
  const url = item.blob.getDirectURL();
  const isVideo = item.mediaType === MediaType.video;

  return (
    <motion.article
      className="luxury-card rounded-sm overflow-hidden cursor-pointer group"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -3 }}
      onClick={onClick}
    >
      <div className="relative aspect-square overflow-hidden bg-obsidian">
        {isVideo ? (
          <video
            src={url}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            muted
            preload="metadata"
          >
            <track kind="captions" />
          </video>
        ) : imgError ? (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon size={32} style={{ color: "oklch(var(--gold-dim))" }} />
          </div>
        ) : (
          <img
            src={url}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        )}

        {/* Overlay */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 flex items-center justify-center"
          style={{ background: "oklch(0.04 0 0 / 0.5)" }}
        >
          {isVideo && (
            <div
              className="w-12 h-12 rounded-full border flex items-center justify-center"
              style={{
                borderColor: "oklch(var(--gold))",
                background: "oklch(0.04 0 0 / 0.6)",
              }}
            >
              <Play
                size={18}
                fill="oklch(var(--gold))"
                style={{ color: "oklch(var(--gold))" }}
              />
            </div>
          )}
        </div>

        {/* Video badge */}
        {isVideo && (
          <div
            className="absolute top-3 right-3 px-2 py-0.5 text-[9px] tracking-widest uppercase rounded-sm"
            style={{
              background: "oklch(0.08 0 0 / 0.85)",
              border: "1px solid oklch(var(--gold-dim))",
              color: "oklch(var(--gold))",
              fontFamily: "Satoshi, sans-serif",
            }}
          >
            Video
          </div>
        )}
      </div>

      <div className="px-3 py-3">
        <p
          className="text-sm truncate"
          style={{
            color: "oklch(var(--gold-dim))",
            fontFamily: "Satoshi, sans-serif",
            fontWeight: 300,
            letterSpacing: "0.08em",
          }}
        >
          {item.title}
        </p>
      </div>
    </motion.article>
  );
}

// ─── Skeleton grid ────────────────────────────────────────
function GallerySkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: 8 }, (_, i) => `skel-${i}`).map((key) => (
        <div key={key} className="luxury-card rounded-sm overflow-hidden">
          <Skeleton
            className="aspect-square w-full"
            style={{ background: "oklch(0.14 0.005 80)" }}
          />
          <div className="px-3 py-3">
            <Skeleton
              className="h-3 w-3/4"
              style={{ background: "oklch(0.14 0.005 80)" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────
function EmptyGallery() {
  return (
    <motion.div
      className="flex flex-col items-center gap-6 py-24"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <div className="gold-rule w-24" />
      <p className="hirs-subtitle text-[11px] tracking-[0.45em]">
        COLLECTION COMING SOON
      </p>
      <div className="gold-rule w-24" />
    </motion.div>
  );
}

// ─── Gallery Page ─────────────────────────────────────────
export default function GalleryPage() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const { data: media, isLoading } = useListMedia();
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const visitRecorded = useRef(false);

  useEffect(() => {
    if (!actor || visitRecorded.current) return;
    visitRecorded.current = true;
    actor.recordVisit().catch(() => {});
  }, [actor]);

  return (
    <div className="min-h-screen bg-obsidian flex flex-col">
      {/* Atmospheric header gradient */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-40 pointer-events-none z-0"
        style={{
          background:
            "linear-gradient(to bottom, oklch(0.12 0.015 85 / 0.3), transparent)",
        }}
      />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 py-8">
        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          className="flex items-center gap-2 group focus-visible:outline-none"
          aria-label="Back to home"
        >
          <ArrowLeft
            size={16}
            className="transition-transform duration-300 group-hover:-translate-x-1"
            style={{ color: "oklch(var(--gold-dim))" }}
          />
          <span
            className="text-[10px] tracking-[0.4em] uppercase transition-colors duration-300 group-hover:text-gold"
            style={{
              color: "oklch(var(--gold-dim))",
              fontFamily: "Satoshi, sans-serif",
              fontWeight: 300,
            }}
          >
            Return
          </span>
        </button>

        <div className="flex flex-col items-center gap-2">
          <h1 className="hirs-brand-title text-xl md:text-2xl gold-glow-text">
            REAL.HIRS
          </h1>
          <div className="gold-rule w-20" />
          <p className="hirs-subtitle text-[9px] tracking-[0.5em]">
            COLLECTION
          </p>
        </div>

        <div className="w-16" aria-hidden="true" />
      </header>

      {/* Gallery */}
      <main className="flex-1 px-6 md:px-12 pb-16 z-10">
        {isLoading ? (
          <GallerySkeleton />
        ) : !media || media.length === 0 ? (
          <EmptyGallery />
        ) : (
          <motion.div
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {media.map((item) => (
              <MediaCard
                key={item.id.toString()}
                item={item}
                onClick={() => setSelected(item)}
              />
            ))}
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="z-10 flex flex-col items-center py-8 gap-3 px-4">
        <div className="gold-rule w-32" />
        <div className="flex items-center gap-6">
          <button
            type="button"
            className="text-[10px] tracking-widest uppercase opacity-40 hover:opacity-70 transition-opacity cursor-pointer bg-transparent border-none p-0"
            style={{
              color: "oklch(var(--gold-dim))",
              fontFamily: "Satoshi, sans-serif",
            }}
            onClick={() => navigate({ to: "/admin" })}
          >
            Admin
          </button>
          <span
            className="opacity-20"
            style={{ color: "oklch(var(--gold-dim))" }}
          >
            ·
          </span>
          <p
            className="text-[10px] tracking-widest uppercase opacity-40"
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
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>

      {/* Lightbox */}
      {selected && (
        <Lightbox item={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
