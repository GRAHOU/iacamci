"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Brand from "@/components/brand";

const navigation = [
  ["Formations", "/formations"],
  ["Innovation", "/#innovation"],
  ["Opportunités", "/opportunites"],
  ["Actualités", "/actualites"],
  ["Communauté", "/#communaute"],
  ["Contact", "/contact"],
] as const;

export default function SiteHeader() {
  return <SiteHeaderView pathname={usePathname()} />;
}

/**
 * En-tête sans lecture de l’URL, pour les pages dont l’adresse n’est connue qu’à la
 * demande (articles) : `usePathname()` y bloquerait le pré-rendu.
 */
export function SiteHeaderView({ pathname }: { pathname: string | null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setMenuOpen(false);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}${menuOpen ? " is-open" : ""}`}>
      <div className="header-inner">
        <Brand priority />
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className="main-navigation" id="main-navigation" aria-label="Navigation principale">
          <div className="nav-links">
            {navigation.map(([label, href]) => (
              <Link
                aria-current={href === pathname ? "page" : undefined}
                href={href}
                key={href}
                onClick={close}
              >
                {label}
              </Link>
            ))}
          </div>
          <div className="nav-actions">
            <Link className="button button-ghost button-small" href="/connexion" onClick={close}>
              Se connecter
            </Link>
            <Link className="button button-primary button-small" href="/inscription" onClick={close}>
              Rejoindre <span aria-hidden="true">→</span>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
