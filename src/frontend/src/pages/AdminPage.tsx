import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle,
  Film,
  Image as ImageIcon,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Trash2,
  Upload,
  User,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { type MediaItem, MediaType } from "../backend";
import { useActor } from "../hooks/useActor";
import {
  useDeleteMedia,
  useListMedia,
  useUploadMedia,
  useVisitorStats,
} from "../hooks/useQueries";

const SESSION_KEY = "hirs_admin_token";

// ─── Login Form ────────────────────────────────────────────
function LoginForm({ onLogin }: { onLogin: (token: string) => void }) {
  const navigate = useNavigate();
  const { actor } = useActor();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor || !username.trim() || !password.trim()) return;

    setIsSubmitting(true);
    setError("");

    try {
      const token = await actor.adminLogin(username.trim(), password);
      if (token) {
        onLogin(token);
      } else {
        setError("Invalid credentials. Please try again.");
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      className="flex flex-col items-center gap-8 py-16 px-4"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Icon */}
      <motion.div
        className="flex items-center justify-center w-14 h-14 rounded-sm"
        style={{
          background: "oklch(0.13 0.008 80)",
          border: "1px solid oklch(var(--gold-dim) / 0.3)",
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.5 }}
      >
        <Lock size={22} style={{ color: "oklch(var(--gold))" }} />
      </motion.div>

      {/* Heading */}
      <div className="flex flex-col items-center gap-2">
        <h2
          className="font-display text-xl tracking-widest"
          style={{ color: "oklch(var(--gold))" }}
        >
          ADMIN ACCESS
        </h2>
        <div className="gold-rule w-20" />
        <p
          className="text-xs text-center max-w-xs opacity-50 leading-relaxed mt-1"
          style={{ fontFamily: "Satoshi, sans-serif" }}
        >
          Enter your credentials to access the administration panel.
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 w-full max-w-sm"
      >
        {/* Username */}
        <div className="flex flex-col gap-2">
          <Label
            htmlFor="admin-username"
            className="text-[11px] tracking-[0.35em] uppercase flex items-center gap-2"
            style={{
              color: "oklch(var(--gold-dim))",
              fontFamily: "Satoshi, sans-serif",
            }}
          >
            <User size={10} />
            Username
          </Label>
          <Input
            id="admin-username"
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError("");
            }}
            placeholder="Enter username"
            required
            autoComplete="username"
            disabled={isSubmitting}
            className="bg-transparent border-border text-sm h-11"
            style={{
              fontFamily: "Satoshi, sans-serif",
              borderColor: "oklch(var(--border))",
              background: "oklch(0.11 0.005 80)",
            }}
          />
        </div>

        {/* Password */}
        <div className="flex flex-col gap-2">
          <Label
            htmlFor="admin-password"
            className="text-[11px] tracking-[0.35em] uppercase flex items-center gap-2"
            style={{
              color: "oklch(var(--gold-dim))",
              fontFamily: "Satoshi, sans-serif",
            }}
          >
            <Lock size={10} />
            Password
          </Label>
          <Input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            placeholder="Enter password"
            required
            autoComplete="current-password"
            disabled={isSubmitting}
            className="bg-transparent border-border text-sm h-11"
            style={{
              fontFamily: "Satoshi, sans-serif",
              borderColor: "oklch(var(--border))",
              background: "oklch(0.11 0.005 80)",
            }}
          />
        </div>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="text-[11px] tracking-wide text-center"
              style={{
                color: "oklch(0.65 0.18 25)",
                fontFamily: "Satoshi, sans-serif",
              }}
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Submit button */}
        <Button
          type="submit"
          disabled={isSubmitting || !username.trim() || !password.trim()}
          className="h-11 text-xs tracking-[0.4em] uppercase mt-1"
          style={{
            background:
              isSubmitting || !username.trim() || !password.trim()
                ? "oklch(0.22 0.01 80)"
                : "oklch(var(--gold))",
            color:
              isSubmitting || !username.trim() || !password.trim()
                ? "oklch(0.45 0 0)"
                : "oklch(0.08 0 0)",
            fontFamily: "Satoshi, sans-serif",
            transition: "all 0.3s ease",
          }}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-3 w-3 animate-spin" />
              Verifying…
            </>
          ) : (
            "Enter"
          )}
        </Button>

        {/* Return home */}
        <Button
          type="button"
          variant="ghost"
          onClick={() => navigate({ to: "/" })}
          className="h-9 text-[11px] tracking-widest uppercase opacity-40 hover:opacity-70"
          style={{ fontFamily: "Satoshi, sans-serif" }}
        >
          Return Home
        </Button>
      </form>
    </motion.div>
  );
}

