import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { BlogEditor } from "@/components/admin/BlogEditor";
import { loadBlog } from "@/components/admin/loadBlogs";
import { displayDateToIso } from "@/lib/blog-format";
import { storageMode } from "@/lib/admin/store";

export default async function AdminEditBlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await requireAdmin();
  const { slug } = await params;
  const { created } = await searchParams;
  const loaded = await loadBlog(slug);
  if (!loaded) notFound();
  const { post, sha } = loaded;

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Edit post</h1>
          <p className="admin-subtitle">{post.title}</p>
        </div>
        <a href={`/blog/${slug}`} target="_blank" rel="noopener noreferrer" className="admin-btn admin-btn--ghost">
          View on site ↗
        </a>
      </div>
      {created && (
        <div className="admin-notice admin-notice--ok">
          {storageMode() === "github"
            ? "Post published. It will appear on the live site in about 1–2 minutes."
            : "Post saved to local files."}
        </div>
      )}
      <BlogEditor
        initial={{
          originalSlug: slug,
          sha,
          title: post.title ?? "",
          excerpt: post.excerpt ?? "",
          dateIso: displayDateToIso(post.date) || new Date().toISOString().slice(0, 10),
          tags: (post.tags ?? []).join(", "),
          slug,
          pinned: Boolean(post.pinned),
          thumbnail: post.thumbnail ?? "",
          content: post.content,
        }}
      />
    </>
  );
}
