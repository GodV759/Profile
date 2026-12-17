"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { switchLangPath, type Lang } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import Link from "next/link";
import { usePathname } from "next/navigation";

const OPTIONS: { value: Lang; label: string }[] = [
  { value: "en", label: "English" },
  { value: "vi", label: "Tiếng Việt" },
];

/** Switches language by linking to the same page under the other language. */
export function LanguageToggle() {
  const { lang, t } = useI18n();
  const pathname = usePathname();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="font-semibold uppercase shrink-0"
          aria-label={t.nav.language}
        >
          {lang}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {OPTIONS.map((o) => (
          <DropdownMenuItem key={o.value} asChild>
            <Link
              href={switchLangPath(pathname, o.value)}
              hrefLang={o.value}
              lang={o.value}
              scroll={false}
              aria-current={o.value === lang ? "true" : undefined}
              className={o.value === lang ? "font-semibold" : undefined}
            >
              {o.label}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
