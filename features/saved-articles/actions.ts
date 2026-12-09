"use server";

import { createClient } from "@/lib/supabase/server";

export type SaveInput = {
  url: string;
  title: string;
  author: string;
  domain: string;
  content: string;
};

export type SaveResult = { status: "saved" } | { status: "unauthenticated" } | { status: "error" };
export type DeleteResult = { status: "deleted" } | { status: "unauthenticated" } | { status: "error" };

function isValid(a: SaveInput) {
  return [a.url, a.title, a.domain, a.content].every((v) => typeof v === "string" && v.trim() !== "");
}

/** 변환한 글을 내 저장한 글에 담는다. 같은 URL이면 기존 항목을 최신 내용으로 갱신한다. */
export async function saveArticle(article: SaveInput): Promise<SaveResult> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { status: "unauthenticated" };
  if (!isValid(article)) return { status: "error" };

  const { error } = await supabase.from("saved_articles").upsert(
    {
      user_id: userId,
      url: article.url,
      title: article.title,
      author: article.author ?? "",
      domain: article.domain,
      content: article.content,
      saved_at: new Date().toISOString(),
    },
    { onConflict: "user_id,url" },
  );
  return error ? { status: "error" } : { status: "saved" };
}

/** 내 저장한 글에서 항목을 지운다. 남의 항목은 RLS가 걸러 낸다. */
export async function deleteArticle(id: string): Promise<DeleteResult> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return { status: "unauthenticated" };

  const { error } = await supabase.from("saved_articles").delete().eq("id", id);
  return error ? { status: "error" } : { status: "deleted" };
}
