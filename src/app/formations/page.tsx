import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import RevealObserver from "@/components/reveal-observer";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { SessionCountCaption, UpcomingSessions } from "@/components/upcoming-sessions";
import { photos } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site-info";

export const metadata: Metadata = pageMetadata({
  title: "Formations",
  description:
    "Les parcours de formation IA CAMP CI : intelligence artificielle, automatisation, développement numérique et technologies émergentes, appris par la pratique.",
  path: "/formations",
});

// Programme indicatif : il pourra évoluer avant l’ouverture des sessions.
const tracks = [
  {
    id: "intelligence-artificielle",
    number: "01",
    accent: "blue",
    title: "Intelligence artificielle",
    pitch: "Comprendre l’IA et l’utiliser efficacement, de façon responsable.",
    level: "Débutant",
    modules: [
      "Ce que l’IA sait faire, et ce qu’elle ne sait pas faire",
      "Écrire de bons prompts : rôle, contexte, exemples, vérification",
      "IA générative pour le texte, l’image et la recherche",
      "Repérer les erreurs, les biais et protéger ses données",
    ],
    project: "Créer un assistant IA qui répond à un besoin réel de votre quotidien.",
  },
  {
    id: "automatisation",
    number: "02",
    accent: "orange",
    title: "Automatisation & outils",
    pitch: "Gagner du temps en confiant les tâches répétitives aux bons outils.",
    level: "Débutant à intermédiaire",
    modules: [
      "Cartographier un processus et repérer ce qui s’automatise",
      "Tableurs avancés et formulaires connectés",
      "Outils d’automatisation sans code",
      "Combiner automatisation et IA dans un même flux",
    ],
    project: "Automatiser un processus de bout en bout pour une activité locale.",
  },
  {
    id: "developpement-numerique",
    number: "03",
    accent: "green",
    title: "Développement numérique",
    pitch: "Construire des sites et des applications qui fonctionnent vraiment.",
    level: "Intermédiaire",
    modules: [
      "Bases du web : HTML, CSS et JavaScript",
      "Construire une application web moderne",
      "Données, API et intégration de services d’IA",
      "Mettre en ligne, tester et améliorer",
    ],
    project: "Développer et publier une application web utile à une communauté.",
  },
  {
    id: "technologies-emergentes",
    number: "04",
    accent: "violet",
    title: "Création & technologies émergentes",
    pitch: "Explorer les nouveaux usages et créer avec les outils de demain.",
    level: "Tous niveaux",
    modules: [
      "Création visuelle et vidéo assistée par l’IA",
      "Agents IA : principe et premiers usages",
      "Vision par ordinateur et analyse de données",
      "Veille technologique et éthique de l’innovation",
    ],
    project: "Imaginer et prototyper un concept innovant présenté devant un jury.",
  },
] as const;

const journey = [
  { title: "Découvrir", text: "Une notion expliquée simplement, avec des exemples concrets." },
  { title: "Pratiquer", text: "Des exercices guidés sur de vrais outils, en petits groupes." },
  { title: "Construire", text: "Un projet appliqué à un besoin réel, accompagné par un mentor." },
  { title: "Présenter", text: "Une démonstration de votre travail, et des retours pour progresser." },
];

const audiences = [
  { title: "Étudiants", text: "Compléter votre parcours avec des compétences recherchées." },
  { title: "Professionnels", text: "Gagner en efficacité et faire évoluer votre métier." },
  { title: "Entrepreneurs", text: "Utiliser l’IA pour lancer ou développer votre activité." },
  { title: "Curieux & passionnés", text: "Comprendre et pratiquer l’IA, sans prérequis technique." },
];

const faq = [
  {
    question: "Faut-il savoir coder pour commencer ?",
    answer:
      "Non. Les parcours Intelligence artificielle et Automatisation & outils sont ouverts aux débutants. Le parcours Développement numérique demande seulement d’être à l’aise avec un ordinateur.",
  },
  {
    question: "Quand commencent les prochaines sessions ?",
    answer:
      "Les dates, la durée et les modalités des prochaines sessions seront publiées sur cette page. Créez un compte pour être informé dès leur ouverture.",
  },
  {
    question: "De quel matériel ai-je besoin ?",
    answer:
      "Un ordinateur portable est recommandé pour les exercices pratiques. Les outils utilisés sont, autant que possible, gratuits ou disponibles en version d’essai.",
  },
  {
    question: "Comment devenir membre d’IA CAMP CI ?",
    answer:
      "Créez votre compte, puis faites une demande d’adhésion depuis votre espace. L’équipe l’examine et vous répond directement dans votre espace.",
  },
];

