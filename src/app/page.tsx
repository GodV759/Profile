"use client";
import FacebookIcon from "@/components/shared/icons/FacebookIcon";
import InstagramIcon from "@/components/shared/icons/InstagramIcon";
import XIcon from "@/components/shared/icons/XIcon";
import WrapperPage from "@/components/shared/WrapperPage";
import TrackPlayer from "@/components/TrackPlayer";
import { Separator } from "@/components/ui/separator";
import { item, wrap } from "@/lib/utils";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useI18n } from "@/lib/i18n";

const SNAKE_BASE =
  "https://raw.githubusercontent.com/GodV759/GodV759/4c00477a0e898f35ab9766faed51f38d6fe3507d";

const LazyGarage = dynamic(() => import("@/components/Garage"), {
  ssr: false,
  loading: () => <div className="w-full h-[280px] md:h-[400px]" />,
});

export default function Home() {
  const { t } = useI18n();

  return (
    <WrapperPage className="gap-4">
      <motion.div
        key="title-home"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-2"
      >
        <p className="text-custom-40-bold text-t-primary">Nguyễn Doanh</p>
        <p className="text-custom-sm-regular text-t-secondary tracking-wide">
          {t.home.role}
        </p>
      </motion.div>
      <Separator />
      <motion.p
        key="p-home"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="text-t-secondary text-custom-sm-regular text-justify"
      >
        {t.home.intro}
      </motion.p>
      <Separator className="w-[200px]" />
      <motion.ul
        variants={wrap}
        className="flex gap-3 items-center"
        initial="hidden"
        animate="visible"
      >
        <motion.li variants={item}>
          <FacebookIcon />
        </motion.li>
        <motion.li variants={item}>
          <InstagramIcon />
        </motion.li>
        <motion.li variants={item}>
          <XIcon />
        </motion.li>
      </motion.ul>
      <Separator className="w-[150px]" />
      <LazyGarage />
      <p className="text-custom-base-regular italic text-t-secondary">
        {t.home.snake}
      </p>
      {/*
        Both versions are rendered and CSS shows the one matching the `dark`
        class next-themes puts on <html>. Picking the src in JS goes wrong on
        reload: the server can't know the theme, and React keeps the server's
        src when hydrating.
      */}
      <Image
        src={`${SNAKE_BASE}/github-contribution-grid-snake.svg`}
        alt=""
        width={880}
        height={192}
        className="dark:hidden"
      />
      <Image
        src={`${SNAKE_BASE}/github-contribution-grid-snake-dark.svg`}
        alt=""
        width={880}
        height={192}
        className="hidden dark:block"
      />
      <p className="text-custom-base-regular italic text-t-secondary">
        {t.home.song}
      </p>
      <TrackPlayer />
    </WrapperPage>
  );
}
