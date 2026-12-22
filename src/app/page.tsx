import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import AiNetwork from "@/components/ai-network";
import RevealObserver from "@/components/reveal-observer";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { LatestNewsSection } from "@/components/news-cards";
import { NextSessionHint } from "@/components/upcoming-sessions";
import { photos } from "@/lib/photos";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site-info";

// Données structurées : aident les moteurs de recherche à présenter l’organisation.
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: SITE_NAME,
  url: absoluteUrl("/"),
  logo: absoluteUrl("/ia-camp-ci-symbol.png"),
  description: SITE_DESCRIPTION,
  ...(CONTACT_EMAIL ? { email: CONTACT_EMAIL } : {}),
  address: {
    "@type": "PostalAddress",
    addressLocality: "Yamoussoukro",
    addressCountry: "CI",
  },
};

const hubs = [
  { number: "01", title: "Formation", description: "Apprendre l’intelligence artificielle en la pratiquant.", href: "/formations", accent: "blue" },
  { number: "02", title: "Innovation & projets", description: "Transformer des idées en solutions numériques utiles.", href: "#innovation", accent: "orange" },
  { number: "03", title: "Carrières & entreprises", description: "Relier les talents aux entreprises et aux opportunités.", href: "/opportunites", accent: "green" },
  { number: "04", title: "Communauté", description: "Apprendre, partager et progresser ensemble.", href: "#communaute", accent: "violet" },
  { number: "05", title: "Événements", description: "Se rencontrer lors d’ateliers et de conférences.", href: "#evenements", accent: "yellow" },
  { number: "06", title: "Ancrage local", description: "Une organisation africaine basée à Yamoussoukro.", href: "#apropos", accent: "cyan" },
] as const;

const method = ["Cadrer un besoin", "Tester l’IA", "Construire un prototype", "Améliorer ensemble"];

const themes = [
  "IA générative",
  "Prompt engineering",
  "Automatisation",
  "Analyse de données",
  "Développement web",
  "Vision par ordinateur",
  "Agents IA",
  "Création numérique",
];

