import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getPublishedPosts } from "@/lib/queries/posts";

export default async function HomePage() {
  const posts = await getPublishedPosts();

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-4xl font-bold">Community Blog Feed</h1>
        <p className="max-w-2xl text-slate-600">
          Football is more than just a game; it&apos;s a global phenomenon that
          unites people from all walks of life.
        </p>
      </div>

      <div className="grid gap-5">
        {posts.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-sm text-slate-500">
              No posts yet. Create your first post from dashboard.
            </CardContent>
          </Card>
        ) : null}

        {posts.map((post) => (
          <Card key={post.id} className="overflow-hidden">
            {post.coverImage ? (
              <div className="relative h-52 w-full bg-slate-100">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  className="object-cover"
                />
              </div>
            ) : null}
            <CardHeader className="space-y-2">
              <CardTitle className="text-2xl leading-tight">
                <Link
                  href={`/posts/${post.slug}`}
                  className="hover:text-[var(--accent)]"
                >
                  {post.title}
                </Link>
              </CardTitle>
              <CardDescription>
                by {post.authorName ?? "Unknown"} on{" "}
                {format(post.createdAt, "PPP")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-700">
                {post.excerpt || "No excerpt provided."}
              </p>
            </CardContent>
            <CardFooter className="gap-2">
              <Badge>{post.likeCount} likes</Badge>
              <Badge>{post.commentCount} comments</Badge>
              <Badge>{post.shareCount} shares</Badge>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}
