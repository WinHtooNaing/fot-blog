import { and, eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { PostForm } from "@/components/posts/post-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditPostPage({ params }: PageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  const { id } = await params;

  const rows = await db
    .select({
      id: posts.id,
      title: posts.title,
      excerpt: posts.excerpt,
      content: posts.content,
      coverImage: posts.coverImage,
      published: posts.published,
    })
    .from(posts)
    .where(and(eq(posts.id, id), eq(posts.authorId, session.user.id)))
    .limit(1);

  const post = rows[0];

  if (!post) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl">Edit post</CardTitle>
        </CardHeader>
        <CardContent>
          <PostForm mode="edit" initialPost={post} />
        </CardContent>
      </Card>
    </div>
  );
}
