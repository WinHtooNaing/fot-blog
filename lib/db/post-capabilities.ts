import { cache } from "react";
import { sql } from "drizzle-orm";

import { db } from "@/lib/db";

export type PostSchemaCapabilities = {
  hasCommentsTable: boolean;
  hasCoverImageColumn: boolean;
  hasPostLikesTable: boolean;
  hasPostSharesTable: boolean;
  hasPublishedColumn: boolean;
};

export const getPostSchemaCapabilities = cache(async (): Promise<PostSchemaCapabilities> => {
  const result = await db.execute(sql`
    select table_name, column_name
    from information_schema.columns
    where table_schema = 'public'
      and (
        (table_name = 'posts' and column_name in ('coverImage', 'published'))
        or table_name in ('comments', 'post_likes', 'post_shares')
      )
  `);

  const rows = ("rows" in result ? result.rows : []) as Array<{
    table_name: string;
    column_name: string;
  }>;

  return {
    hasCommentsTable: rows.some((row) => row.table_name === "comments"),
    hasCoverImageColumn: rows.some((row) => row.table_name === "posts" && row.column_name === "coverImage"),
    hasPostLikesTable: rows.some((row) => row.table_name === "post_likes"),
    hasPostSharesTable: rows.some((row) => row.table_name === "post_shares"),
    hasPublishedColumn: rows.some((row) => row.table_name === "posts" && row.column_name === "published"),
  };
});
