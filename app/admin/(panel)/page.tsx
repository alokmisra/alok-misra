import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { CONTENT, getSectionItems } from "@/lib/admin/schemas";
import { loadContent } from "@/components/admin/loadContent";
import { loadBlogList } from "@/components/admin/loadBlogs";

export default async function AdminDashboardPage() {
  await requireAdmin();

  const [pubs, guidance, groups, blogs] = await Promise.all([
    loadContent("publications"),
    loadContent("guidance"),
    loadContent("evaluation"),
    loadBlogList(),
  ]);

  const count = (id: keyof typeof CONTENT, data: Awaited<ReturnType<typeof loadContent>>["data"]) =>
    CONTENT[id].sections.reduce((n, s) => n + getSectionItems(CONTENT[id], data, s).length, 0);

  const tiles = [
    { href: "/admin/publications", title: "Publications", count: count("publications", pubs.data), desc: "Add a new paper, fix a DOI or remove an entry." },
    { href: "/admin/guidance", title: "Guidance", count: count("guidance", guidance.data), desc: "Ph.D. scholars and M.Tech students supervised." },
    { href: "/admin/blog", title: "Blog", count: blogs.posts.length, desc: "Write, edit or pin blog posts." },
    { href: "/admin/evaluation", title: "Evaluation", count: count("evaluation", groups.data), desc: "Course groups shown on the submission portal." },
  ];

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Welcome back</h1>
          <p className="admin-subtitle">Choose what you&rsquo;d like to update. Changes go live a minute or two after you publish.</p>
        </div>
      </div>

      <div className="admin-tiles">
        {tiles.map((t) => (
          <Link key={t.href} href={t.href} className="admin-card admin-tile">
            <span className="admin-tile__count">{t.count}</span>
            <span className="admin-tile__title">{t.title}</span>
            <span className="admin-tile__desc">{t.desc}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
