import Link from "next/link";

import { LogoutButton } from "@/components/logout-button";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export async function SiteHeader() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
      <Link href="/" className="text-sm font-medium">
        URL → Markdown
      </Link>
      <nav className="flex items-center gap-2">
        {signedIn ? (
          <>
            <Link href="/saved" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              저장한 글
            </Link>
            <Link href="/settings" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              설정
            </Link>
            <LogoutButton />
          </>
        ) : (
          <Link href="/auth/login" className={buttonVariants({ variant: "outline", size: "sm" })}>
            로그인
          </Link>
        )}
      </nav>
    </header>
  );
}
