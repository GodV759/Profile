"use client";

import { useI18n } from "@/lib/i18n/provider";
import { SOCIALS } from "@/lib/socials";
import { item, wrap } from "@/lib/utils";
import { motion } from "framer-motion";

/** The row of social profile links on the home page, staggering in. */
export default function SocialLinks() {
  const { t } = useI18n();
  return (
    <motion.ul
      aria-label={t.nav.socials}
      variants={wrap}
      initial="hidden"
      animate="visible"
      className="flex gap-3 items-center"
    >
      {SOCIALS.map(({ id, href, Icon }) => (
        <motion.li key={id} variants={item}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.nav[id]}
            className="block rounded-md hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Icon />
          </a>
        </motion.li>
      ))}
    </motion.ul>
  );
}
