"use client";

import { routes } from "@/lib/constants";
import { localizedPath } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import Link from "next/link";
import type { PartId } from "./rig";

const TECH_STACK = [
  "React",
  "Next.js",
  "TypeScript",
  "Tailwind CSS",
  "Framer Motion",
  "Three.js",
];

const GITHUB_URL = "https://github.com/GodV759";

export default function InfoCard({
  part,
  onClose,
}: {
  part: PartId | null;
  onClose: () => void;
}) {
  const { lang, t } = useI18n();

  return (
    <AnimatePresence>
      {part && (
        <motion.div
          key={part}
          role="dialog"
          aria-labelledby="garage-card-title"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.25 }}
          className="relative w-full md:absolute md:right-3 md:bottom-8 md:w-[300px] rounded-xl border border-border bg-[hsl(var(--card)/0.85)] backdrop-blur p-4 shadow-lg"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={t.garage.close}
            className="absolute top-3 right-3 text-t-secondary hover:text-t-primary"
          >
            <X className="h-4 w-4" />
          </button>
          <h2
            id="garage-card-title"
            className="text-custom-base-medium text-t-primary pr-6"
          >
            {t.garage[part].title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-t-secondary">
            {t.garage[part].body}
          </p>

          {part === "about" && (
            <Link
              href={localizedPath(lang, routes.about)}
              className="mt-3 inline-block text-xs font-medium text-t-primary underline underline-offset-4"
            >
              {t.garage.about.link} →
            </Link>
          )}
          {part === "stack" && (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {TECH_STACK.map((name) => (
                <li
                  key={name}
                  className="rounded-md border border-border px-2 py-0.5 text-[11px] text-t-primary"
                >
                  {name}
                </li>
              ))}
            </ul>
          )}
          {part === "projects" && (
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-xs font-medium text-t-primary underline underline-offset-4"
            >
              {t.garage.projects.link} →
            </a>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
