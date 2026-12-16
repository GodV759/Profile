"use client";
import WrapperPage from "@/components/shared/WrapperPage";
import { Separator } from "@/components/ui/separator";
import { useI18n } from "@/lib/i18n";
import { motion } from "framer-motion";
import Image from "next/image";
import React from "react";

const About = () => {
  const { t } = useI18n();

  return (
    <WrapperPage className="gap-4">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-2"
      >
        <p className="text-custom-40-bold text-t-primary">{t.about.title}</p>
        <p className="text-custom-sm-regular text-t-secondary tracking-wide">
          {t.about.subtitle}
        </p>
      </motion.div>
      <div className="flex flex-col items-center gap-4">
        <Image
          src="/avatar.gif"
          alt=""
          width={220}
          height={220}
          className="rounded-full object-cover h-[220px]"
        />
        <blockquote className="text-custom-base-regular italic text-center">
          &quot;{t.about.quote}&quot;
        </blockquote>
      </div>
      <Separator />
      <motion.p
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="text-t-secondary text-custom-sm-regular text-justify"
      >
        {t.about.paragraphs.map((para, i) => (
          <React.Fragment key={i}>
            {i > 0 && <br />}
            {para}
          </React.Fragment>
        ))}
      </motion.p>
      <motion.p
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 1 }}
        className="text-t-secondary text-custom-base-medium italic"
      >
        {t.about.follow}
      </motion.p>
    </WrapperPage>
  );
};

export default About;
