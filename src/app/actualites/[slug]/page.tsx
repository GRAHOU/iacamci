import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import SiteFooter from "@/components/site-footer";
import { SiteHeaderView } from "@/components/site-header";
import { formatDate } from "@/lib/membership";
import { getPublishedPost, newsPhoto, toParagraphs } from "@/lib/news";
import { pageMetadata } from "@/lib/seo";

type Props = PageProps<"/actualites/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) {
    return { title: "Article introuvable", robots: { index: false, follow: true } };
  }
  const metadata = pageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/actualites/${post.slug}`,
  });
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: post.publishedAt.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
    },
  };
}

export default function NewsArticlePage(props: Props) {
  return (
    <>
      <SiteHeaderView pathname={null} />
      <main className="article-page">
        <Suspense
          fallback={
            <div className="section-wrap article-wrap">
              <p className="news-empty">Chargement de l’article…</p>
            </div>
          }
        >
          {props.params.then(({ slug }) => (
            <Article slug={slug} />
          ))}
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function Article({ slug }: { slug: string }) {
  const post = await getPublishedPost(slug);
  if (!post) {
    notFound();
  }
  const photo = newsPhoto(post.photo);

  return (
    <article className="section-wrap article-wrap" aria-labelledby="article-title">
      <Link className="text-link article-back" href="/actualites">
        <span aria-hidden="true">←</span> Toutes les actualités
      </Link>
      <p className="eyebrow">
        <time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt)}</time>
      </p>
      <h1 id="article-title">{post.title}</h1>
      <p className="article-lead">{post.excerpt}</p>
      {photo && (
        <figure className="article-photo">
          <Image alt={photo.alt} fill priority sizes="(max-width: 860px) 100vw, 760px" src={photo.src} unoptimized />
        </figure>
      )}
      <div className="article-body">
        {toParagraphs(post.body).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      <p className="article-author">L’équipe IA CAMP CI</p>
      <div className="article-actions">
        <Link className="button button-primary" href="/formations#sessions">
          Voir les prochaines sessions <span aria-hidden="true">→</span>
        </Link>
        <Link className="button button-ghost" href="/actualites">
          Autres actualités
        </Link>
      </div>
    </article>
  );
}