// ─── Delete Confirm Dialog ────────────────────────────────
function DeleteConfirmRow({
  item,
  sessionToken,
  onDelete,
  isDeleting,
}: {
  item: MediaItem;
  sessionToken: string;
  onDelete: (id: bigint, sessionToken: string) => void;
  isDeleting: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const isVideo = item.mediaType === MediaType.video;

  return (
    <motion.div
      layout
      className="flex items-center justify-between px-4 py-3 rounded-sm luxury-card group"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="flex-shrink-0"
          style={{ color: "oklch(var(--gold-dim))" }}
        >
          {isVideo ? <Film size={14} /> : <ImageIcon size={14} />}
        </div>
        <span
          className="text-sm truncate"
          style={{
            fontFamily: "Satoshi, sans-serif",
            color: "oklch(var(--foreground))",
            fontWeight: 300,
          }}
        >
          {item.title}
        </span>
        <span
          className="text-[10px] px-1.5 py-0.5 rounded-sm flex-shrink-0"
          style={{
            background: "oklch(0.14 0.005 80)",
            color: "oklch(var(--gold-dim))",
            fontFamily: "Satoshi, sans-serif",
            letterSpacing: "0.08em",
          }}
        >
          {isVideo ? "VIDEO" : "PHOTO"}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {confirming ? (
          <motion.div
            key="confirm"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="flex items-center gap-2 flex-shrink-0"
          >
            <span
              className="text-[11px] opacity-60 mr-1"
              style={{ fontFamily: "Satoshi, sans-serif" }}
            >
              Confirm?
            </span>
            <Button
              size="sm"
              disabled={isDeleting}
              onClick={() => {
                onDelete(item.id, sessionToken);
                setConfirming(false);
              }}
              className="h-7 px-3 text-[11px]"
              style={{
                background: "oklch(0.55 0.18 25)",
                color: "white",
                fontFamily: "Satoshi, sans-serif",
              }}
            >
              {isDeleting ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                "Delete"
              )}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirming(false)}
              className="h-7 px-3 text-[11px]"
              style={{ fontFamily: "Satoshi, sans-serif" }}
            >
              Cancel
            </Button>
          </motion.div>
        ) : (
          <motion.button
            key="trash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirming(true)}
            className="flex-shrink-0 p-1.5 rounded-sm opacity-40 hover:opacity-100 transition-opacity duration-300 focus-visible:outline-none"
            aria-label={`Delete ${item.title}`}
            style={{ color: "oklch(0.65 0.18 25)" }}
          >
            <Trash2 size={15} />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Visitor Stats Section ────────────────────────────────
function VisitorStatsSection({ sessionToken }: { sessionToken: string }) {
  const queryClient = useQueryClient();
  const { data: stats, isLoading, isError } = useVisitorStats(sessionToken);

  return (
    <section>
      <div className="flex flex-col gap-3 mb-6">
        <div className="flex items-center justify-between">
          <h2
            className="font-display text-base tracking-widest flex items-center gap-2"
            style={{ color: "oklch(var(--gold))" }}
          >
            <Users size={14} style={{ color: "oklch(var(--gold))" }} />
            VISITOR STATS
          </h2>
          <button
            type="button"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["visitorStats"] })
            }
            className="flex items-center gap-1.5 px-2 py-1 rounded-sm opacity-60 hover:opacity-100 transition-opacity duration-300 focus-visible:outline-none"
            aria-label="Refresh visitor stats"
          >
            <RefreshCw size={12} style={{ color: "oklch(var(--gold-dim))" }} />
            <span
              className="text-[10px] tracking-widest uppercase"
              style={{
                color: "oklch(var(--gold-dim))",
                fontFamily: "Satoshi, sans-serif",
              }}
            >
              Refresh
            </span>
          </button>
        </div>
        <div className="gold-rule w-full" />
      </div>

      {isLoading ? (
        <div
          className="flex items-center gap-2 py-8 justify-center text-sm opacity-50"
          style={{ fontFamily: "Satoshi, sans-serif" }}
        >
          <Loader2 size={14} className="animate-spin" />
          Loading stats…
        </div>
      ) : isError ? (
        <div
          className="py-6 text-center text-[11px] opacity-50"
          style={{
            fontFamily: "Satoshi, sans-serif",
            color: "oklch(0.65 0.18 25)",
          }}
        >
          Unable to load visitor stats
        </div>
      ) : stats ? (
        <motion.div
          className="grid grid-cols-2 gap-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Today card */}
          <div
            className="luxury-card rounded-sm flex flex-col items-center justify-center py-8 gap-3"
            style={{
              background: "oklch(0.10 0.008 80)",
              border: "1px solid oklch(var(--gold-dim) / 0.2)",
            }}
          >
            <span
              className="text-[10px] tracking-[0.45em] uppercase"
              style={{
                color: "oklch(var(--gold-dim))",
                fontFamily: "Satoshi, sans-serif",
                opacity: 0.7,
              }}
            >
              Today
            </span>
            <span
              className="font-display text-4xl md:text-5xl"
              style={{ color: "oklch(var(--gold))" }}
            >
              {Number(stats.today)}
            </span>
            <span
              className="text-[9px] tracking-[0.3em] uppercase opacity-40"
              style={{
                fontFamily: "Satoshi, sans-serif",
                color: "oklch(var(--gold-dim))",
              }}
            >
              Visitors
            </span>
          </div>

          {/* This week card */}
          <div
            className="luxury-card rounded-sm flex flex-col items-center justify-center py-8 gap-3"
            style={{
              background: "oklch(0.10 0.008 80)",
              border: "1px solid oklch(var(--gold-dim) / 0.2)",
            }}
          >
            <span
              className="text-[10px] tracking-[0.45em] uppercase"
              style={{
                color: "oklch(var(--gold-dim))",
                fontFamily: "Satoshi, sans-serif",
                opacity: 0.7,
              }}
            >
              This Week
            </span>
            <span
              className="font-display text-4xl md:text-5xl"
              style={{ color: "oklch(var(--gold))" }}
            >
              {Number(stats.thisWeek)}
            </span>
            <span
              className="text-[9px] tracking-[0.3em] uppercase opacity-40"
              style={{
                fontFamily: "Satoshi, sans-serif",
                color: "oklch(var(--gold-dim))",
              }}
            >
              Visitors
            </span>
          </div>
        </motion.div>
      ) : null}
    </section>
  );
}

