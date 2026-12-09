import Link from "next/link";
import { redirect } from "next/navigation";
import { BookmarkIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { formatSavedAt } from "@/features/saved-articles/format";
import { createClient } from "@/lib/supabase/server";

export default async function SavedPage() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) redirect("/auth/login?next=/saved");

  const { data: articles, error } = await supabase
    .from("saved_articles")
    .select("id, title, domain, saved_at")
    .order("saved_at", { ascending: false });

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 sm:py-10">
      <header className="flex flex-col gap-0.5">
        <h1 className="font-heading text-xl font-semibold tracking-tight">저장한 글</h1>
        <p className="text-sm text-muted-foreground">변환해서 저장한 글을 다시 읽고 LLM에 넘길 수 있어요.</p>
      </header>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>목록을 불러오지 못했어요</AlertTitle>
          <AlertDescription>잠시 후 페이지를 새로 고쳐 주세요.</AlertDescription>
        </Alert>
      ) : articles.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookmarkIcon />
            </EmptyMedia>
            <EmptyTitle>아직 저장한 글이 없어요</EmptyTitle>
            <EmptyDescription>글을 변환한 뒤 저장 버튼을 누르면 여기에 모여요.</EmptyDescription>
          </EmptyHeader>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            글 변환하러 가기
          </Link>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {articles.map((a) => (
            <li key={a.id}>
              <Link href={`/saved/${a.id}`} className="block rounded-xl focus-visible:outline-2 focus-visible:outline-ring">
                <Card className="transition-colors hover:bg-muted/50">
                  <CardContent className="flex flex-col gap-1">
                    <span className="font-heading text-base font-medium [overflow-wrap:anywhere]">{a.title}</span>
                    <span className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                      <span>{a.domain}</span>
                      <span>{formatSavedAt(a.saved_at)}</span>
                    </span>
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
