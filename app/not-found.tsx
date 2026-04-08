import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-4 rounded-xl border border-[var(--border)] bg-white p-8">
      <h2 className="font-display text-3xl font-bold">Post not found</h2>
      <p className="text-slate-600">The page you are looking for does not exist or is not published.</p>
      <Link href="/">
        <Button>Back to feed</Button>
      </Link>
    </div>
  );
}
