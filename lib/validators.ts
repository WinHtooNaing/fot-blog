import { z } from "zod";

const coverImageSchema = z
  .string()
  .refine((value) => {
    if (value === "") {
      return true;
    }

    if (value.startsWith("/")) {
      return true;
    }

    return z.string().url().safeParse(value).success;
  }, "Cover image must be a valid URL or a local path");

export const postSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  excerpt: z.string().max(280, "Excerpt cannot exceed 280 characters").optional(),
  content: z.string().min(20, "Content must be at least 20 characters"),
  coverImage: coverImageSchema.optional(),
  published: z.boolean().default(true),
});

export const commentSchema = z.object({
  body: z
    .string()
    .min(2, "Comment is too short")
    .max(1000, "Comment is too long"),
});
