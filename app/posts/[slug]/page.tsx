import Image from "next/image";
import { notFound } from "next/navigation";
import { format } from "date-fns";

import { auth } from "@/auth";
import { CommentForm } from "@/components/posts/comment-form";
import { LikeButton } from "@/components/posts/like-button";
import { ShareButton } from "@/components/posts/share-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPostBySlug, getPostComments, getPostLikeStatus } from "@/lib/queries/posts";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function PostDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  const [session, post] = await Promise.all([auth(), getPostBySlug(slug)]);

  if (!post) {
    notFound();
  }

  const [comments, likeStatus] = await Promise.all([
    getPostComments(post.id),
    getPostLikeStatus(post.id, session?.user?.id),
  ]);

  const url = `${process.env.AUTH_URL ?? "http://localhost:3000"}/posts/${post.slug}`;

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-4xl font-bold">{post.title}</h1>
        <p className="text-sm text-slate-500">
          by {post.authorName ?? "Unknown"} on {format(post.createdAt, "PPP")}
        </p>
      </header>

      {post.coverImage ? (
        <div className="relative h-80 overflow-hidden rounded-xl border border-[var(--border)]">
          <Image src={post.coverImage} alt={post.title} fill className="object-cover" priority />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <LikeButton postId={post.id} initialLiked={likeStatus.liked} initialLikeCount={likeStatus.likeCount} />
        <ShareButton postId={post.id} title={post.title} url={url} />
        <Badge>{post.commentCount} comments</Badge>
      </div>

      <Card>
        <CardContent className="prose prose-slate max-w-none py-6 text-[15px] leading-7 whitespace-pre-line">
          {post.content}
        </CardContent>
      </Card>

      <section className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Comments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <CommentForm postId={post.id} />

            <div className="space-y-3">
              {comments.length === 0 ? (
                <p className="text-sm text-slate-500">No comments yet.</p>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="rounded-lg border border-[var(--border)] bg-slate-50 p-3">
                    <p className="text-sm font-semibold text-slate-700">{comment.authorName ?? "Anonymous"}</p>
                    <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{comment.body}</p>
                    <p className="mt-2 text-xs text-slate-500">{format(comment.createdAt, "PPp")}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </section>
    </article>
  );
}
