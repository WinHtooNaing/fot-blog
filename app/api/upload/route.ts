import { auth } from "@/auth";
import { getUploadThingToken } from "@/lib/uploadthing-server";
import { UTApi } from "uploadthing/server";

export const runtime = "nodejs";

const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "File is required" }, { status: 400 });
  }

  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return Response.json({ error: "Invalid image type" }, { status: 400 });
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return Response.json({ error: "Image must be smaller than 5MB" }, { status: 400 });
  }

  try {
    const utapi = new UTApi({
      token: getUploadThingToken(),
    });
    const result = await utapi.uploadFiles(file, {
      acl: "public-read",
      contentDisposition: "inline",
    });

    if (result.error || !result.data?.ufsUrl) {
      console.error("UploadThing upload failed", result.error);

      return Response.json({ error: result.error?.message ?? "Image upload failed" }, { status: 500 });
    }

    return Response.json({ url: result.data.ufsUrl });
  } catch (error) {
    console.error("Upload API failed", error);

    return Response.json(
      {
        error: error instanceof Error ? error.message : "Image upload failed",
      },
      { status: 500 },
    );
  }
}
