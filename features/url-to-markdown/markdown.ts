export type Extracted = {
  /** 리디렉션을 따라간 뒤의 최종 주소. 저장한 글의 같은 글 판단 기준. */
  url: string;
  title: string;
  author: string;
  domain: string;
  content: string;
};

/** 복사·다운로드·내보내기에 쓰는 Markdown 원문. 첫 줄은 `# 제목`, 저자가 있으면 그 아래 줄. */
export function buildMarkdown({ title, author, content }: Extracted): string {
  const lines = [`# ${title}`];
  if (author) lines.push("", `작성자: ${author}`);
  lines.push("", content.trim());
  return lines.join("\n");
}

/** 프롬프트가 있으면 빈 줄을 두고 Markdown 앞에 붙인다. */
export function buildLlmText(markdown: string, prompt: string): string {
  const p = prompt.trim();
  return p ? `${p}\n\n${markdown}` : markdown;
}

/** 페이지 제목(없으면 도메인)에서 파일명을 만든다. */
export function toFileName(title: string, domain: string): string {
  const base = (title || domain || "page")
    .replace(/[\/:*?"<>|\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return `${base || domain || "page"}.md`;
}
