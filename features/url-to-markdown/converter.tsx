"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  CircleAlertIcon,
  ClipboardCopyIcon,
  DownloadIcon,
  BookmarkIcon,
  LinkIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ThemeToggle } from "@/components/theme-toggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { buildLlmText, buildMarkdown, toFileName, type Extracted } from "./markdown";

const PRESETS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"] as const;
const CUSTOM = "직접 입력";
const EXAMPLE_URL = "https://stephango.com/saw";

const LLMS = [
  { name: "ChatGPT", url: "https://chatgpt.com/" },
  { name: "Claude", url: "https://claude.ai/new" },
] as const;

export type SaveOutcome = { status: "saved" | "unauthenticated" | "error" };

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: Extracted };

export function Converter({ onSave }: { onSave?: (data: Extracted) => Promise<SaveOutcome> }) {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const submitting = useRef(false);
  const requestId = useRef(0);

  const loading = state.status === "loading";
  const canClear = url !== "" || state.status !== "idle";

  function clearAll() {
    requestId.current++;
    submitting.current = false;
    setUrl("");
    setState({ status: "idle" });
  }

  async function convert(target = url) {
    if (submitting.current || !target.trim()) return;
    submitting.current = true;
    const id = ++requestId.current;
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message);
      if (id !== requestId.current) return;
      setState({ status: "success", data: body });
    } catch (e) {
      if (id !== requestId.current) return;
      setState({
        status: "error",
        message:
          e instanceof Error && e.message
            ? e.message
            : "변환 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
      });
    } finally {
      if (id === requestId.current) submitting.current = false;
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 sm:py-10">
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-heading text-xl font-semibold tracking-tight">URL → Markdown</h1>
          <p className="text-sm text-muted-foreground">웹 페이지를 Markdown으로 바꿔 LLM에 바로 넘겨요.</p>
        </div>
        <ThemeToggle />
      </header>

      <Card>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              convert();
            }}
          >
            <Field>
              <FieldLabel htmlFor="url">웹 페이지 주소</FieldLabel>
              <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                <div className="relative min-w-0 flex-1 basis-full sm:basis-auto">
                  <Input
                    id="url"
                    inputMode="url"
                    autoComplete="off"
                    placeholder="https://example.com/article"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="pr-9"
                  />
                  {canClear && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="지우기"
                      title="지우기"
                      className="absolute top-1/2 right-1 -translate-y-1/2"
                      onClick={clearAll}
                    >
                      <XIcon />
                    </Button>
                  )}
                </div>
                <Button type="submit" disabled={loading || !url.trim()} className="flex-1 sm:flex-none">
                  {loading ? "변환 중…" : "변환"}
                </Button>
              </div>
            </Field>
          </form>
        </CardContent>
      </Card>

      {state.status === "idle" && (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LinkIcon />
            </EmptyMedia>
            <EmptyTitle>주소를 붙여넣고 변환해 보세요</EmptyTitle>
            <EmptyDescription>
              본문만 깔끔한 Markdown으로 뽑아서 복사하거나, 프롬프트와 함께 ChatGPT·Claude로 보낼 수 있어요.
            </EmptyDescription>
          </EmptyHeader>
          <button
            type="button"
            className="font-mono text-xs text-muted-foreground underline underline-offset-4"
            onClick={() => {
              setUrl(EXAMPLE_URL);
              convert(EXAMPLE_URL);
            }}
          >
            예시 {EXAMPLE_URL}
          </button>
        </Empty>
      )}

      {loading && (
        <Card aria-busy="true" aria-label="변환 중">
          <CardContent className="flex flex-col gap-2.5">
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-3/5" />
          </CardContent>
        </Card>
      )}

      {state.status === "error" && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>변환하지 못했어요</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3">
            <span>{state.message}</span>
            <Button type="button" variant="outline" size="sm" onClick={() => convert()}>
              다시 시도
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {state.status === "success" && (
        <ArticleResult data={state.data} onSave={onSave} />
      )}
    </main>
  );
}

