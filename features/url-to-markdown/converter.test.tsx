import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));
vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: () => {} }),
}));
const toastSuccess = vi.fn();
const toastError = vi.fn();
vi.mock("sonner", () => ({ toast: { success: (...a: unknown[]) => toastSuccess(...a), error: (...a: unknown[]) => toastError(...a) } }));

import { Converter } from "./converter";

const extracted = {
  url: "https://example.com/post",
  title: "제목",
  author: "",
  domain: "example.com",
  content: "본문",
};

async function convertOne(onSave: Parameters<typeof Converter>[0]["onSave"]) {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json(extracted)));
  render(<Converter onSave={onSave} />);
  fireEvent.change(screen.getByLabelText("웹 페이지 주소"), { target: { value: extracted.url } });
  fireEvent.click(screen.getByRole("button", { name: "변환" }));
  await screen.findByRole("button", { name: "저장" });
}

beforeEach(() => {
  push.mockReset();
  toastSuccess.mockReset();
  toastError.mockReset();
});

test("비로그인 상태로 저장을 누르면 로그인 화면으로 보낸다", async () => {
  await convertOne(vi.fn(async () => ({ status: "unauthenticated" as const })));

  fireEvent.click(screen.getByRole("button", { name: "저장" }));

  await waitFor(() => expect(push).toHaveBeenCalledWith("/auth/login?next=/"));
});

test("저장에 성공하면 저장했다는 안내를 보여 준다", async () => {
  const onSave = vi.fn(async () => ({ status: "saved" as const }));
  await convertOne(onSave);

  fireEvent.click(screen.getByRole("button", { name: "저장" }));

  await waitFor(() => expect(toastSuccess).toHaveBeenCalled());
  expect(onSave).toHaveBeenCalledWith(extracted);
  expect(push).not.toHaveBeenCalled();
});

test("저장에 실패하면 실패 안내를 보여 주고 다시 누를 수 있다", async () => {
  await convertOne(vi.fn(async () => ({ status: "error" as const })));

  fireEvent.click(screen.getByRole("button", { name: "저장" }));

  await waitFor(() => expect(toastError).toHaveBeenCalled());
  expect(screen.getByRole("button", { name: "저장" })).toBeEnabled();
});
