import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { PostForm } from "@/components/posts/post-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function NewPostPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl">Create a post</CardTitle>
        </CardHeader>
        <CardContent>
          <PostForm mode="create" />
        </CardContent>
      </Card>
    </div>
  );
}
