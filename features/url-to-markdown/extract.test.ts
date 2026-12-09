import { afterEach, expect, test, vi } from "vitest";

import { extractPage } from "./extract";

afterEach(() => vi.unstubAllGlobals());

test("변환 결과에 저장 기준이 되는 페이지 주소가 들어 있다", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      new Response("<html><head><title>글</title></head><body><article><h1>글</h1><p>본문 내용이 충분히 길어야 합니다. 본문 내용이 충분히 길어야 합니다.</p></article></body></html>"),
    ),
  );

  const result = await extractPage("https://example.com/post");

  expect(result.url).toBe("https://example.com/post");
});
