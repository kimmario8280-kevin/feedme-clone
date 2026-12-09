import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeftIcon, ExternalLinkIcon } from "lucide-react";

import { deleteArticle } from "@/features/saved-articles/actions";
import { DeleteButton } from "@/features/saved-articles/delete-button";
import { formatSavedAt } from "@/features/saved-articles/format";
import { ArticleResult } from "@/features/url-to-markdown/converter";
import { createClient } from "@/lib/supabase/server";

export default async function SavedArticlePage({ params }: PageProps<"/saved/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) redirect(`/auth/login?next=${encodeURIComponent(`/saved/${id}`)}`);

  const { data: article } = await supabase
    .from("saved_articles")
    .select("id, url, title, author, domain, content, saved_at")
    .eq("id", id)
    .maybeSingle();
  if (!article) notFound();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6 sm:py-10">
      <nav className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <Link href="/saved" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
          <ArrowLeftIcon className="size-4" />
          저장한 글
        </Link>
        <span className="flex flex-wrap items-center gap-x-3">
          <span>{formatSavedAt(article.saved_at)} 저장</span>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-4"
          >
            원문 열기
            <ExternalLinkIcon className="size-3.5" />
          </a>
        </span>
      </nav>
      <ArticleResult
        data={article}
        actions={<DeleteButton id={article.id} onDelete={deleteArticle} />}
      />
    </main>
  );
}
