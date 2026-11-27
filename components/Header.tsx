import Link from "next/link";

/** three plain links, set like the top line of a poster. Few enough to fit a phone without a menu. */
export default function Header() {
  return (
    <header className="top">
      <div className="wrap top-row">
        <Link href="/" className="brand">
          Atumanyire©26
        </Link>
        <nav aria-label="Main" className="top-nav">
          <Link href="/#work">Work</Link>
          <Link href="/resume">Résumé</Link>
          <Link href="/#contact">Hire me</Link>
        </nav>
      </div>
    </header>
  );
}
