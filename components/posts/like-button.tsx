"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useLikeStore } from "@/stores/like-store";
import { Button } from "@/components/ui/button";

type LikeButtonProps = {
  postId: string;
  initialLiked: boolean;
  initialLikeCount: number;
};

export function LikeButton({ postId, initialLiked, initialLikeCount }: LikeButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const initialize = useLikeStore((state) => state.initialize);
  const toggleLocal = useLikeStore((state) => state.toggleLocal);
  const setFromServer = useLikeStore((state) => state.setFromServer);
  const item = useLikeStore((state) => state.items[postId]);

  useEffect(() => {
    initialize(postId, initialLiked, initialLikeCount);
  }, [initialize, postId, initialLikeCount, initialLiked]);

  const current = useMemo(
    () => item ?? { liked: initialLiked, likeCount: initialLikeCount },
    [item, initialLiked, initialLikeCount]
  );

  const onLike = () => {
    setError(null);
    const previous = current;
    toggleLocal(postId);

    startTransition(async () => {
      const response = await fetch(`/api/posts/${postId}/like`, { method: "POST" });

      if (response.status === 401) {
        setFromServer(postId, previous.liked, previous.likeCount);
        router.push(`/sign-in?next=${encodeURIComponent(pathname)}`);
        return;
      }

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        setFromServer(postId, previous.liked, previous.likeCount);
        setError(payload.error ?? "Could not update like.");
        return;
      }

      const payload = (await response.json()) as { liked: boolean; likeCount: number };
      setFromServer(postId, payload.liked, payload.likeCount);
    });
  };

  return (
    <div className="space-y-1">
      <Button type="button" size="sm" variant={current.liked ? "default" : "outline"} onClick={onLike} disabled={isPending}>
        {current.liked ? "Liked" : "Like"} ({current.likeCount})
      </Button>
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
