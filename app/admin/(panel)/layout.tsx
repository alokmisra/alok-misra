import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { storageMode } from "@/lib/admin/store";
import { professor } from "@/data/portfolio";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const mode = storageMode();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "/";

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-header__inner">
          <Link href="/admin" className="admin-brand">
            <span>Site Admin</span>
            {professor.name}
          </Link>
          <AdminNav siteUrl={siteUrl} />
        </div>
      </header>
      <main className="admin-main">
        {mode === "local" && (
          <div className="admin-notice admin-notice--info">
            Local mode: saves write straight to the files in this folder. On the live site, saves are
            published through GitHub.
          </div>
        )}
        {mode === "unconfigured" && (
          <div className="admin-notice admin-notice--error">
            Saving is not configured. Set <strong>GITHUB_TOKEN</strong> and <strong>GITHUB_REPO</strong> in
            the server environment.
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
