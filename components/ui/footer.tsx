import Link from "next/link";
import ThemeSwitch from "./ThemeSwitch";
import { siteMetadata } from "@/data/siteMetaData";

export default function Footer() {
  return (
    <footer className="academic-footer">
      <span>© {new Date().getUTCFullYear()} Lava Chen</span>
      <nav aria-label="Footer">
        <Link href="/research">Research</Link>
        <Link href="/cv">CV</Link>
        <a href={siteMetadata.csdn}>CSDN</a>
        <Link href="/rss.xml">RSS</Link>
        <ThemeSwitch />
      </nav>
    </footer>
  );
}
