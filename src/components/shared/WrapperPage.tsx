"use client";

import clsx from "clsx";
import { motion } from "framer-motion";

const variants = {
  hidden: { opacity: 0 },
  enter: { opacity: 1 },
};

/** The page's <main>, fading in and out on route changes. */
export default function WrapperPage({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.main
      variants={variants}
      initial="hidden"
      exit="hidden"
      animate="enter"
      transition={{ type: "linear", duration: 0.25 }}
      className={clsx(
        "max-w-[720px] flex flex-col w-full h-full m-auto p-4 lg:pt-20 mb-[100px]",
        className
      )}
    >
      {children}
    </motion.main>
  );
}
