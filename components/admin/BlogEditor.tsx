"use client";

import { useEffect, useState, useTransition } from "react";
import { deleteBlogAction, saveBlogAction, type BlogInput } from "@/app/admin/actions";
import { estimateReadTime, slugify } from "@/lib/blog-format";

export function BlogEditor({ initial }: { initial: BlogInput }) {
  const isNew = initial.originalSlug === null;
  const [form, setForm] = useState<BlogInput>(initial);
  const [slugTouched, setSlugTouched] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const set = <K extends keyof BlogInput>(key: K, value: BlogInput[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      // Suggest a link name from the title for new posts until it's edited by hand.
      if (key === "title" && isNew && !slugTouched) next.slug = slugify(String(value));
      return next;
    });
    setDirty(true);
    setNotice(null);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      // For new posts the action redirects to the edit page on success.
      setDirty(false);
      const result = await saveBlogAction(form);
      if (!result) return;
      if (!result.ok) {
        setDirty(true);
        setNotice({ kind: "error", text: result.error });
        return;
      }
      setDirty(false);
      setForm((prev) => ({ ...prev, sha: result.sha }));
      setNotice({ kind: "ok", text: result.message });
    });
  };

  const remove = () => {
    if (!form.originalSlug) return;
    if (!window.confirm(`Delete "${form.title}"?\n\nThis removes the post from the website.`)) return;
    startTransition(async () => {
      setDirty(false);
      const result = await deleteBlogAction(form.originalSlug!, form.sha);
      if (result && !result.ok) setNotice({ kind: "error", text: result.error });
    });
  };

  return (
    <form onSubmit={save}>
      {notice && (
        <div className={`admin-notice admin-notice--${notice.kind}`} role="status">
          {notice.text}
        </div>
      )}

      <div className="admin-card" style={{ padding: "28px" }}>
        <div className="admin-form-grid">
          <div className="admin-field admin-field--wide">
            <label htmlFor="b-title" className="admin-label">Title <em>*</em></label>
            <input id="b-title" className="admin-input" value={form.title} onChange={(e) => set("title", e.target.value)} required maxLength={300} />
          </div>

          <div className="admin-field admin-field--wide">
            <label htmlFor="b-excerpt" className="admin-label">Short summary</label>
            <textarea id="b-excerpt" className="admin-input" rows={2} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} maxLength={600} />
            <span className="admin-help">Shown on the blog list under the title.</span>
          </div>

          <div className="admin-field">
            <label htmlFor="b-date" className="admin-label">Publish date <em>*</em></label>
            <input id="b-date" type="date" className="admin-input" value={form.dateIso} onChange={(e) => set("dateIso", e.target.value)} required />
          </div>

          <div className="admin-field">
            <label htmlFor="b-tags" className="admin-label">Tags</label>
            <input id="b-tags" className="admin-input" value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="AI, Algorithms" />
            <span className="admin-help">Separate with commas.</span>
          </div>

          <div className="admin-field">
            <label htmlFor="b-slug" className="admin-label">Link name {isNew && <em>*</em>}</label>
            <input
              id="b-slug"
              className="admin-input"
              value={form.slug}
              disabled={!isNew}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
              }}
              required
            />
            <span className="admin-help">
              {isNew ? `The post will live at /blog/${form.slug || "…"}` : "Can't be changed after publishing, so existing links keep working."}
            </span>
          </div>

          <div className="admin-field">
            <label htmlFor="b-thumb" className="admin-label">Cover image link</label>
            <input id="b-thumb" className="admin-input" value={form.thumbnail} onChange={(e) => set("thumbnail", e.target.value)} placeholder="https://…" />
            <span className="admin-help">Optional. Paste an https:// image address.</span>
          </div>

          <div className="admin-field admin-field--wide">
            <label className="admin-checkbox">
              <input type="checkbox" checked={form.pinned} onChange={(e) => set("pinned", e.target.checked)} />
              Pin this post to the top of the blog
            </label>
          </div>

          <div className="admin-field admin-field--wide">
            <label htmlFor="b-content" className="admin-label">Post <em>*</em></label>
            <textarea
              id="b-content"
              className="admin-input admin-textarea--content"
              value={form.content}
              onChange={(e) => set("content", e.target.value)}
              required
            />
            <span className="admin-help">{estimateReadTime(form.content)} · formatting:</span>
            <ul className="admin-hint-list">
              <li>Leave an empty line between paragraphs</li>
              <li><code>## Heading</code> and <code>### Smaller heading</code> on their own line</li>
              <li><code>- item</code> at the start of each line for a bullet list</li>
              <li><code>**bold text**</code> for bold</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="admin-card admin-savebar">
        <span className="admin-savebar__text">{dirty ? "You have unsaved changes." : isNew ? "Draft not saved yet." : "All changes saved."}</span>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {!isNew && (
            <button type="button" className="admin-btn admin-btn--danger" onClick={remove} disabled={pending}>
              Delete post
            </button>
          )}
          <button type="submit" className="admin-btn" disabled={pending || (!dirty && !isNew)}>
            {pending ? "Publishing…" : isNew ? "Publish post" : "Publish changes"}
          </button>
        </div>
      </div>
    </form>
  );
}