// ─── Upload Form ──────────────────────────────────────────
function UploadForm({
  sessionToken,
  onSuccess,
}: {
  sessionToken: string;
  onSuccess: () => void;
}) {
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [done, setDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { mutateAsync: upload, isPending } = useUploadMedia();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) return;

    setProgress(0);
    setDone(false);

    try {
      await upload({
        file,
        title: title.trim(),
        sessionToken,
        onProgress: (pct) => setProgress(Math.round(pct)),
      });
      setDone(true);
      setTitle("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      toast.success("Media uploaded successfully");
      setTimeout(() => {
        setDone(false);
        setProgress(0);
        onSuccess();
      }, 1200);
    } catch {
      toast.error("Upload failed. Please try again.");
      setProgress(0);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label
          htmlFor="media-title"
          className="text-[11px] tracking-[0.35em] uppercase"
          style={{
            color: "oklch(var(--gold-dim))",
            fontFamily: "Satoshi, sans-serif",
          }}
        >
          Title
        </Label>
        <Input
          id="media-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter a title…"
          required
          disabled={isPending}
          className="bg-transparent border-border focus:border-gold text-sm h-10"
          style={{
            fontFamily: "Satoshi, sans-serif",
            borderColor: "oklch(var(--border))",
          }}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label
          htmlFor="media-file"
          className="text-[11px] tracking-[0.35em] uppercase"
          style={{
            color: "oklch(var(--gold-dim))",
            fontFamily: "Satoshi, sans-serif",
          }}
        >
          File
        </Label>
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: file input trigger, keyboard accessible via the hidden input */}
        <div
          className="relative flex items-center justify-center w-full border rounded-sm cursor-pointer transition-colors duration-300 hover:border-gold-dim"
          style={{
            height: 100,
            borderColor: file
              ? "oklch(var(--gold-dim))"
              : "oklch(var(--border))",
            borderStyle: "dashed",
          }}
          onClick={() => fileRef.current?.click()}
        >
          <input
            ref={fileRef}
            id="media-file"
            type="file"
            accept="image/*,video/*"
            className="sr-only"
            required
            disabled={isPending}
            onChange={(e) => {
              const f = e.target.files?.[0] || null;
              setFile(f);
            }}
          />
          {file ? (
            <div className="flex flex-col items-center gap-1.5">
              {file.type.startsWith("video/") ? (
                <Film size={18} style={{ color: "oklch(var(--gold))" }} />
              ) : (
                <ImageIcon size={18} style={{ color: "oklch(var(--gold))" }} />
              )}
              <span
                className="text-xs text-center px-4 truncate max-w-48"
                style={{
                  color: "oklch(var(--gold-dim))",
                  fontFamily: "Satoshi, sans-serif",
                }}
              >
                {file.name}
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <Upload
                size={18}
                style={{ color: "oklch(var(--muted-foreground))" }}
              />
              <span
                className="text-[11px] tracking-wider"
                style={{
                  color: "oklch(var(--muted-foreground))",
                  fontFamily: "Satoshi, sans-serif",
                }}
              >
                Click to browse files
              </span>
            </div>
          )}
        </div>
        {file && (
          <p
            className="text-[10px] opacity-50"
            style={{ fontFamily: "Satoshi, sans-serif" }}
          >
            {(file.size / (1024 * 1024)).toFixed(2)} MB · {file.type}
          </p>
        )}
      </div>

      {/* Progress */}
      <AnimatePresence>
        {isPending && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-col gap-2"
          >
            <div
              className="flex justify-between text-[10px]"
              style={{
                color: "oklch(var(--gold-dim))",
                fontFamily: "Satoshi, sans-serif",
              }}
            >
              <span>Uploading…</span>
              <span>{progress}%</span>
            </div>
            <Progress
              value={progress}
              className="h-0.5"
              style={{ background: "oklch(var(--border))" }}
            />
          </motion.div>
        )}
        {done && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-[11px]"
            style={{
              color: "oklch(0.7 0.12 145)",
              fontFamily: "Satoshi, sans-serif",
            }}
          >
            <CheckCircle size={14} />
            Upload complete
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        type="submit"
        disabled={isPending || !file || !title.trim()}
        className="h-10 text-xs tracking-[0.3em] uppercase mt-1"
        style={{
          background:
            isPending || !file || !title.trim()
              ? "oklch(0.22 0.01 80)"
              : "oklch(var(--gold))",
          color:
            isPending || !file || !title.trim()
              ? "oklch(0.45 0 0)"
              : "oklch(0.08 0 0)",
          fontFamily: "Satoshi, sans-serif",
          transition: "all 0.3s ease",
        }}
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-3 w-3 animate-spin" />
            Uploading
          </>
        ) : (
          <>
            <Upload className="mr-2 h-3 w-3" />
            Upload
          </>
        )}
      </Button>
    </form>
  );
}

