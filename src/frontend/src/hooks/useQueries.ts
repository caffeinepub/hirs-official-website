import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ExternalBlob,
  type MediaInput,
  type MediaItem,
  MediaType,
  type VisitorStats,
} from "../backend";
import { useActor } from "./useActor";

// ─── List all media ───────────────────────────────────────
export function useListMedia() {
  const { actor, isFetching } = useActor();
  return useQuery<MediaItem[]>({
    queryKey: ["media"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMedia();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Check admin status ───────────────────────────────────
export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Upload media ─────────────────────────────────────────
export function useUploadMedia() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      file,
      title,
      sessionToken,
      onProgress,
    }: {
      file: File;
      title: string;
      sessionToken: string;
      onProgress?: (pct: number) => void;
    }) => {
      if (!actor) throw new Error("Not connected");

      const bytes = new Uint8Array(await file.arrayBuffer());
      let blob = ExternalBlob.fromBytes(bytes);

      if (onProgress) {
        blob = blob.withUploadProgress(onProgress);
      }

      const mediaType = file.type.startsWith("video/")
        ? MediaType.video
        : MediaType.photo;

      const input: MediaInput = { title, blob, mediaType };
      return actor.uploadMedia(input, sessionToken);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["media"] });
    },
  });
}

// ─── Record a visit (fire-and-forget) ─────────────────────
export function useRecordVisit() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async () => {
      if (!actor) return;
      await actor.recordVisit();
    },
  });
}

// ─── Get visitor stats (admin only) ───────────────────────
export function useVisitorStats(sessionToken: string) {
  const { actor, isFetching } = useActor();
  return useQuery<VisitorStats>({
    queryKey: ["visitorStats"],
    queryFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.getVisitorStats(sessionToken);
    },
    enabled: !!actor && !isFetching && !!sessionToken,
  });
}

// ─── Delete media ─────────────────────────────────────────
export function useDeleteMedia() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      sessionToken,
    }: {
      id: bigint;
      sessionToken: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteMedia(id, sessionToken);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["media"] });
    },
  });
}
