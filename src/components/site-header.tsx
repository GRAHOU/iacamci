"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

const navigation = [
  ["Accueil", "#accueil"],
  ["Formation", "#formations"],
  ["Innovation & Projets", "#innovation"],
  ["Carrières & Entreprises", "#opportunites"],
  ["Communauté", "#communaute"],
  ["Événements", "#evenements"],
  ["À propos", "#apropos"],
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="#accueil" aria-label="IA CAMP CI, accueil">
          <Image className="brand-symbol" src="/ia-camp-ci-symbol.png" alt="" width={280} height={220} priority />
          <Image className="brand-wordmark" src="/ia-camp-ci-wordmark.png" alt="" width={817} height={176} priority />
        </Link>
        <button
          className={`menu-toggle${menuOpen ? " is-open" : ""}`}
          type="button"
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span />
          <span />
        </button>
        <nav className={`main-navigation${menuOpen ? " navigation-open" : ""}`} id="main-navigation" aria-label="Navigation principale">
          <div className="nav-links">
            {navigation.map(([label, href]) => (
              <a href={href} key={href} onClick={() => setMenuOpen(false)}>{label}</a>
            ))}
          </div>
          <div className="nav-actions">
            <span className="language-label" aria-label="Langue actuelle : français">FR</span>
            <Link className="button button-small button-secondary" href="/connexion" onClick={() => setMenuOpen(false)}>Se connecter</Link>
            <Link className="button button-small button-primary" href="/inscription" onClick={() => setMenuOpen(false)}>Rejoindre IA CAMP CI <span aria-hidden="true">↗</span></Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
