"use client";

import { TooltipProvider } from "@/components/ui/tooltip";
import { localizedPath, stripLang } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import { routes } from "@/lib/constants";
import { SOCIALS } from "@/lib/socials";
import clsx from "clsx";
import { usePathname } from "next/navigation";
import { LanguageToggle } from "../LanguageToggle";
import ButtonNav from "../shared/ButtonNav";
import BookIcon from "../shared/icons/BookIcon";
import HomeIcon from "../shared/icons/home";
import ImageIcon from "../shared/icons/ImageIcon";
import PeopleIcon from "../shared/icons/people";
import { ModeToggle } from "../SwitchMode";

const PAGES = [
  { key: "home", route: routes.home, Icon: HomeIcon },
  { key: "about", route: routes.about, Icon: PeopleIcon },
  { key: "blog", route: routes.blog, Icon: BookIcon },
  { key: "photos", route: routes.photos, Icon: ImageIcon },
] as const;

/** The floating bottom bar: site pages, social links, language and theme. */
const Nav = () => {
  const { lang, t } = useI18n();
  const route = stripLang(usePathname());

  return (
    <nav
      aria-label={t.nav.label}
      className="fixed z-10 bottom-3 flex w-[calc(100dvw-32px)] overflow-auto items-center max-w-[720px] border border-solid border-border rounded-xl p-3 gap-3 bg-card"
    >
      <TooltipProvider>
        <ul className="flex items-center gap-3">
          {PAGES.map(({ key, route: r, Icon }) => (
            <ButtonNav
              key={key}
              href={localizedPath(lang, r)}
              label={t.nav[key]}
              current={route === r}
              icon={<Icon className={clsx({ "!text-active-icon": route === r })} />}
            />
          ))}
          {SOCIALS.map(({ id, href, Icon }) => (
            <ButtonNav key={id} href={href} label={t.nav[id]} icon={<Icon />} external />
          ))}
        </ul>
      </TooltipProvider>
      <LanguageToggle />
      <ModeToggle />
    </nav>
  );
};

export default Nav;
