import { and, desc, eq, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { getPostSchemaCapabilities } from "@/lib/db/post-capabilities";
import { comments, postLikes, postShares, posts, users } from "@/lib/db/schema";

export async function getPublishedPosts() {
  const capabilities = await getPostSchemaCapabilities();
  const query = db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      excerpt: posts.excerpt,
      coverImage: capabilities.hasCoverImageColumn ? posts.coverImage : sql<string | null>`null`,
      createdAt: posts.createdAt,
      authorName: users.name,
      likeCount: capabilities.hasPostLikesTable
        ? sql<number>`(select count(*)::int from ${postLikes} where ${postLikes.postId} = ${posts.id})`
        : sql<number>`0`,
      commentCount: capabilities.hasCommentsTable
        ? sql<number>`(select count(*)::int from ${comments} where ${comments.postId} = ${posts.id})`
        : sql<number>`0`,
      shareCount: capabilities.hasPostSharesTable
        ? sql<number>`(select count(*)::int from ${postShares} where ${postShares.postId} = ${posts.id})`
        : sql<number>`0`,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id));

  return capabilities.hasPublishedColumn
    ? query.where(eq(posts.published, true)).orderBy(desc(posts.createdAt))
    : query.orderBy(desc(posts.createdAt));
}

export async function getPostBySlug(slug: string) {
  const capabilities = await getPostSchemaCapabilities();
  const rows = await db
    .select({
      id: posts.id,
      authorId: posts.authorId,
      title: posts.title,
      slug: posts.slug,
      excerpt: posts.excerpt,
      content: posts.content,
      coverImage: capabilities.hasCoverImageColumn ? posts.coverImage : sql<string | null>`null`,
      createdAt: posts.createdAt,
      authorName: users.name,
      likeCount: capabilities.hasPostLikesTable
        ? sql<number>`(select count(*)::int from ${postLikes} where ${postLikes.postId} = ${posts.id})`
        : sql<number>`0`,
      commentCount: capabilities.hasCommentsTable
        ? sql<number>`(select count(*)::int from ${comments} where ${comments.postId} = ${posts.id})`
        : sql<number>`0`,
      shareCount: capabilities.hasPostSharesTable
        ? sql<number>`(select count(*)::int from ${postShares} where ${postShares.postId} = ${posts.id})`
        : sql<number>`0`,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(and(eq(posts.slug, slug), capabilities.hasPublishedColumn ? eq(posts.published, true) : sql`true`))
    .limit(1);

  return rows[0] ?? null;
}

export async function getPostComments(postId: string) {
  const capabilities = await getPostSchemaCapabilities();

  if (!capabilities.hasCommentsTable) {
    return [];
  }

  return db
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
}

export async function getPostLikeStatus(postId: string, userId?: string) {
  const capabilities = await getPostSchemaCapabilities();

  if (!capabilities.hasPostLikesTable) {
    return { liked: false, likeCount: 0 };
  }

  const likeCountRows = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(postLikes)
    .where(eq(postLikes.postId, postId));

  const likeCount = likeCountRows[0]?.value ?? 0;

  if (!userId) {
    return { liked: false, likeCount };
  }

  const likeRows = await db
    .select({ id: postLikes.id })
    .from(postLikes)
    .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)))
    .limit(1);

  return {
    liked: Boolean(likeRows[0]),
    likeCount,
  };
}

export async function getMyPosts(userId: string) {
  const capabilities = await getPostSchemaCapabilities();

  return db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      published: capabilities.hasPublishedColumn ? posts.published : sql<boolean>`true`,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      likeCount: capabilities.hasPostLikesTable
        ? sql<number>`(select count(*)::int from ${postLikes} where ${postLikes.postId} = ${posts.id})`
        : sql<number>`0`,
      commentCount: capabilities.hasCommentsTable
        ? sql<number>`(select count(*)::int from ${comments} where ${comments.postId} = ${posts.id})`
        : sql<number>`0`,
    })
    .from(posts)
    .where(eq(posts.authorId, userId))
    .orderBy(desc(posts.updatedAt));
}
