import Image from "next/image";
import Link from "next/link";
import Logo from "@/data/logo.svg";
import headerNavLinks from "@/data/headerNavLinks";
import { siteMetadata } from "@/data/siteMetaData";
import { Github, Linkedin, X } from "./social-icons/icons";

const socialLinks = [
  { label: "X", href: siteMetadata.x, Icon: X },
  { label: "GitHub", href: siteMetadata.github, Icon: Github },
  { label: "LinkedIn", href: siteMetadata.linkedin, Icon: Linkedin },
];

export default function Header() {
  return (
    <header className="academic-header">
      <Link href="/" className="academic-brand">
        <Image src={Logo} width={26} height={26} alt="" />
        <span>Lava Chen</span>
      </Link>
      <nav className="academic-primary-nav" aria-label="Main navigation">
        {headerNavLinks.map(({ href, title }) => (
          <Link key={href} href={href}>{title}</Link>
        ))}
      </nav>
      <nav className="academic-social-nav" aria-label="Social links">
        {socialLinks.map(({ label, href, Icon }) => (
          <a key={label} href={href} aria-label={label} title={label}>
            <Icon aria-hidden="true" focusable="false" />
          </a>
        ))}
      </nav>
    </header>
  );
}
