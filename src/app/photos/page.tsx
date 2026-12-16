"use client";
import WrapperPage from "@/components/shared/WrapperPage";
import { Separator } from "@/components/ui/separator";
import { useI18n } from "@/lib/i18n";
import { motion } from "framer-motion";
import React from "react";

const Photos = () => {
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
        <p className="text-custom-40-bold text-t-primary">{t.photos.title}</p>
        <p className="text-custom-sm-regular text-t-secondary tracking-wide">
          {t.photos.subtitle}
        </p>
      </motion.div>
      <Separator />
    </WrapperPage>
  );
};

export default Photos;
