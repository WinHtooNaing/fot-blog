import Link from "next/link";

import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";

export async function SiteHeader() {
  const session = await auth();

  return (
    <header className="border-b border-[var(--border)] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold tracking-tight text-[var(--foreground)] hover:text-[var(--accent)]">
          FotMob Blog
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            href="/"
            className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-[var(--foreground)]"
          >
            Feed
          </Link>
          {session?.user?.id ? (
            <>
              <Link
                href="/dashboard"
                className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-[var(--foreground)]"
              >
                Dashboard
              </Link>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <Button variant="ghost" type="submit">
                  Sign out
                </Button>
              </form>
            </>
          ) : (
            <Link href="/sign-in">
              <Button size="sm">Sign in</Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
