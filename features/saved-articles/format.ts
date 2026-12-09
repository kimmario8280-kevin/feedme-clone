/** 저장 시각을 한국 시간 기준 "2026. 12. 9. 오후 6:05" 형태로 보여 준다. */
export function formatSavedAt(iso: string): string {
  return new Date(iso).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    dateStyle: "medium",
    timeStyle: "short",
  });
}
