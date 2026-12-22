import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactForm from "@/components/contact-form";
import RevealObserver from "@/components/reveal-observer";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { CONTACT_LIMITS, CONTACT_SUBJECTS } from "@/lib/contact";
import { photos } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site-info";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Une question sur les formations, l’adhésion ou les événements IA CAMP CI ? Écrivez-nous, notre équipe vous répond par e-mail.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <RevealObserver />
      <SiteHeader />
      <main>
        <section className="page-hero" aria-labelledby="contact-page-title">
          <div className="hero-aurora" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="section-wrap page-hero-layout">
            <div className="page-hero-copy">
              <p className="eyebrow eyebrow-live">Contact</p>
              <h1 id="contact-page-title">
                Une question ? <span className="text-gradient">Écrivez-nous.</span>
              </h1>
              <p className="hero-description">
                Formations, adhésion, événements ou presse : notre équipe lit chaque message et vous
                répond par e-mail.
              </p>
              <div className="hero-actions">
                <a className="button button-primary button-large" href="#ecrire">
                  Écrire un message <span aria-hidden="true">→</span>
                </a>
                <Link className="button button-ghost button-large" href="/opportunites">
                  Vous êtes une entreprise ?
                </Link>
              </div>
            </div>
            <figure className="page-hero-photo">
              <Image
                src={photos.community.src}
                alt={photos.community.alt}
                fill
                unoptimized
                priority
                sizes="(max-width: 1080px) 100vw, 46vw"
              />
              <figcaption>
                <span className="pulse-dot" aria-hidden="true" />
                Yamoussoukro, Côte d’Ivoire
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="interest-section" id="ecrire" aria-labelledby="contact-form-title">
          <div className="section-wrap interest-layout">
            <div className="interest-intro" data-reveal="up">
              <p className="eyebrow">Nous écrire</p>
              <h2 id="contact-form-title">Parlons-en.</h2>
              <p>
                Posez votre question en quelques lignes. Pour un recrutement, un stage ou un
                partenariat, utilisez plutôt le formulaire de la page{" "}
                <Link href="/opportunites">Opportunités</Link>.
              </p>
              <ul className="check-list">
                <li>Réponse par notre équipe</li>
                <li>Données protégées</li>
                <li>Aucune inscription nécessaire</li>
              </ul>
              {CONTACT_EMAIL && (
                <p className="faq-contact">
                  Vous préférez votre messagerie ?{" "}
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </p>
              )}
            </div>
            <div className="access-card interest-card" data-reveal="up">
              <ContactForm limits={CONTACT_LIMITS} subjects={CONTACT_SUBJECTS} />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
