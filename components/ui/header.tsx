import Link from "next/link";
import headerNavLinks from "@/data/headerNavLinks";
import ThemeSwitch from "./ThemeSwitch";

export default function Header() {
  return (
    <header className="academic-header">
      <Link href="/" className="academic-brand">Lava Chen</Link>
      <div className="academic-header-links">
        <nav aria-label="Main navigation">
          {headerNavLinks.map((link) => (
            <Link key={link.href} href={link.href}>{link.title}</Link>
          ))}
        </nav>
        <ThemeSwitch />
      </div>
    </header>
  );
}
