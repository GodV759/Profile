import PageHeader from "@/components/shared/PageHeader";
import WrapperPage from "@/components/shared/WrapperPage";
import { Separator } from "@/components/ui/separator";
import { getDictionary, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata({ params }: { params: { lang: Lang } }) {
  const t = getDictionary(params.lang);
  return pageMetadata(params.lang, "/blog", { title: t.blog.title });
}

export default function Blog({ params: { lang } }: { params: { lang: Lang } }) {
  const t = getDictionary(lang);

  return (
    <WrapperPage className="gap-4">
      <PageHeader title={t.blog.title} subtitle={t.blog.subtitle} />
      <Separator />
    </WrapperPage>
  );
}
