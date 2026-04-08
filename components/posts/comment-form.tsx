"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type CommentFormProps = {
  postId: string;
};

export function CommentForm({ postId }: CommentFormProps) {
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = () => {
    setError(null);
    startTransition(async () => {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ body }),
      });

      if (response.status === 401) {
        setError("Sign in to comment.");
        return;
      }

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        setError(payload.error ?? "Could not post comment.");
        return;
      }

      setBody("");
      window.location.reload();
    });
  };

  return (
    <div className="space-y-3">
      <Textarea placeholder="Write a comment" value={body} onChange={(event) => setBody(event.target.value)} />
      <div className="flex items-center gap-2">
        <Button type="button" size="sm" onClick={onSubmit} disabled={isPending || body.trim().length < 2}>
          Comment
        </Button>
        {error ? <p className="text-xs text-rose-600">{error}</p> : null}
      </div>
    </div>
  );
}
