"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

type ShareButtonProps = {
  postId: string;
  url: string;
  title: string;
};

export function ShareButton({ postId, url, title }: ShareButtonProps) {
  const [status, setStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onShare = () => {
    setStatus(null);

    startTransition(async () => {
      await fetch(`/api/posts/${postId}/share`, { method: "POST" });

      if (navigator.share) {
        try {
          await navigator.share({ title, url });
          setStatus("Shared");
          return;
        } catch {
          // User may cancel.
        }
      }

      await navigator.clipboard.writeText(url);
      setStatus("Link copied");
    });
  };

  return (
    <div className="space-y-1">
      <Button type="button" size="sm" variant="outline" onClick={onShare} disabled={isPending}>
        Share
      </Button>
      {status ? <p className="text-xs text-slate-500">{status}</p> : null}
    </div>
  );
}
