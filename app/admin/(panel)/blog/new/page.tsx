import { requireAdmin } from "@/lib/admin/auth";
import { BlogEditor } from "@/components/admin/BlogEditor";

export default async function AdminNewBlogPage() {
  await requireAdmin();
  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">New post</h1>
          <p className="admin-subtitle">Write a new article for the blog.</p>
        </div>
      </div>
      <BlogEditor
        initial={{
          originalSlug: null,
          sha: null,
          title: "",
          excerpt: "",
          dateIso: new Date().toISOString().slice(0, 10),
          tags: "",
          slug: "",
          pinned: false,
          thumbnail: "",
          content: "",
        }}
      />
    </>
  );
}
