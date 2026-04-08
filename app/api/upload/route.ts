import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { randomUUID } from "node:crypto";

import { auth } from "@/auth";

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

  const ext = file.name.split(".").pop() || "png";
  const fileName = `${randomUUID()}.${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  const filePath = path.join(uploadDir, fileName);

  await mkdir(uploadDir, { recursive: true });

  const bytes = await file.arrayBuffer();
  await writeFile(filePath, Buffer.from(bytes));

  return Response.json({ url: `/uploads/${fileName}` });
}
