import Image from "next/image";
import Link from "next/link";

type BrandProps = {
  href?: string;
  showTagline?: boolean;
  priority?: boolean;
};

/** IA CAMP CI logo: the symbol image plus a text wordmark in the brand colours. */
export default function Brand({ href = "/", showTagline = true, priority = false }: BrandProps) {
  return (
    <Link className="brand" href={href} aria-label="IA CAMP CI, accueil">
      <Image
        className="brand-symbol"
        src="/ia-camp-ci-symbol.png"
        alt=""
        width={280}
        height={220}
        priority={priority}
      />
      <span className="brand-text" aria-hidden="true">
        <span className="brand-name">
          IA <span className="brand-gradient">CAMP</span> CI
        </span>
        {showTagline && (
          <span className="brand-tagline">Apprendre · Créer · Innover · Ensemble</span>
        )}
      </span>
    </Link>
  );
}
