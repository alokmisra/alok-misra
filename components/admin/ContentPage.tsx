import { requireAdmin } from "@/lib/admin/auth";
import { CONTENT, type ContentDef } from "@/lib/admin/schemas";
import { ListEditor } from "./ListEditor";
import { loadContent } from "./loadContent";

/** Shared server page for the JSON-backed content types. */
export async function ContentPage({ id, intro }: { id: ContentDef["id"]; intro?: React.ReactNode }) {
  await requireAdmin();
  const def = CONTENT[id];
  const { data, sha, error } = await loadContent(id);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">{def.title}</h1>
          <p className="admin-subtitle">{def.description}</p>
        </div>
        <a href={def.publicPath} target="_blank" rel="noopener noreferrer" className="admin-btn admin-btn--ghost">
          View on site ↗
        </a>
      </div>
      {intro}
      {error ? (
        <div className="admin-notice admin-notice--error">{error}</div>
      ) : (
        <ListEditor contentId={id} initialData={data} initialSha={sha} />
      )}
    </>
  );
}
