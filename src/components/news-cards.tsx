import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/membership";
import { getPublishedPosts, newsPhoto } from "@/lib/news";

type NewsCardsProps = {
  limit: number;
  /** Texte affiché quand aucun article n’est publié ; rien n’est affiché sans lui. */
  emptyText?: string;
};

/** Cartes des derniers articles publiés. */
export async function NewsCards({ limit, emptyText }: NewsCardsProps) {
  const posts = await getPublishedPosts(limit);

  if (posts.length === 0) {
    return emptyText ? <p className="news-empty">{emptyText}</p> : null;
  }

  return (
    <div className="news-grid">
      {posts.map((post, index) => {
        const photo = newsPhoto(post.photo);
        return (
          <article
            className="news-card"
            data-reveal="up"
            key={post.id}
            style={{ "--delay": `${(index % 3) * 80}ms` } as CSSProperties}
          >
            {photo && (
              <figure className="news-card-photo">
                <Image alt="" fill sizes="(max-width: 860px) 100vw, 33vw" src={photo.src} unoptimized />
              </figure>
            )}
            <div className="news-card-body">
              <time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt)}</time>
              <h3>
                <Link href={`/actualites/${post.slug}`}>{post.title}</Link>
              </h3>
              <p>{post.excerpt}</p>
              <span className="text-link" aria-hidden="true">
                Lire l’article →
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/** Section « Actualités » de l’accueil, masquée tant qu’aucun article n’est publié. */
export async function LatestNewsSection() {
  const posts = await getPublishedPosts(3);
  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="news-section" id="actualites" aria-labelledby="home-news-title">
      <div className="section-wrap">
        <div className="section-heading" data-reveal="up">
          <div>
            <p className="eyebrow">Actualités</p>
            <h2 id="home-news-title">La vie d’IA CAMP CI.</h2>
          </div>
          <Link className="text-link" href="/actualites">
            Toutes les actualités <span aria-hidden="true">→</span>
          </Link>
        </div>
        <NewsCards limit={3} />
      </div>
    </section>
  );
}
