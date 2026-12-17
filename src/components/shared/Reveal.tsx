"use client";

import { motion } from "framer-motion";

const TAGS = {
  div: motion.div,
  p: motion.p,
  header: motion.header,
  section: motion.section,
  figure: motion.figure,
};

/**
 * Fades its children up into place. A small client island, so the pages that
 * use it can stay Server Components.
 */
export default function Reveal({
  as = "div",
  delay = 0,
  className,
  children,
}: {
  as?: keyof typeof TAGS;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const Tag = TAGS[as];
  return (
    <Tag
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </Tag>
  );
}