const academyTracks = [
  "Intelligence artificielle",
  "Automatisation & outils",
  "Développement numérique",
  "Création & technologies émergentes",
];

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <RevealObserver />
      <SiteHeader />
      <main>
        <section className="hero" id="accueil">
          <div className="hero-aurora" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="section-wrap hero-layout">
            <div className="hero-copy">
              <p className="eyebrow eyebrow-live">IA CAMP CI · L’intelligence artificielle en pratique</p>
              <h1>
                Ici, on pratique <span className="text-gradient">l’intelligence artificielle.</span>
              </h1>
              <p className="hero-description">
                Essayez les outils d’IA, apprenez à écrire de bons prompts, automatisez des
                tâches et construisez des projets concrets, ensemble, depuis Yamoussoukro.
              </p>
              <div className="hero-actions">
                <Link className="button button-primary button-large" href="/inscription">
                  Rejoindre IA CAMP CI <span aria-hidden="true">→</span>
                </Link>
                <a className="button button-ghost button-large" href="#formations">
                  Voir ce qu’on pratique
                </a>
              </div>
              <ul className="hero-tags" aria-label="Ce que nous pratiquons">
                <li>IA générative</li>
                <li>Automatisation</li>
                <li>Projets concrets</li>
              </ul>
            </div>

            <figure className="hero-demo" aria-label="Exemple d’un atelier pratique d’intelligence artificielle">
              <div className="demo-topbar">
                <span className="demo-dots" aria-hidden="true"><i /><i /><i /></span>
                <span>LAB IA · ATELIER 01</span>
                <span className="demo-session">SIMULATION</span>
              </div>
              <div className="demo-intro">
                <span className="demo-kicker">UN BESOIN RÉEL</span>
                <strong>Une idée devient une expérience IA.</strong>
              </div>
              <div className="demo-orb-stage">
                <span className="demo-orbit demo-orbit-one" aria-hidden="true" />
                <span className="demo-orbit demo-orbit-two" aria-hidden="true" />
                <span className="demo-orbit demo-orbit-three" aria-hidden="true" />
                <div className="demo-core" aria-hidden="true">
                  <span>IA</span>
                  <small>LAB CI</small>
                </div>
                <div className="demo-hud demo-hud-challenge">
                  <span className="demo-hud-index">01 / DÉFI</span>
                  <strong>40 avis clients</strong>
                  <small>Un besoin réel</small>
                </div>
                <div className="demo-hud demo-hud-prompt">
                  <span className="demo-hud-index">02 / PROMPT</span>
                  <strong>Repérer les thèmes clés</strong>
                  <small>Tester · ajuster · vérifier</small>
                </div>
                <div className="demo-hud demo-hud-result">
                  <span className="demo-hud-index">03 / RÉSULTAT</span>
                  <strong>3 pistes à explorer</strong>
                  <small>Une base pour agir</small>
                </div>
              </div>
              <figcaption className="demo-bottom">
                <span>Analyser · tester · améliorer</span>
                <small>Exemple pédagogique, sans IA en direct.</small>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="marquee" aria-label="Thèmes pratiqués">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 ? true : undefined}>
                {themes.map((theme) => (
                  <li key={theme}>{theme}</li>
                ))}
              </ul>
            ))}
          </div>
        </section>

        <section className="method-section" aria-labelledby="method-title">
          <div className="section-wrap method-layout">
            <div className="method-copy" data-reveal="up">
              <p className="eyebrow">Notre méthode</p>
              <h2 id="method-title">
                Comprendre. <span className="text-gradient">Construire. Tester.</span>
              </h2>
              <p>
                On part d’un besoin concret, on choisit les bons outils d’IA et on vérifie que la
                solution fonctionne vraiment.
              </p>
              <ol className="method-steps">
                {method.map((step, index) => (
                  <li key={step} style={{ "--step": index } as CSSProperties}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <div className="network-art" data-reveal="up">
              <AiNetwork />
              <div className="network-legend">
                <span>Besoin réel</span>
                <span>Outils IA</span>
                <span>Solution testée</span>
              </div>
            </div>
          </div>
        </section>

        <section className="hubs-section" id="apropos" aria-labelledby="hubs-title">
          <div className="section-wrap">
            <div className="section-heading" data-reveal="up">
              <div>
                <p className="eyebrow">Nos domaines d’action</p>
                <h2 id="hubs-title">Une mission. Six engagements.</h2>
              </div>
              <p>
                Nous réunissons les compétences, les projets et les personnes pour faire de
                l’innovation une opportunité accessible à tous.
              </p>
            </div>
            <div className="hub-grid">
              {hubs.map((hub, index) => (
                <a
                  className={`hub-card accent-${hub.accent}`}
                  data-reveal="up"
                  href={hub.href}
                  key={hub.number}
                  style={{ "--delay": `${index * 70}ms` } as CSSProperties}
                >
                  <span className="hub-index">{hub.number}</span>
                  <h3>{hub.title}</h3>
                  <p>{hub.description}</p>
                  <span className="hub-arrow" aria-hidden="true">→</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="feature-section" id="formations" aria-labelledby="academy-title">
          <div className="section-wrap feature-layout">
            <figure className="feature-photo" data-reveal="up">
              <Image src={photos.academy.src} alt={photos.academy.alt} fill unoptimized sizes="(max-width: 860px) 100vw, 48vw" />
              <figcaption><span className="pulse-dot" aria-hidden="true" />Apprendre par la pratique</figcaption>
            </figure>
            <div className="feature-copy" data-reveal="up">
              <p className="eyebrow">IA CAMP Academy</p>
              <h2 id="academy-title">Des compétences concrètes pour un monde qui change.</h2>
              <p>
                Des parcours accessibles pour apprendre l’intelligence artificielle,
                l’automatisation et les outils numériques en faisant.
              </p>
              <ol className="track-list" aria-label="Domaines de formation">
                {academyTracks.map((track, index) => (
                  <li key={track}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {track}
                  </li>
                ))}
              </ol>
              <div className="feature-foot">
                <small>
                  <Suspense fallback="Les prochaines sessions seront annoncées bientôt.">
                    <NextSessionHint fallback="Les prochaines sessions seront annoncées bientôt." />
                  </Suspense>
                </small>
                <Link className="text-link" href="/formations">
                  Voir les parcours en détail <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="feature-section feature-reverse" id="innovation" aria-labelledby="build-title">
          <div className="section-wrap feature-layout">
            <figure className="feature-photo" data-reveal="up">
              <Image src={photos.build.src} alt={photos.build.alt} fill unoptimized sizes="(max-width: 860px) 100vw, 48vw" />
              <figcaption><span className="pulse-dot" aria-hidden="true" />IA CAMP Build</figcaption>
            </figure>
            <div className="feature-copy" data-reveal="up">
              <p className="eyebrow">Innovation & projets</p>
              <h2 id="build-title">Passer de l’idée à la solution.</h2>
              <p>
                Des équipes pluridisciplinaires conçoivent et développent des produits
                numériques, du cadrage à la présentation.
              </p>
              <ul className="check-list">
                <li>Projets collaboratifs</li>
                <li>Mentorat et méthode</li>
                <li>Impact local</li>
              </ul>
              <Link className="text-link" href="/inscription">
                Découvrir le programme <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="opportunities-section" id="opportunites" aria-labelledby="opportunities-title">
          <div className="section-wrap opportunity-card" data-reveal="up">
            <div className="opportunity-copy">
              <p className="eyebrow">Carrières & entreprises</p>
              <h2 id="opportunities-title">Créer des passerelles entre talents et entreprises.</h2>
              <p>
                Nous préparons un espace de rencontre entre entreprises, partenaires et profils
                qui souhaitent contribuer aux innovations de demain.
              </p>
              <Link className="button button-light" href="/opportunites#manifester">
                Manifester son intérêt <span aria-hidden="true">→</span>
              </Link>
            </div>
            <figure className="opportunity-photo">
              <Image src={photos.opportunities.src} alt={photos.opportunities.alt} fill unoptimized sizes="(max-width: 860px) 100vw, 40vw" />
            </figure>
          </div>
        </section>

        <section className="feature-section" id="communaute" aria-labelledby="community-title">
          <div className="section-wrap feature-layout">
            <figure className="feature-photo" data-reveal="up">
              <Image src={photos.community.src} alt={photos.community.alt} fill unoptimized sizes="(max-width: 860px) 100vw, 48vw" />
              <figcaption><span className="pulse-dot" aria-hidden="true" />Une communauté qui apprend et partage</figcaption>
            </figure>
            <div className="feature-copy" data-reveal="up">
              <p className="eyebrow">Communauté & événements</p>
              <h2 id="community-title">Les idées avancent mieux ensemble.</h2>
              <p>
                Étudiants, professionnels, formateurs, entreprises et passionnés : chacun peut
                apprendre, transmettre et contribuer.
              </p>
              <div className="event-card" id="evenements">
                <span className="event-icon" aria-hidden="true">✦</span>
                <span>
                  <b>Les prochaines rencontres</b>
                  <small>Ateliers, sessions et événements : suivez nos actualités.</small>
                </span>
                <Link className="text-link" href="/actualites">
                  Suivre <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <Suspense fallback={null}>
          <LatestNewsSection />
        </Suspense>

        <section className="join-section" aria-labelledby="join-title">
          <div className="section-wrap join-card" data-reveal="up">
            <p className="eyebrow">IA CAMP CI · Yamoussoukro</p>
            <h2 id="join-title">
              Former les talents. <span className="text-gradient">Accélérer l’innovation.</span>{" "}
              Créer les opportunités.
            </h2>
            <div className="join-actions">
              <Link className="button button-primary button-large" href="/inscription">
                Rejoindre IA CAMP CI <span aria-hidden="true">→</span>
              </Link>
              <Link className="button button-ghost button-large" href="/connexion">
                J’ai déjà un compte
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
