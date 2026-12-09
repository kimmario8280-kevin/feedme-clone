import { parseHTML } from "linkedom";
import { Defuddle } from "defuddle/node";

import type { Extracted } from "./markdown";

export class ExtractError extends Error {
  constructor(
    public code: "invalid-url" | "unsupported-protocol" | "fetch-failed" | "empty",
    message: string,
  ) {
    super(message);
  }
}

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

export function parseUrl(input: string): URL {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new ExtractError("invalid-url", "주소 형식이 올바르지 않아요. https://example.com 처럼 입력해 주세요.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ExtractError("unsupported-protocol", "http 또는 https 주소만 변환할 수 있어요.");
  }
  return url;
}

export async function extractPage(input: string): Promise<Extracted> {
  const url = parseUrl(input);

  let html: string;
  let finalUrl = url.href;
  try {
    const res = await fetch(url, {
      headers: { "user-agent": USER_AGENT, accept: "text/html,application/xhtml+xml" },
      redirect: "follow",
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) {
      throw new ExtractError("fetch-failed", `페이지를 가져오지 못했어요 (HTTP ${res.status}). 주소를 확인하고 다시 시도해 주세요.`);
    }
    html = await res.text();
    finalUrl = res.url || url.href;
  } catch (e) {
    if (e instanceof ExtractError) throw e;
    throw new ExtractError("fetch-failed", "사이트에 접속할 수 없거나 응답하지 않아요. 주소를 확인하고 다시 시도해 주세요.");
  }

  const { document } = parseHTML(html);
  const result = await Defuddle(document as unknown as Document, url.href, { markdown: true });

  const content = (result.content ?? "").trim();
  if (!content) {
    throw new ExtractError("empty", "이 페이지에서 본문을 찾지 못했어요. 로그인이 필요하거나 스크립트로 그려지는 페이지일 수 있어요.");
  }
  return {
    url: finalUrl,
    title: (result.title ?? "").trim() || url.hostname,
    author: (result.author ?? "").trim(),
    domain: url.hostname,
    content,
  };
}
