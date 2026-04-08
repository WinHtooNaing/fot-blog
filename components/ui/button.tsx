import * as React from "react";

import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "destructive" | "ghost";
  size?: "default" | "sm" | "lg";
};

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  default: "bg-[var(--accent)] text-white hover:opacity-90",
  outline: "border border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--muted)]",
  destructive: "bg-rose-600 text-white hover:bg-rose-500",
  ghost: "bg-transparent text-[var(--foreground)] hover:bg-[var(--muted)]",
};

const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
  default: "h-10 px-4 py-2 text-sm",
  sm: "h-9 px-3 text-sm",
  lg: "h-11 px-6 text-base",
};

export function Button({ className, variant = "default", size = "default", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md font-medium transition disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}
