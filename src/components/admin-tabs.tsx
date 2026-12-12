import Link from "next/link";

type AdminTabsProps = {
  current: "adhesions" | "opportunites";
};

export default function AdminTabs({ current }: AdminTabsProps) {
  return (
    <nav className="admin-tabs" aria-label="Sections de l’administration">
      <Link aria-current={current === "adhesions" ? "page" : undefined} href="/admin">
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