/** 변환 결과(또는 저장한 글)를 보여 주고 복사·다운로드·LLM 전달을 제공하는 카드. */
export function ArticleResult({
  data,
  onSave,
  actions,
}: {
  data: Extracted;
  onSave?: (data: Extracted) => Promise<SaveOutcome>;
  /** 카드 안 첫 번째 줄 버튼 옆에 붙는 추가 동작(예: 삭제). */
  actions?: ReactNode;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [custom, setCustom] = useState("");
  const [saving, setSaving] = useState(false);
  const markdown = buildMarkdown(data);
  const prompt = selected === CUSTOM ? custom : (selected ?? "");

  async function copy(text: string, message: string, description?: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(message, { description });
    } catch {
      toast.error("클립보드에 복사하지 못했어요", {
        description: "브라우저 권한을 확인하거나 본문을 직접 선택해 복사해 주세요.",
      });
    }
  }

  function download() {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = toFileName(data.title, data.domain);
    a.click();
    URL.revokeObjectURL(href);
  }

  async function save() {
    if (!onSave || saving) return;
    setSaving(true);
    try {
      const outcome = await onSave(data);
      if (outcome.status === "unauthenticated") {
        router.push("/auth/login?next=/");
      } else if (outcome.status === "saved") {
        toast.success("저장했어요", { description: "저장한 글에서 다시 볼 수 있어요." });
      } else {
        toast.error("저장하지 못했어요", { description: "잠시 후 다시 시도해 주세요." });
      }
    } catch {
      toast.error("저장하지 못했어요", { description: "잠시 후 다시 시도해 주세요." });
    } finally {
      setSaving(false);
    }
  }

  async function openIn(llm: (typeof LLMS)[number]) {
    // 본문을 URL에 싣지 않는다. 클립보드에 복사하고 빈 새 채팅만 연다.
    window.open(llm.url, "_blank", "noopener");
    await copy(
      buildLlmText(markdown, prompt),
      "클립보드에 복사했어요",
      `${llm.name} 새 채팅에 붙여넣기(Ctrl+V) 하세요.`,
    );
  }

  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-col gap-1.5 px-4 pt-4 pb-3.5">
        <h2 className="font-heading text-xl leading-snug font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-[1.375rem]">
          {data.title}
        </h2>
        <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
          {data.author && (
            <span>
              작성자 <strong className="font-medium text-foreground">{data.author}</strong>
            </span>
          )}
          <span>{data.domain}</span>
        </p>
      </div>
      <Separator />
      <div className="flex flex-col gap-3.5 px-4 py-3">
        <div className="flex flex-wrap gap-2">
          {onSave && (
            <Button className="max-sm:flex-1" disabled={saving} onClick={save}>
              <BookmarkIcon data-icon="inline-start" />
              저장
            </Button>
          )}
          <Button variant="outline" className="max-sm:flex-1" onClick={() => copy(markdown, "Markdown을 복사했어요")}>
            <ClipboardCopyIcon data-icon="inline-start" />
            복사하기
          </Button>
          <Button variant="outline" className="max-sm:flex-1" onClick={download}>
            <DownloadIcon data-icon="inline-start" />
            .md 다운로드
          </Button>
          {actions}
        </div>
        <Separator />
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground">LLM으로 보내기 · 프롬프트 (선택)</p>
          <ToggleGroup
            variant="outline"
            spacing={1}
            className="flex-wrap"
            aria-label="프롬프트"
            value={selected ? [selected] : []}
            onValueChange={(v) => setSelected(v[0] ?? null)}
          >
            {[...PRESETS, CUSTOM].map((p) => (
              <ToggleGroupItem key={p} value={p} className="rounded-full px-3 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90 aria-pressed:hover:text-primary-foreground">
                {p}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {selected === CUSTOM && (
            <div className="flex flex-col gap-1.5">
              <Input
                aria-label="직접 입력 프롬프트"
                placeholder="예: 핵심만 3줄로 정리하고 반론도 알려줘"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">이번 한 번만 쓰이고 저장되지 않아요.</p>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {LLMS.map((llm) => (
            <Button key={llm.name} className="max-sm:flex-1" onClick={() => openIn(llm)}>
              {llm.name}로 열기
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          프롬프트와 본문을 클립보드에 복사하고 새 채팅을 열어요. 새 채팅에 붙여넣기(Ctrl+V)만 하면 돼요.
        </p>
      </div>
      <Separator />
      <article className="markdown-body px-4 py-5">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{data.content}</ReactMarkdown>
      </article>
    </Card>
  );
}
