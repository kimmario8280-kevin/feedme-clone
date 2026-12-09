import { saveArticle } from "@/features/saved-articles/actions";
import { Converter } from "@/features/url-to-markdown/converter";

export default function Home() {
  return <Converter onSave={saveArticle} />;
}
