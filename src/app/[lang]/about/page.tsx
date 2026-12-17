import PageHeader from "@/components/shared/PageHeader";
import Reveal from "@/components/shared/Reveal";
import WrapperPage from "@/components/shared/WrapperPage";
import { Separator } from "@/components/ui/separator";
import { getDictionary, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import Image from "next/image";

export function generateMetadata({ params }: { params: { lang: Lang } }) {
  const t = getDictionary(params.lang);
  return pageMetadata(params.lang, "/about", {
    title: t.about.title,
    description: t.about.subtitle,
  });
}

export default function About({ params: { lang } }: { params: { lang: Lang } }) {
  const t = getDictionary(lang);

  return (
    <WrapperPage className="gap-4">
      <PageHeader title={t.about.title} subtitle={t.about.subtitle} />
      <figure className="flex flex-col items-center gap-4">
        <Image
          src="/avatar.gif"
          alt={t.about.avatarAlt}
          width={220}
          height={220}
          unoptimized
          className="rounded-full object-cover h-[220px]"
        />
        <blockquote className="text-custom-base-regular italic text-center">
          <p>&ldquo;{t.about.quote}&rdquo;</p>
        </blockquote>
      </figure>
      <Separator />
      <Reveal
        as="section"
        delay={0.5}
        className="flex flex-col gap-3 text-t-secondary text-custom-sm-regular text-justify"
      >
        {t.about.paragraphs.map((para) => (
          <p key={para.slice(0, 24)}>{para}</p>
        ))}
      </Reveal>
      <Reveal
        as="p"
        delay={1}
        className="text-t-secondary text-custom-base-medium italic"
      >
        {t.about.follow}
      </Reveal>
    </WrapperPage>
  );
}
