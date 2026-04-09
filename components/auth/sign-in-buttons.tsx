import { signIn } from "@/auth";

import { Button } from "@/components/ui/button";

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
      <path
        fill="currentColor"
        d="M21.35 12.2c0-.63-.06-1.24-.17-1.83H12v3.47h5.24a4.48 4.48 0 0 1-1.95 2.94v2.44h3.15c1.85-1.7 2.91-4.2 2.91-7.02Z"
      />
      <path
        fill="currentColor"
        d="M12 21.7c2.64 0 4.85-.88 6.47-2.38l-3.15-2.44c-.87.58-1.99.92-3.32.92-2.55 0-4.7-1.72-5.47-4.03H3.27v2.52A9.76 9.76 0 0 0 12 21.7Z"
      />
      <path
        fill="currentColor"
        d="M6.53 13.77a5.85 5.85 0 0 1 0-3.54V7.7H3.27a9.75 9.75 0 0 0 0 8.6l3.26-2.53Z"
      />
      <path
        fill="currentColor"
        d="M12 6.2c1.43 0 2.7.5 3.7 1.46l2.77-2.77C16.84 3.37 14.63 2.5 12 2.5A9.76 9.76 0 0 0 3.27 7.7l3.26 2.53C7.3 7.92 9.45 6.2 12 6.2Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
      <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.2.8-.6v-2.2c-3.4.7-4.1-1.4-4.1-1.4-.5-1.3-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 .1 1.7-.8 2.1-1.2.1-.7.4-1.2.7-1.5-2.7-.3-5.5-1.4-5.5-6A4.7 4.7 0 0 1 4.7 6c-.1-.3-.5-1.6.1-3.4 0 0 1-.3 3.4 1.3a11.4 11.4 0 0 1 6.2 0c2.4-1.6 3.4-1.3 3.4-1.3.6 1.8.2 3.1.1 3.4a4.7 4.7 0 0 1 1.2 3.2c0 4.6-2.8 5.7-5.5 6 .4.3.8 1 .8 2v3c0 .4.2.7.8.6A12 12 0 0 0 12 .5Z" />
    </svg>
  );
}

export function SignInButtons() {
  return (
    <div className="grid gap-3">
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/" });
        }}
      >
        <Button
          type="submit"
          className="h-11 w-full justify-start gap-3 rounded-xl border border-slate-200 bg-white px-4 text-slate-800 hover:bg-slate-50"
          variant="outline"
        >
          <GoogleIcon />
          Continue with Google
        </Button>
      </form>

      <form
        action={async () => {
          "use server";
          await signIn("github", { redirectTo: "/" });
        }}
      >
        <Button
          type="submit"
          className="h-11 w-full justify-start gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 text-white hover:bg-slate-800"
          variant="outline"
        >
          <GitHubIcon />
          Continue with GitHub
        </Button>
      </form>
    </div>
  );
}
