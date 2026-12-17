import FacebookIcon from "@/components/shared/icons/FacebookIcon";
import InstagramIcon from "@/components/shared/icons/InstagramIcon";
import LinkedinIcon from "@/components/shared/icons/LinkedinIcon";
import XIcon from "@/components/shared/icons/XIcon";

/** Social profiles; `id` is the key of their label in the dictionary's `nav`. */
export const SOCIALS = [
  { id: "facebook", href: "https://www.facebook.com/haladie.de.kaiju/", Icon: FacebookIcon },
  { id: "instagram", href: "https://www.instagram.com/__haladie/", Icon: InstagramIcon },
  { id: "x", href: "https://x.com/Haladie_dK", Icon: XIcon },
  { id: "linkedin", href: "https://www.linkedin.com/in/doanh-nguyen-028665216/", Icon: LinkedinIcon },
] as const;
