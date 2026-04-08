import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getPostSchemaCapabilities } from "@/lib/db/post-capabilities";
import { postShares } from "@/lib/db/schema";

export async function POST(_request: Request, context: { params: Promise<{ postId: string }> }) {
  const capabilities = await getPostSchemaCapabilities();
  if (!capabilities.hasPostSharesTable) {
    return Response.json({ success: true, tracked: false });
  }

  const session = await auth();
  const userId = session?.user?.id;

  const { postId } = await context.params;

  await db.insert(postShares).values({
    postId,
    userId: userId ?? null,
  });

  return Response.json({ success: true, tracked: true });
}
