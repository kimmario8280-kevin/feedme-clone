import { beforeEach, expect, test, vi } from "vitest";

const upsert = vi.fn();
const deleteEq = vi.fn();
let claims: { sub: string } | null = null;

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getClaims: async () => ({ data: claims ? { claims } : null }) },
    from: () => ({
      upsert,
      delete: () => ({ eq: deleteEq }),
    }),
  }),
}));

import { deleteArticle, saveArticle } from "./actions";

const article = {
  url: "https://example.com/post",
  title: "제목",
  author: "홍길동",
  domain: "example.com",
  content: "본문입니다",
};

beforeEach(() => {
  upsert.mockReset().mockResolvedValue({ error: null });
  deleteEq.mockReset().mockResolvedValue({ error: null });
  claims = null;
});

test("비로그인 사용자의 저장 요청은 DB를 건드리지 않고 로그인 필요로 답한다", async () => {
  expect(await saveArticle(article)).toEqual({ status: "unauthenticated" });
  expect(upsert).not.toHaveBeenCalled();
});

test("로그인 사용자의 저장은 본인 id로 (user_id, url) 기준 upsert 한다", async () => {
  claims = { sub: "user-1" };

  expect(await saveArticle(article)).toEqual({ status: "saved" });

  expect(upsert).toHaveBeenCalledTimes(1);
  const [row, options] = upsert.mock.calls[0];
  expect(row).toMatchObject({ ...article, user_id: "user-1" });
  expect(row.saved_at).toEqual(expect.any(String));
  expect(options).toEqual({ onConflict: "user_id,url" });
});

test("저장이 DB 오류로 실패하면 실패로 답한다", async () => {
  claims = { sub: "user-1" };
  upsert.mockResolvedValue({ error: { message: "boom" } });

  expect(await saveArticle(article)).toEqual({ status: "error" });
});

test("본문이 비어 있는 요청은 저장하지 않는다", async () => {
  claims = { sub: "user-1" };

  expect(await saveArticle({ ...article, content: "  " })).toEqual({ status: "error" });
  expect(upsert).not.toHaveBeenCalled();
});

test("비로그인 사용자의 삭제 요청은 거절한다", async () => {
  expect(await deleteArticle("abc")).toEqual({ status: "unauthenticated" });
  expect(deleteEq).not.toHaveBeenCalled();
});

test("로그인 사용자의 삭제는 해당 id로 삭제하고 성공으로 답한다", async () => {
  claims = { sub: "user-1" };

  expect(await deleteArticle("abc")).toEqual({ status: "deleted" });
  expect(deleteEq).toHaveBeenCalledWith("id", "abc");
});

test("삭제가 DB 오류로 실패하면 실패로 답한다", async () => {
  claims = { sub: "user-1" };
  deleteEq.mockResolvedValue({ error: { message: "boom" } });

  expect(await deleteArticle("abc")).toEqual({ status: "error" });
});
