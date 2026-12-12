import Link from "next/link";

type AdminTabsProps = {
  current: "tableau" | "adhesions" | "opportunites";
};

export default function AdminTabs({ current }: AdminTabsProps) {
  return (
    <nav className="admin-tabs" aria-label="Sections de l’administration">
      <Link aria-current={current === "tableau" ? "page" : undefined} href="/admin">
        Tableau de bord
      </Link>
      <Link aria-current={current === "adhesions" ? "page" : undefined} href="/admin/adhesions">
        Adhésions
      </Link>
      <Link
        aria-current={current === "opportunites" ? "page" : undefined}
        href="/admin/opportunites"
      >
        Opportunités
      </Link>
    </nav>
  );
}
