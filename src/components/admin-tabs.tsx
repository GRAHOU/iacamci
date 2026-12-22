import Link from "next/link";

type AdminSection =
  | "tableau"
  | "adhesions"
  | "membres"
  | "categories"
  | "formations"
  | "actualites"
  | "messages"
  | "opportunites"
  | "equipe";

type AdminTabsProps = {
  current: AdminSection;
};

const tabs: { key: AdminSection; href: string; label: string }[] = [
  { key: "tableau", href: "/admin", label: "Tableau de bord" },
  { key: "adhesions", href: "/admin/adhesions", label: "Adhésions" },
  { key: "membres", href: "/admin/membres", label: "Membres" },
  { key: "categories", href: "/admin/categories", label: "Catégories" },
  { key: "formations", href: "/admin/formations", label: "Sessions" },
  { key: "actualites", href: "/admin/actualites", label: "Actualités" },
  { key: "messages", href: "/admin/messages", label: "Messages" },
  { key: "opportunites", href: "/admin/opportunites", label: "Opportunités" },
  { key: "equipe", href: "/admin/equipe", label: "Équipe" },
];

export default function AdminTabs({ current }: AdminTabsProps) {
  return (
    <nav className="admin-tabs" aria-label="Sections de l’administration">
      {tabs.map((tab) => (
        <Link aria-current={current === tab.key ? "page" : undefined} href={tab.href} key={tab.key}>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
