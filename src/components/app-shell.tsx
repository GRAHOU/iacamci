import Link from "next/link";
import type { ReactNode } from "react";
import Brand from "@/components/brand";

type AppShellProps = {
  children: ReactNode;
  /** Link shown at the top right, e.g. back to the member area. */
  backHref?: string;
  backLabel?: string;
  /** "narrow" for forms, "wide" for tables and long text. */
  width?: "narrow" | "medium" | "wide";
};

/** Page frame shared by sign-in, member area, admin and legal pages. */
export default function AppShell({
  children,
  backHref = "/",
  backLabel = "Retour à l’accueil",
  width = "narrow",
}: AppShellProps) {
  return (
    <div className="app-page">
      <header className="app-top">
        <Brand showTagline={false} />
        <Link className="text-link" href={backHref}>
          <span aria-hidden="true">←</span> {backLabel}
        </Link>
      </header>
      <main className={`app-main app-main-${width}`}>{children}</main>
      <footer className="app-footer">
        <span>IA CAMP CI · Yamoussoukro, Côte d’Ivoire</span>
        <Link href="/confidentialite">Confidentialité</Link>
      </footer>
    </div>
  );
}
