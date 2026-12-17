import GarageLazy from "@/components/Garage/Lazy";
import Reveal from "@/components/shared/Reveal";
import SocialLinks from "@/components/shared/SocialLinks";
import WrapperPage from "@/components/shared/WrapperPage";
import TrackPlayer from "@/components/TrackPlayer";
import { Separator } from "@/components/ui/separator";
import { getDictionary, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import Image from "next/image";

const SNAKE_BASE =
  "https://raw.githubusercontent.com/GodV759/GodV759/4c00477a0e898f35ab9766faed51f38d6fe3507d";

export function generateMetadata({ params }: { params: { lang: Lang } }) {
  return pageMetadata(params.lang, "/");
}

export default function Home({ params: { lang } }: { params: { lang: Lang } }) {
  const t = getDictionary(lang);

  return (
    <WrapperPage className="gap-4">
      <Reveal as="header" className="flex flex-col gap-2">
        <h1 className="text-custom-40-bold text-t-primary">Nguyễn Doanh</h1>
        <p className="text-custom-sm-regular text-t-secondary tracking-wide">
          {t.home.role}
        </p>
      </Reveal>
      <Separator />
      <Reveal
        as="p"
        delay={0.5}
        className="text-t-secondary text-custom-sm-regular text-justify"
      >
        {t.home.intro}
      </Reveal>
      <Separator className="w-[200px]" />
      <SocialLinks />
      <Separator className="w-[150px]" />
      <GarageLazy />

      <figure className="flex flex-col gap-4">
        <figcaption className="text-custom-base-regular italic text-t-secondary">
          {t.home.snake}
        </figcaption>
        {/*
          Both versions are rendered and CSS shows the one matching the `dark`
          class next-themes puts on <html>: the server can't know the theme,
          and React keeps the server's src when hydrating.
        */}
        <Image
          src={`${SNAKE_BASE}/github-contribution-grid-snake.svg`}
          alt={t.home.snakeAlt}
          width={880}
          height={192}
          className="dark:hidden"
        />
        <Image
          src={`${SNAKE_BASE}/github-contribution-grid-snake-dark.svg`}
          alt={t.home.snakeAlt}
          width={880}
          height={192}
          className="hidden dark:block"
        />
      </figure>

      <section className="flex flex-col gap-4" aria-labelledby="favorite-song">
        <h2
          id="favorite-song"
          className="text-custom-base-regular italic text-t-secondary"
        >
          {t.home.song}
        </h2>
        <TrackPlayer coverAlt={t.home.nowPlaying} />
      </section>
    </WrapperPage>
  );
}
