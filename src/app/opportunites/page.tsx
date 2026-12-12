import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import OpportunityForm from "@/components/opportunity-form";
import RevealObserver from "@/components/reveal-observer";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import {
  OPPORTUNITY_INTERESTS,
  OPPORTUNITY_LIMITS,
  opportunityInterestLabels,
} from "@/lib/opportunities";
import { photos } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site-info";

export const metadata: Metadata = pageMetadata({
  title: "Opportunités",
  description:
    "Entreprises, institutions et partenaires : recrutez des talents, proposez des stages ou construisez des projets IA avec IA CAMP CI.",
  path: "/opportunites",
});

const offers = [
  {
    accent: "blue",
    title: "Recruter des talents",
    text: "Rencontrez des profils formés à l’IA et aux outils numériques, qui ont réalisé des projets concrets.",
  },
  {
    accent: "orange",
    title: "Proposer des stages",
    text: "Accueillez des apprenants motivés et donnez-leur une première expérience professionnelle.",
  },
  {
    accent: "green",
    title: "Confier un projet",
    text: "Soumettez un besoin réel : nos équipes conçoivent un prototype avec l’accompagnement de mentors.",
  },
  {
    accent: "violet",
    title: "Devenir partenaire",
    text: "Construisons ensemble des formations, des événements et des programmes à impact local.",
  },
] as const;

const steps = [
  { title: "Vous nous écrivez", text: "Décrivez votre organisation et ce que vous recherchez." },
  { title: "Nous échangeons", text: "L’équipe vous recontacte pour préciser le besoin." },
  { title: "On construit ensemble", text: "Recrutement, stage, projet ou partenariat : on lance la collaboration." },
];

export default function OpportunitesPage() {
  const interests = OPPORTUNITY_INTERESTS.map((value) => ({
    value,
    label: opportunityInterestLabels[value],
  }));

  return (
    <>
      <RevealObserver />
      <SiteHeader />
      <main>
        <section className="page-hero" aria-labelledby="opportunities-page-title">
          <div className="hero-aurora" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="section-wrap page-hero-layout">
            <div className="page-hero-copy">
              <p className="eyebrow eyebrow-live">Carrières & entreprises</p>
              <h1 id="opportunities-page-title">
                Les talents de demain <span className="text-gradient">se forment ici.</span>
              </h1>
              <p className="hero-description">
                Entreprises, institutions, associations : IA CAMP CI relie votre organisation à
                une communauté qui apprend l’IA en construisant des projets concrets.
              </p>
              <div className="hero-actions">
                <a className="button button-primary button-large" href="#manifester">
                  Manifester mon intérêt <span aria-hidden="true">→</span>
                </a>
                <a className="button button-ghost button-large" href="#offres">
                  Ce que nous proposons
                </a>
              </div>
            </div>
            <figure className="page-hero-photo">
              <Image
                src={photos.opportunities.src}
                alt={photos.opportunities.alt}
                fill
                unoptimized
                priority
                sizes="(max-width: 1080px) 100vw, 46vw"
              />
              <figcaption>
                <span className="pulse-dot" aria-hidden="true" />
                Talents · entreprises · impact
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="tracks-section" id="offres" aria-labelledby="offers-title">
          <div className="section-wrap">
            <div className="section-heading" data-reveal="up">
              <div>
                <p className="eyebrow">Collaborer avec IA CAMP CI</p>
                <h2 id="offers-title">Quatre façons de travailler ensemble.</h2>
              </div>
              <p>
                Que vous cherchiez des compétences, des idées ou un partenaire local, il y a une
                place pour votre organisation.
              </p>
            </div>
            <div className="hub-grid offer-grid">
              {offers.map((offer, index) => (
                <article
                  className={`hub-card accent-${offer.accent}`}
                  data-reveal="up"
                  key={offer.title}
                  style={{ "--delay": `${index * 80}ms` } as CSSProperties}
                >
                  <span className="hub-index">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{offer.title}</h3>
                  <p>{offer.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="journey-section" aria-labelledby="process-title">
          <div className="section-wrap">
            <div className="section-heading" data-reveal="up">
              <div>
                <p className="eyebrow">Comment ça marche</p>
                <h2 id="process-title">
                  Simple, <span className="text-gradient">humain et rapide.</span>
                </h2>
              </div>
            </div>
            <ol className="journey-steps journey-steps-three">
              {steps.map((step, index) => (
                <li
                  data-reveal="up"
                  key={step.title}
                  style={{ "--delay": `${index * 90}ms`, "--step": index } as CSSProperties}
                >
                  <span className="journey-index">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="interest-section" id="manifester" aria-labelledby="interest-title">
          <div className="section-wrap interest-layout">
            <div className="interest-intro" data-reveal="up">
              <p className="eyebrow">Manifester votre intérêt</p>
              <h2 id="interest-title">Parlons de votre projet.</h2>
              <p>
                Remplissez ce formulaire : il ne vous engage à rien. Notre équipe lit chaque
                demande et vous répond par e-mail.
              </p>
              <ul className="check-list">
                <li>Sans engagement</li>
                <li>Réponse par notre équipe</li>
                <li>Données protégées</li>
              </ul>
              {CONTACT_EMAIL && (
                <p className="faq-contact">
                  Vous préférez écrire directement ?{" "}
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </p>
              )}
            </div>
            <div className="access-card interest-card" data-reveal="up">
              <OpportunityForm interests={interests} limits={OPPORTUNITY_LIMITS} />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
