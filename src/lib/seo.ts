import type { Metadata } from "next";

export const SITE_NAME = "IA CAMP CI";
export const SITE_TAGLINE = "Former les talents, accélérer l’innovation";
export const SITE_DESCRIPTION =
  "IA CAMP CI rend l’intelligence artificielle accessible grâce à la formation, à l’innovation et à la coopération, depuis Yamoussoukro, en Côte d’Ivoire.";

/**
 * Adresse publique du site, utilisée pour les liens absolus (partage, sitemap).
 * Ordre : SITE_URL (à définir sur Vercel si un nom de domaine est ajouté),
 * puis le domaine de production fourni par Vercel, puis l'adresse locale.
 */
function resolveSiteUrl() {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) {
    return `https://${vercel.replace(/\/+$/, "")}`;
  }
  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl();

export const SHARE_IMAGE_ALT =
  "IA CAMP CI — Ici, on pratique l’intelligence artificielle. Formation, innovation et opportunités depuis Yamoussoukro.";

/**
 * Image d’aperçu générée par app/opengraph-image.tsx. Elle est répétée ici car une
 * page qui définit son propre openGraph n’hérite plus de l’image de la racine.
 */
const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: SHARE_IMAGE_ALT };

export function absoluteUrl(path = "/") {
  return new URL(path, `${SITE_URL}/`).toString();
}

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
};

/** Métadonnées d'une page publique : titre, description, lien canonique et partage. */
export function pageMetadata({ title, description, path }: PageMetadataOptions): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "fr_CI",
      siteName: SITE_NAME,
      title: `${title} — ${SITE_NAME}`,
      description,
      url: path,
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — ${SITE_NAME}`,
      description,
      images: [shareImage],
    },
  };
}

/** Pages privées (espace membre, administration) : jamais indexées. */
export const privatePageRobots: Metadata["robots"] = { index: false, follow: false };
