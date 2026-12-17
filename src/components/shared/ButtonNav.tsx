"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { motion } from "framer-motion";
import Link from "next/link";

const TILE =
  "flex items-center justify-center bg-icon p-4 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

/**
 * One tile of the bottom nav: a Next.js <Link> for pages of this site, a plain
 * <a> opening a new tab for other sites. The tooltip repeats its accessible name.
 */
const ButtonNav = ({
  icon,
  label,
  href,
  external = false,
  current = false,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
  external?: boolean;
  current?: boolean;
}) => {
  return (
    <motion.li
      whileHover={{
        marginRight: 10,
        marginLeft: 10,
        scale: 1.2,
        transition: { duration: 0.2, ease: "easeInOut" },
      }}
      whileTap={{ scale: 0.9 }}
      className="shrink-0"
    >
      <Tooltip>
        <TooltipTrigger asChild>
          {external ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className={TILE}
            >
              {icon}
            </a>
          ) : (
            <Link
              href={href}
              aria-label={label}
              aria-current={current ? "page" : undefined}
              className={TILE}
            >
              {icon}
            </Link>
          )}
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </motion.li>
  );
};

export default ButtonNav;
