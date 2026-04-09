"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { createPostAction, updatePostAction } from "@/app/actions/post-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type InitialPost = {
  id: string;
  title: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  published: boolean;
};

type PostFormProps = {
  mode: "create" | "edit";
  initialPost?: InitialPost;
};

export function PostForm({ mode, initialPost }: PostFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt ?? "");
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [coverImage, setCoverImage] = useState(initialPost?.coverImage ?? "");
  const [published, setPublished] = useState(initialPost?.published ?? true);

  const onImageSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setError(null);
    setIsUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json()) as { url?: string; error?: string };
      const uploadedUrl = payload.url;

      if (!uploadedUrl) {
        setError(payload.error ?? "Image upload failed");
        return;
      }

      setCoverImage(uploadedUrl);
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : "Image upload failed";
      setError(message);
      console.error("Image upload failed", uploadError);
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const onSubmit = () => {
    setError(null);

    startTransition(async () => {
      const formData = new FormData();
      formData.set("title", title);
      formData.set("excerpt", excerpt);
      formData.set("content", content);
      formData.set("coverImage", coverImage || "");
      if (published) {
        formData.set("published", "on");
      }

      const result =
        mode === "create"
          ? await createPostAction(formData)
          : await updatePostAction(initialPost!.id, formData);

      if (!result.ok) {
        setError(result.error ?? "Something went wrong");
        return;
      }

      router.push(mode === "create" ? "/dashboard" : `/posts/${result.slug}`);
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium text-slate-700">
          Title
        </label>
        <Input id="title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Build a modern blog" />
      </div>

      <div className="space-y-2">
        <label htmlFor="excerpt" className="text-sm font-medium text-slate-700">
          Excerpt
        </label>
        <Textarea
          id="excerpt"
          value={excerpt}
          onChange={(event) => setExcerpt(event.target.value)}
          placeholder="Short summary"
          className="min-h-20"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="content" className="text-sm font-medium text-slate-700">
          Content
        </label>
        <Textarea
          id="content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write your post"
          className="min-h-56"
        />
      </div>

      <div className="space-y-3">
        <div className="space-y-2">
          <label htmlFor="coverImage" className="text-sm font-medium text-slate-700">
            Cover image
          </label>
          <Input id="coverImage" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={onImageSelected} disabled={isUploading || isPending} />
          <p className="text-xs text-slate-500">PNG/JPG/WEBP/GIF, max 5MB</p>
        </div>

        {coverImage ? (
          <p className="text-xs text-slate-500">
            Current image: <Link href={coverImage} target="_blank" className="text-[var(--accent)] underline underline-offset-4">{coverImage}</Link>
          </p>
        ) : null}
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} className="h-4 w-4" />
        Publish now
      </label>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <Button type="button" onClick={onSubmit} disabled={isPending || isUploading}>
        {isPending ? "Saving..." : mode === "create" ? "Create Post" : "Save Changes"}
      </Button>
    </div>
  );
}
