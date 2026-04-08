import { signIn } from "@/auth";

import { Button } from "@/components/ui/button";

export function SignInButtons() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/" });
        }}
      >
        <Button type="submit" className="w-full" variant="outline">
          Continue with Google
        </Button>
      </form>

      <form
        action={async () => {
          "use server";
          await signIn("github", { redirectTo: "/" });
        }}
      >
        <Button type="submit" className="w-full" variant="outline">
          Continue with GitHub
        </Button>
      </form>
    </div>
  );
}
