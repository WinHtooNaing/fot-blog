import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { SignInButtons } from "@/components/auth/sign-in-buttons";

export default async function SignInPage() {
  const session = await auth();

  if (session?.user?.id) {
    redirect("/");
  }

  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[linear-gradient(145deg,#fffef8_0%,#f4fbff_45%,#eef7f2_100%)] p-4 shadow-[0_30px_80px_-45px_rgba(15,118,110,0.5)] sm:p-8">
      <div className="pointer-events-none absolute -right-24 -top-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,#14b8a6_0%,rgba(20,184,166,0)_68%)]" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,#f59e0b_0%,rgba(245,158,11,0)_70%)]" />

      <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-5">
          <p className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-700">
            COMMUNITY WRITERS SPACE
          </p>
          <h1 className="font-display text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
            Welcome back,
            <br />
            keep your ideas moving.
          </h1>
          <p className="max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
            Sign in to publish new stories, keep conversations alive, and track engagement across your posts in one calm dashboard.
          </p>

          <div className="grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
            <div className="rounded-xl border border-white/80 bg-white/70 p-3 backdrop-blur">
              Fast publishing workflow
            </div>
            <div className="rounded-xl border border-white/80 bg-white/70 p-3 backdrop-blur">
              Likes, comments, and share analytics
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/80 bg-white/80 p-6 shadow-xl backdrop-blur sm:p-8">
          <div className="mb-6 space-y-2">
            <h2 className="font-display text-3xl font-semibold text-slate-900">Sign in</h2>
            <p className="text-sm text-slate-600">Choose your account to continue.</p>
          </div>

          <SignInButtons />

          <p className="mt-5 text-xs leading-5 text-slate-500">
            By continuing, you agree to a secure OAuth sign-in flow provided by Google or GitHub.
          </p>
        </div>
      </div>
    </section>
  );
}
