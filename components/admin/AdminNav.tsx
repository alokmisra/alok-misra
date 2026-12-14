"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/admin/actions";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/publications", label: "Publications" },
  { href: "/admin/guidance", label: "Guidance" },
  { href: "/admin/blog", label: "Blog" },
  { href: "/admin/evaluation", label: "Evaluation" },
];

export function AdminNav({ siteUrl }: { siteUrl: string }) {
  const pathname = usePathname();
  const current = pathname;

  return (
    <nav className="admin-nav" aria-label="Admin navigation">
      {LINKS.map((l) => {
        const active = l.href === "/admin" ? current === "/admin" : current.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} className={active ? "active" : undefined}>
            {l.label}
          </Link>
        );
      })}
      <a href={siteUrl} target="_blank" rel="noopener noreferrer">View site ↗</a>
      <form action={logoutAction}>
        <button type="submit">Sign out</button>
      </form>
    </nav>
  );
}
