import { and, eq, sql } from "drizzle-orm";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getPostSchemaCapabilities } from "@/lib/db/post-capabilities";
import { postLikes } from "@/lib/db/schema";

export async function POST(_request: Request, context: { params: Promise<{ postId: string }> }) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const capabilities = await getPostSchemaCapabilities();
  if (!capabilities.hasPostLikesTable) {
    return Response.json({ error: "Likes are not available until database migrations are applied." }, { status: 503 });
  }

  const { postId } = await context.params;

  const existing = await db
    .select({ id: postLikes.id })
    .from(postLikes)
    .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)))
    .limit(1);

  let liked: boolean;

  if (existing[0]) {
    await db.delete(postLikes).where(eq(postLikes.id, existing[0].id));
    liked = false;
  } else {
    await db.insert(postLikes).values({ postId, userId });
    liked = true;
  }

  const countRows = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(postLikes)
    .where(eq(postLikes.postId, postId));

  return Response.json({ liked, likeCount: countRows[0]?.value ?? 0 });
}
