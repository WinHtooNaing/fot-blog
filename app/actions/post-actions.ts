"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import slugify from "slugify";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { postSchema } from "@/lib/validators";

type ActionResult = {
  ok: boolean;
  error?: string;
  slug?: string;
};

async function generateUniqueSlug(title: string, postId?: string) {
  const baseSlug = slugify(title, { lower: true, strict: true, trim: true }) || "post";
  let candidate = baseSlug;
  let count = 1;

  while (true) {
    const rows = await db
      .select({ id: posts.id })
      .from(posts)
      .where(postId ? and(eq(posts.slug, candidate), ne(posts.id, postId)) : eq(posts.slug, candidate))
      .limit(1);

    if (!rows[0]) {
      return candidate;
    }

    count += 1;
    candidate = `${baseSlug}-${count}`;
  }
}

export async function createPostAction(formData: FormData): Promise<ActionResult> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return { ok: false, error: "Please sign in first." };
  }

  const parsed = postSchema.safeParse({
    title: formData.get("title"),
    excerpt: formData.get("excerpt") || undefined,
    content: formData.get("content"),
    coverImage: formData.get("coverImage") || undefined,
    published: formData.get("published") === "on",
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid form data." };
  }

  const slug = await generateUniqueSlug(parsed.data.title);

  await db.insert(posts).values({
    authorId: userId,
    title: parsed.data.title,
    slug,
    excerpt: parsed.data.excerpt,
    content: parsed.data.content,
    coverImage: parsed.data.coverImage || null,
    published: parsed.data.published,
  });

  revalidatePath("/");
  revalidatePath("/dashboard");

  return { ok: true, slug };
}

export async function updatePostAction(postId: string, formData: FormData): Promise<ActionResult> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return { ok: false, error: "Please sign in first." };
  }

  const postRows = await db
    .select({ id: posts.id, authorId: posts.authorId, slug: posts.slug })
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);

  const existing = postRows[0];

  if (!existing) {
    return { ok: false, error: "Post not found." };
  }

  if (existing.authorId !== userId) {
    return { ok: false, error: "You cannot edit this post." };
  }

  const parsed = postSchema.safeParse({
    title: formData.get("title"),
    excerpt: formData.get("excerpt") || undefined,
    content: formData.get("content"),
    coverImage: formData.get("coverImage") || undefined,
    published: formData.get("published") === "on",
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid form data." };
  }

  const slug = await generateUniqueSlug(parsed.data.title, postId);

  await db
    .update(posts)
    .set({
      title: parsed.data.title,
      slug,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      coverImage: parsed.data.coverImage || null,
      published: parsed.data.published,
      updatedAt: new Date(),
    })
    .where(eq(posts.id, postId));

  revalidatePath("/");
  revalidatePath(`/posts/${existing.slug}`);
  revalidatePath(`/posts/${slug}`);
  revalidatePath("/dashboard");

  return { ok: true, slug };
}

export async function deletePostAction(postId: string) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/sign-in");
  }

  await db.delete(posts).where(and(eq(posts.id, postId), eq(posts.authorId, userId!)));

  revalidatePath("/");
  revalidatePath("/dashboard");
}
