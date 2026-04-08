import Link from "next/link";
import { redirect } from "next/navigation";
import { format } from "date-fns";

import { auth } from "@/auth";
import { deletePostAction } from "@/app/actions/post-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { getMyPosts } from "@/lib/queries/posts";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  const posts = await getMyPosts(session.user.id);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Your Dashboard</h1>
          <p className="text-sm text-slate-600">Create, edit, and manage your blog posts.</p>
        </div>
        <Link href="/dashboard/new">
          <Button>New Post</Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {posts.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-sm text-slate-500">You have no posts yet.</CardContent>
          </Card>
        ) : null}

        {posts.map((post) => {
          const deleteAction = deletePostAction.bind(null, post.id);

          return (
            <Card key={post.id}>
              <CardHeader>
                <CardTitle>{post.title}</CardTitle>
                <CardDescription>Updated {format(post.updatedAt, "PPp")}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Badge>{post.published ? "Published" : "Draft"}</Badge>
                <Badge>{post.likeCount} likes</Badge>
                <Badge>{post.commentCount} comments</Badge>
              </CardContent>
              <CardFooter className="gap-2">
                <Link href={`/posts/${post.slug}`}>
                  <Button variant="outline" size="sm">
                    View
                  </Button>
                </Link>
                <Link href={`/dashboard/posts/${post.id}/edit`}>
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </Link>
                <form action={deleteAction}>
                  <Button size="sm" variant="destructive" type="submit">
                    Delete
                  </Button>
                </form>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
