import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { loadBlogList } from "@/components/admin/loadBlogs";

export default async function AdminBlogListPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  await requireAdmin();
  const { deleted } = await searchParams;
  const { posts, error } = await loadBlogList();

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Blog</h1>
          <p className="admin-subtitle">Articles and research insights.</p>
        </div>
        <Link href="/admin/blog/new" className="admin-btn">+ New post</Link>
      </div>

      {deleted && <div className="admin-notice admin-notice--ok">Post deleted.</div>}
      {error && <div className="admin-notice admin-notice--error">{error}</div>}

      <ul className="admin-card admin-list">
        {posts.length === 0 && !error && <li className="admin-empty">No posts yet.</li>}
        {posts.map((post) => (
          <li key={post.id} className="admin-row">
            <div className="admin-row__main">
              <div className="admin-row__title">
                {post.title || post.id}
                {post.pinned && <span className="admin-tag">Pinned</span>}
              </div>
              <div className="admin-row__sub">
                {[post.date, post.readTime, post.tags?.join(", ")].filter(Boolean).join(" · ")}
              </div>
            </div>
            <div className="admin-row__actions">
              <a href={`/blog/${post.id}`} target="_blank" rel="noopener noreferrer" className="admin-btn admin-btn--ghost admin-btn--sm">View ↗</a>
              <Link href={`/admin/blog/${post.id}`} className="admin-btn admin-btn--ghost admin-btn--sm">Edit</Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
