import { expect, test } from "vitest";

import { buildLlmText, buildMarkdown, toFileName } from "./markdown";

const base = { url: "https://a.com/p", title: "제목", author: "", domain: "a.com", content: "본문" };

test("Markdown은 # 제목으로 시작하고 저자가 있으면 그 아래에 저자 줄이 온다", () => {
  expect(buildMarkdown(base)).toBe("# 제목\n\n본문");
  expect(buildMarkdown({ ...base, author: "홍길동" })).toBe("# 제목\n\n작성자: 홍길동\n\n본문");
});

test("프롬프트는 빈 줄을 두고 Markdown 앞에 붙고, 비면 생략된다", () => {
  expect(buildLlmText("MD", "요약해줘")).toBe("요약해줘\n\nMD");
  expect(buildLlmText("MD", "  ")).toBe("MD");
});

test("파일명은 제목에서, 제목이 없으면 도메인에서 만든다", () => {
  expect(toFileName('a/b: "c"', "x.com")).toBe("ab c.md");
  expect(toFileName("", "x.com")).toBe("x.com.md");
});
