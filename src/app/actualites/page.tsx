import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { NewsCards } from "@/components/news-cards";
import RevealObserver from "@/components/reveal-observer";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { photos } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Actualités",
  description:
    "Les dernières nouvelles d’IA CAMP CI : sessions de formation, projets, événements et partenariats en Côte d’Ivoire.",
  path: "/actualites",
});

export default function NewsPage() {
  return (
    <>
      <RevealObserver />
      <SiteHeader />
      <main>
        <section className="page-hero" aria-labelledby="news-page-title">
          <div className="hero-aurora" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="section-wrap page-hero-layout">
            <div className="page-hero-copy">
              <p className="eyebrow eyebrow-live">Actualités</p>
              <h1 id="news-page-title">
                Ce qui se passe <span className="text-gradient">chez IA CAMP CI.</span>
              </h1>
              <p className="hero-description">
                Sessions, projets, rencontres et partenariats : suivez la vie de la communauté.
              </p>
              <div className="hero-actions">
                <a className="button button-primary button-large" href="#articles">
                  Lire les articles <span aria-hidden="true">→</span>
                </a>
                <Link className="button button-ghost button-large" href="/formations#sessions">
                  Prochaines sessions
                </Link>
              </div>
            </div>
            <figure className="page-hero-photo">
              <Image
                src={photos.build.src}
                alt={photos.build.alt}
                fill
                unoptimized
                priority
                sizes="(max-width: 1080px) 100vw, 46vw"
              />
              <figcaption>
                <span className="pulse-dot" aria-hidden="true" />
                La communauté en mouvement
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="news-section" id="articles" aria-labelledby="articles-title">
          <div className="section-wrap">
            <div className="section-heading" data-reveal="up">
              <div>
                <p className="eyebrow">Les derniers articles</p>
                <h2 id="articles-title">À la une.</h2>
              </div>
            </div>
            <Suspense fallback={<p className="news-empty">Chargement des articles…</p>}>
              <NewsCards
                emptyText="Aucun article pour le moment. Les premières nouvelles arrivent bientôt."
                limit={30}
              />
            </Suspense>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