// ─── Admin Panel ──────────────────────────────────────────
function AdminPanel({ sessionToken }: { sessionToken: string }) {
  const { data: media, isLoading: mediaLoading } = useListMedia();
  const { mutate: deleteMedia, isPending: isDeleting } = useDeleteMedia();

  const handleDelete = (id: bigint, token: string) => {
    deleteMedia(
      { id, sessionToken: token },
      {
        onSuccess: () => toast.success("Media deleted"),
        onError: () => toast.error("Failed to delete"),
      },
    );
  };

  return (
    <motion.div
      className="flex flex-col gap-10"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
    >
      {/* Visitor stats section */}
      <VisitorStatsSection sessionToken={sessionToken} />

      {/* Upload section */}
      <section>
        <div className="flex flex-col gap-3 mb-6">
          <h2
            className="font-display text-base tracking-widest"
            style={{ color: "oklch(var(--gold))" }}
          >
            UPLOAD MEDIA
          </h2>
          <div className="gold-rule w-full" />
        </div>
        <UploadForm sessionToken={sessionToken} onSuccess={() => {}} />
      </section>

      {/* Media list */}
      <section>
        <div className="flex flex-col gap-3 mb-6">
          <div className="flex items-center justify-between">
            <h2
              className="font-display text-base tracking-widest"
              style={{ color: "oklch(var(--gold))" }}
            >
              MEDIA LIBRARY
            </h2>
            {media && media.length > 0 && (
              <span
                className="text-[10px] tracking-widest"
                style={{
                  color: "oklch(var(--gold-dim))",
                  fontFamily: "Satoshi, sans-serif",
                }}
              >
                {media.length} item{media.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>
          <div className="gold-rule w-full" />
        </div>

        {mediaLoading ? (
          <div
            className="flex items-center gap-2 py-8 justify-center text-sm opacity-50"
            style={{ fontFamily: "Satoshi, sans-serif" }}
          >
            <Loader2 size={14} className="animate-spin" />
            Loading…
          </div>
        ) : !media || media.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12">
            <p className="hirs-subtitle text-[10px] tracking-[0.45em]">
              NO MEDIA UPLOADED
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <AnimatePresence mode="popLayout">
              {media.map((item) => (
                <DeleteConfirmRow
                  key={item.id.toString()}
                  item={item}
                  sessionToken={sessionToken}
                  onDelete={handleDelete}
                  isDeleting={isDeleting}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </motion.div>
  );
}

// ─── Admin Page ───────────────────────────────────────────
export default function AdminPage() {
  const navigate = useNavigate();
  const { actor, isFetching: actorFetching } = useActor();
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(true);

  // On mount, check for a stored session token
  useEffect(() => {
    if (actorFetching || !actor) return;

    const stored = localStorage.getItem(SESSION_KEY);
    if (!stored) {
      setIsVerifying(false);
      return;
    }

    actor
      .isValidSession(stored)
      .then((valid) => {
        if (valid) {
          setSessionToken(stored);
        } else {
          localStorage.removeItem(SESSION_KEY);
        }
      })
      .catch(() => {
        localStorage.removeItem(SESSION_KEY);
      })
      .finally(() => {
        setIsVerifying(false);
      });
  }, [actor, actorFetching]);

  const handleLogin = (token: string) => {
    localStorage.setItem(SESSION_KEY, token);
    setSessionToken(token);
  };

  const handleLogout = async () => {
    if (!actor || !sessionToken) return;
    try {
      await actor.adminLogout(sessionToken);
    } catch {
      // ignore logout errors
    }
    localStorage.removeItem(SESSION_KEY);
    setSessionToken(null);
    toast.success("Logged out successfully");
  };

  const loading = actorFetching || isVerifying;

  return (
    <div className="min-h-screen bg-obsidian flex flex-col">
      {/* Top gradient */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-40 pointer-events-none z-0"
        style={{
          background:
            "linear-gradient(to bottom, oklch(0.12 0.015 85 / 0.25), transparent)",
        }}
      />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 py-8">
        <button
          type="button"
          onClick={() => navigate({ to: "/gallery" })}
          className="flex items-center gap-2 group focus-visible:outline-none"
          aria-label="Back to gallery"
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
            Gallery
          </span>
        </button>

        <div className="flex flex-col items-center gap-2">
          <h1 className="hirs-brand-title text-xl md:text-2xl gold-glow-text">
            REAL.HIRS
          </h1>
          <div className="gold-rule w-20" />
          <p className="hirs-subtitle text-[9px] tracking-[0.5em]">
            ADMINISTRATION
          </p>
        </div>

        {/* Logout button (visible when logged in) */}
        <div className="w-16 flex justify-end">
          <AnimatePresence>
            {sessionToken && (
              <motion.button
                type="button"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.3 }}
                onClick={handleLogout}
                className="flex items-center gap-1.5 group focus-visible:outline-none"
                aria-label="Log out"
              >
                <LogOut
                  size={14}
                  className="transition-colors duration-300"
                  style={{ color: "oklch(var(--gold-dim))" }}
                />
                <span
                  className="text-[10px] tracking-[0.3em] uppercase hidden sm:inline transition-colors duration-300 group-hover:opacity-100"
                  style={{
                    color: "oklch(var(--gold-dim))",
                    fontFamily: "Satoshi, sans-serif",
                    fontWeight: 300,
                    opacity: 0.7,
                  }}
                >
                  Exit
                </span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-6 md:px-12 pb-16 z-10 max-w-2xl mx-auto w-full">
        {loading ? (
          <div
            className="flex items-center justify-center py-24 gap-3 text-sm opacity-50"
            style={{ fontFamily: "Satoshi, sans-serif" }}
          >
            <Loader2
              size={16}
              className="animate-spin"
              style={{ color: "oklch(var(--gold-dim))" }}
            />
            <span style={{ color: "oklch(var(--gold-dim))" }}>
              Verifying access…
            </span>
          </div>
        ) : sessionToken ? (
          <AdminPanel sessionToken={sessionToken} />
        ) : (
          <LoginForm onLogin={handleLogin} />
        )}
      </main>

      {/* Footer */}
      <footer className="z-10 flex flex-col items-center py-8 gap-3 px-4">
        <div className="gold-rule w-32" />
        <p
          className="text-[10px] tracking-widest uppercase opacity-30"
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
