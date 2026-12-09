import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import Home from "@/app/page";

vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: () => {} }),
}));

test("홈 화면은 빈 상태 안내와 비활성 변환 버튼을 보여준다", () => {
  render(<Home />);

  expect(screen.getByRole("heading", { level: 1, name: /URL → Markdown/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "변환" })).toBeDisabled();
  expect(screen.getByText("주소를 붙여넣고 변환해 보세요")).toBeInTheDocument();
});
