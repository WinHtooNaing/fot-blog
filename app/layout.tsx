import type { Metadata } from "next";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";
import "./globals.css";

import { uploadRouter } from "@/app/api/uploadthing/core";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "FotMob Blog",
  description:
    "Blog platform built with Next.js, Drizzle ORM, Neon, Auth.js, Zustand, and shadcn-style UI",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-[var(--background)] text-[var(--foreground)] antialiased">
        <NextSSRPlugin routerConfig={extractRouterConfig(uploadRouter)} />
        <div className="min-h-screen bg-[radial-gradient(circle_at_top,#f6f4ef_0%,#f9fafb_35%,#f8fafc_100%)]">
          <SiteHeader />
          <main className="mx-auto w-full max-w-5xl px-4 py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
