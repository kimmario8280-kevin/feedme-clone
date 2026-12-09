import { ExtractError, extractPage } from "@/features/url-to-markdown/extract";

export async function POST(request: Request) {
  let url = "";
  try {
    const body = await request.json();
    url = typeof body?.url === "string" ? body.url : "";
  } catch {
    // 본문이 비어 있으면 아래에서 invalid-url로 처리한다.
  }
  try {
    return Response.json(await extractPage(url));
  } catch (e) {
    if (e instanceof ExtractError) {
      return Response.json({ code: e.code, message: e.message }, { status: e.code === "fetch-failed" ? 502 : 422 });
    }
    return Response.json({ code: "fetch-failed", message: "변환 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요." }, { status: 500 });
  }
}