export default function FormationsPage() {
  return (
    <>
      <RevealObserver />
      <SiteHeader />
      <main>
        <section className="page-hero" aria-labelledby="formations-title">
          <div className="hero-aurora" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="section-wrap page-hero-layout">
            <div className="page-hero-copy">
              <p className="eyebrow eyebrow-live">IA CAMP Academy</p>
              <h1 id="formations-title">
                Apprendre l’IA <span className="text-gradient">en la pratiquant.</span>
              </h1>
              <p className="hero-description">
                Quatre parcours pour passer de la curiosité à la compétence : on comprend, on
                pratique sur de vrais outils et on termine chaque parcours par un projet concret.
              </p>
              <div className="hero-actions">
                <Link className="button button-primary button-large" href="/inscription">
                  Être informé des sessions <span aria-hidden="true">→</span>
                </Link>
                <a className="button button-ghost button-large" href="#parcours">
                  Voir les parcours
                </a>
              </div>
            </div>
            <figure className="page-hero-photo">
              <Image
                src={photos.academy.src}
                alt={photos.academy.alt}
                fill
                unoptimized
                priority
                sizes="(max-width: 1080px) 100vw, 46vw"
              />
              <figcaption>
                <span className="pulse-dot" aria-hidden="true" />
                <Suspense fallback="Sessions de formation">
                  <SessionCountCaption />
                </Suspense>
              </figcaption>
            </figure>
          </div>
          <nav className="section-wrap track-nav" aria-label="Parcours de formation">
            {tracks.map((track) => (
              <a className={`accent-${track.accent}`} href={`#${track.id}`} key={track.id}>
                <span>{track.number}</span>
                {track.title}
              </a>
            ))}
          </nav>
        </section>

        <section className="sessions-section" id="sessions" aria-labelledby="sessions-title">
          <div className="section-wrap">
            <div className="section-heading" data-reveal="up">
              <div>
                <p className="eyebrow">Calendrier</p>
                <h2 id="sessions-title">Prochaines sessions.</h2>
              </div>
              <p>
                Ateliers et formations en présentiel ou en ligne. L’inscription se fait depuis votre
                espace membre, en un clic.
              </p>
            </div>
            <Suspense fallback={<p className="session-loading">Chargement des sessions…</p>}>
              <UpcomingSessions />
            </Suspense>
          </div>
        </section>

        <section className="tracks-section" id="parcours" aria-labelledby="tracks-title">
          <div className="section-wrap">
            <div className="section-heading" data-reveal="up">
              <div>
                <p className="eyebrow">Nos parcours</p>
                <h2 id="tracks-title">Choisissez votre point de départ.</h2>
              </div>
              <p>
                Chaque parcours associe des modules pratiques et un projet final. Programme
                indicatif, susceptible d’évoluer avant l’ouverture des sessions.
              </p>
            </div>
            <div className="track-grid">
              {tracks.map((track, index) => (
                <article
                  aria-labelledby={`${track.id}-title`}
                  className={`track-card accent-${track.accent}`}
                  data-reveal="up"
                  id={track.id}
                  key={track.id}
                  style={{ "--delay": `${(index % 2) * 90}ms` } as CSSProperties}
                >
                  <header className="track-card-head">
                    <span className="hub-index">{track.number}</span>
                    <span className="track-level">{track.level}</span>
                  </header>
                  <h3 id={`${track.id}-title`}>{track.title}</h3>
                  <p className="track-pitch">{track.pitch}</p>
                  <h4>Ce que vous apprendrez</h4>
                  <ul className="module-list">
                    {track.modules.map((module) => (
                      <li key={module}>{module}</li>
                    ))}
                  </ul>
                  <div className="track-project">
                    <span>Projet final</span>
                    <p>{track.project}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="journey-section" aria-labelledby="journey-title">
          <div className="section-wrap">
            <div className="section-heading" data-reveal="up">
              <div>
                <p className="eyebrow">Notre pédagogie</p>
                <h2 id="journey-title">
                  Moins de théorie, <span className="text-gradient">plus de pratique.</span>
                </h2>
              </div>
              <p>Chaque notion suit le même chemin, du premier exemple jusqu’au projet présenté.</p>
            </div>
            <ol className="journey-steps">
              {journey.map((step, index) => (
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

        <section className="feature-section feature-reverse" aria-labelledby="audience-title">
          <div className="section-wrap feature-layout">
            <figure className="feature-photo" data-reveal="up">
              <Image
                src={photos.coding.src}
                alt={photos.coding.alt}
                fill
                unoptimized
                sizes="(max-width: 860px) 100vw, 48vw"
              />
              <figcaption>
                <span className="pulse-dot" aria-hidden="true" />
                Ouvert à tous les profils
              </figcaption>
            </figure>
            <div className="feature-copy" data-reveal="up">
              <p className="eyebrow">Pour qui ?</p>
              <h2 id="audience-title">Une formation pour chaque ambition.</h2>
              <div className="audience-grid">
                {audiences.map((audience) => (
                  <div className="audience-item" key={audience.title}>
                    <b>{audience.title}</b>
                    <span>{audience.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="faq-section" aria-labelledby="faq-title">
          <div className="section-wrap faq-layout">
            <div data-reveal="up">
              <p className="eyebrow">Questions fréquentes</p>
              <h2 id="faq-title">Vous vous posez une question ?</h2>
              {CONTACT_EMAIL && (
                <p className="faq-contact">
                  Écrivez-nous à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                </p>
              )}
            </div>
            <div className="faq-list" data-reveal="up">
              {faq.map((item) => (
                <details key={item.question}>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="join-section" aria-labelledby="formations-join-title">
          <div className="section-wrap join-card" data-reveal="up">
            <p className="eyebrow">Prochaines sessions</p>
            <h2 id="formations-join-title">
              Soyez parmi les premiers <span className="text-gradient">à vous former.</span>
            </h2>
            <div className="join-actions">
              <Link className="button button-primary button-large" href="/inscription">
                Créer mon compte <span aria-hidden="true">→</span>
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
