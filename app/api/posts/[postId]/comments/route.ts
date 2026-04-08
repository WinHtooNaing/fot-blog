import { and, desc, eq, sql } from "drizzle-orm";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getPostSchemaCapabilities } from "@/lib/db/post-capabilities";
import { comments, posts, users } from "@/lib/db/schema";
import { commentSchema } from "@/lib/validators";

export async function GET(_request: Request, context: { params: Promise<{ postId: string }> }) {
  const capabilities = await getPostSchemaCapabilities();
  if (!capabilities.hasCommentsTable) {
    return Response.json([]);
  }

  const { postId } = await context.params;

  const rows = await db
    .select({
      id: comments.id,
      body: comments.body,
      createdAt: comments.createdAt,
      authorName: users.name,
      authorImage: users.image,
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .where(eq(comments.postId, postId))
    .orderBy(desc(comments.createdAt));

  return Response.json(rows);
}

export async function POST(request: Request, context: { params: Promise<{ postId: string }> }) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const capabilities = await getPostSchemaCapabilities();
  if (!capabilities.hasCommentsTable) {
    return Response.json({ error: "Comments are not available until database migrations are applied." }, { status: 503 });
  }

  const { postId } = await context.params;
  const payload = await request.json();

  const parsed = commentSchema.safeParse(payload);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid comment" }, { status: 400 });
  }

  const whereCondition = capabilities.hasPublishedColumn
    ? and(eq(posts.id, postId), eq(posts.published, true))
    : and(eq(posts.id, postId), sql`true`);

  const postRow = await db
    .select({ id: posts.id })
    .from(posts)
    .where(whereCondition)
    .limit(1);

  if (!postRow[0]) {
    return Response.json({ error: "Post not found" }, { status: 404 });
  }

  await db.insert(comments).values({
    postId,
    userId,
    body: parsed.data.body,
  });

  return Response.json({ success: true });
}
