import Link from "next/link";
import Brand from "@/components/brand";
import { CONTACT_EMAIL } from "@/lib/site-info";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="section-wrap footer-main">
        <div className="footer-brand">
          <Brand />
          <p>
            Former les talents. Accélérer l’innovation. Créer les opportunités.
          </p>
        </div>
        <nav className="footer-links" aria-label="Liens du pied de page">
          <div>
            <h2>Explorer</h2>
            <Link href="/formations">Formations</Link>
            <Link href="/#innovation">Innovation & projets</Link>
            <Link href="/opportunites">Carrières & entreprises</Link>
            <Link href="/actualites">Actualités</Link>
            <Link href="/#communaute">Communauté</Link>
          </div>
          <div>
            <h2>Votre espace</h2>
            <Link href="/inscription">Rejoindre IA CAMP CI</Link>
            <Link href="/connexion">Se connecter</Link>
          </div>
          <div>
            <h2>Contact</h2>
            <Link href="/contact">Nous écrire</Link>
            {CONTACT_EMAIL ? (
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            ) : (
              <span>Adresse à venir</span>
            )}
            <span>Yamoussoukro, Côte d’Ivoire</span>
          </div>
        </nav>
      </div>
      <div className="section-wrap footer-bottom">
        <span>© IA CAMP CI</span>
        <div>
          <Link href="/#apropos">À propos</Link>
          <Link href="/confidentialite">Confidentialité</Link>
          <span aria-label="Langue du site : français">FR</span>
        </div>
      </div>
    </footer>
  );
}
