"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { saveContentAction } from "@/app/admin/actions";
import {
  CONTENT,
  getSectionItems,
  validateItem,
  type ContentData,
  type ContentDef,
  type FieldDef,
  type Item,
  type SectionDef,
} from "@/lib/admin/schemas";

interface Props {
  contentId: ContentDef["id"];
  initialData: ContentData;
  initialSha: string | null;
}

type Editing = { section: number; index: number | "new"; draft: Item; errors: Record<string, string> } | null;

// ── deadline helpers (unix seconds ↔ <input type="datetime-local">) ─────────
function unixToLocalInput(ts: number | string | undefined): string {
  if (typeof ts !== "number" || ts <= 0) return "";
  const d = new Date(ts * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function localInputToUnix(value: string): number {
  if (!value) return 0;
  const t = new Date(value).getTime();
  return Number.isNaN(t) ? 0 : Math.floor(t / 1000);
}

function formatValue(field: FieldDef | undefined, value: string | number | undefined): string {
  if (value === undefined || value === "") return "";
  if (field?.type === "deadline") {
    return typeof value === "number" && value > 0
      ? `Deadline ${new Date(value * 1000).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}`
      : "No deadline";
  }
  return String(value);
}

function emptyItem(section: SectionDef): Item {
  const item: Item = {};
  for (const f of section.fields) {
    item[f.key] = f.type === "deadline" ? 0 : f.options?.[0] ?? "";
  }
  return item;
}

export function ListEditor({ contentId, initialData, initialSha }: Props) {
  const def = CONTENT[contentId];
  const [data, setData] = useState<ContentData>(initialData);
  const [baseline, setBaseline] = useState<ContentData>(initialData);
  const [sha, setSha] = useState<string | null>(initialSha);
  const [dirty, setDirty] = useState(false);
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [queries, setQueries] = useState<Record<number, string>>({});
  const [pending, startTransition] = useTransition();

  // Warn before leaving with unpublished changes.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const sectionItems = (i: number) => getSectionItems(def, data, def.sections[i]);

  const updateSection = (i: number, items: Item[]) => {
    const section = def.sections[i];
    setData((prev) => (section.key === null ? items : { ...(prev as Record<string, Item[]>), [section.key]: items }));
    setDirty(true);
    setNotice(null);
  };

  const startEdit = (section: number, index: number | "new") => {
    const draft = index === "new" ? emptyItem(def.sections[section]) : { ...sectionItems(section)[index] };
    setEditing({ section, index, draft, errors: {} });
  };

  const applyEdit = () => {
    if (!editing) return;
    const section = def.sections[editing.section];
    const errors = validateItem(section.fields, editing.draft);
    if (Object.keys(errors).length) {
      setEditing({ ...editing, errors });
      return;
    }
    const items = [...sectionItems(editing.section)];
    if (editing.index === "new") items.unshift(editing.draft);
    else items[editing.index] = editing.draft;
    updateSection(editing.section, items);
    setEditing(null);
  };

  const remove = (section: number, index: number) => {
    const item = sectionItems(section)[index];
    const name = String(item[def.sections[section].titleField] ?? "this entry");
    if (!window.confirm(`Remove "${name.slice(0, 80)}"?\n\nIt will disappear from the site after you publish.`)) return;
    updateSection(section, sectionItems(section).filter((_, i) => i !== index));
  };

  const move = (section: number, index: number, delta: number) => {
    const items = [...sectionItems(section)];
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    updateSection(section, items);
  };

  const publish = () => {
    startTransition(async () => {
      const result = await saveContentAction(contentId, data, sha);
      if (result.ok) {
        setSha(result.sha);
        setBaseline(data);
        setDirty(false);
        setNotice({ kind: "ok", text: result.message });
      } else {
        setNotice({ kind: "error", text: result.error });
      }
    });
  };

  const discard = () => {
    if (!window.confirm("Discard all unpublished changes?")) return;
    setData(baseline);
    setEditing(null);
    setDirty(false);
    setNotice(null);
  };

  return (
    <>
      {notice && (
        <div className={`admin-notice admin-notice--${notice.kind}`} role="status">
          {notice.text}
        </div>
      )}

      {def.sections.map((section, sIdx) => (
        <Section
          key={section.label}
          section={section}
          sIdx={sIdx}
          items={sectionItems(sIdx)}
          editing={editing?.section === sIdx ? editing : null}
          query={queries[sIdx] ?? ""}
          onQuery={(q) => setQueries((prev) => ({ ...prev, [sIdx]: q }))}
          onAdd={() => startEdit(sIdx, "new")}
          onEdit={(i) => startEdit(sIdx, i)}
          onRemove={(i) => remove(sIdx, i)}
          onMove={(i, d) => move(sIdx, i, d)}
          onDraft={(draft) => editing && setEditing({ ...editing, draft })}
          onApply={applyEdit}
          onCancel={() => setEditing(null)}
          busy={editing !== null}
        />
      ))}

      {dirty && (
        <div className="admin-card admin-savebar">
          <span className="admin-savebar__text">You have unpublished changes.</span>
          <div style={{ display: "flex", gap: "10px" }}>
            <button type="button" className="admin-btn admin-btn--ghost" onClick={discard} disabled={pending}>
              Discard
            </button>
            <button type="button" className="admin-btn" onClick={publish} disabled={pending || editing !== null}>
              {pending ? "Publishing…" : "Publish changes"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ── Section list ─────────────────────────────────────────────────────────────

interface SectionProps {
  section: SectionDef;
  sIdx: number;
  items: Item[];
  editing: Editing;
  query: string;
  onQuery: (q: string) => void;
  onAdd: () => void;
  onEdit: (i: number) => void;
  onRemove: (i: number) => void;
  onMove: (i: number, delta: number) => void;
  onDraft: (draft: Item) => void;
  onApply: () => void;
  onCancel: () => void;
  busy: boolean;
}

function Section(p: SectionProps) {
  const { section, items, editing, query } = p;
  const fieldByKey = useMemo(() => Object.fromEntries(section.fields.map((f) => [f.key, f])), [section]);

  const q = query.trim().toLowerCase();
  const visible = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !q || Object.values(item).some((v) => String(v).toLowerCase().includes(q)));

  const form = editing && (
    <ItemForm
      section={section}
      draft={editing.draft}
      errors={editing.errors}
      isNew={editing.index === "new"}
      onChange={p.onDraft}
      onApply={p.onApply}
      onCancel={p.onCancel}
    />
  );

  return (
    <section className="admin-section">
      <div className="admin-section__head">
        <h2 className="admin-section__title">
          {section.label} <span className="admin-help">({items.length})</span>
        </h2>
        <button type="button" className="admin-btn" onClick={p.onAdd} disabled={p.busy}>
          + Add {section.itemLabel}
        </button>
      </div>

      {items.length > 8 && (
        <input
          type="search"
          className="admin-input admin-search"
          placeholder={`Search ${section.label.toLowerCase()}…`}
          value={query}
          onChange={(e) => p.onQuery(e.target.value)}
        />
      )}

      <ul className="admin-card admin-list">
        {editing?.index === "new" && <li className="admin-row admin-row--editing">{form}</li>}
        {visible.length === 0 && editing?.index !== "new" && (
          <li className="admin-empty">{q ? "No matches." : `No ${section.label.toLowerCase()} yet.`}</li>
        )}
        {visible.map(({ item, index }) =>
          editing?.index === index ? (
            <li key={index} className="admin-row admin-row--editing">{form}</li>
          ) : (
            <li key={index} className="admin-row">
              <div className="admin-row__main">
                <div className="admin-row__title">{String(item[section.titleField] || "(untitled)")}</div>
                <div className="admin-row__sub">
                  {section.subtitleFields
                    .map((k) => formatValue(fieldByKey[k], item[k]))
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </div>
              <div className="admin-row__actions">
                {!q && (
                  <>
                    <button type="button" className="admin-btn admin-btn--ghost admin-btn--sm" onClick={() => p.onMove(index, -1)} disabled={p.busy || index === 0} aria-label="Move up" title="Move up">↑</button>
                    <button type="button" className="admin-btn admin-btn--ghost admin-btn--sm" onClick={() => p.onMove(index, 1)} disabled={p.busy || index === items.length - 1} aria-label="Move down" title="Move down">↓</button>
                  </>
                )}
                <button type="button" className="admin-btn admin-btn--ghost admin-btn--sm" onClick={() => p.onEdit(index)} disabled={p.busy}>Edit</button>
                <button type="button" className="admin-btn admin-btn--danger admin-btn--sm" onClick={() => p.onRemove(index)} disabled={p.busy}>Remove</button>
              </div>
            </li>
          )
        )}
      </ul>
    </section>
  );
}

// ── Item form ────────────────────────────────────────────────────────────────

interface ItemFormProps {
  section: SectionDef;
  draft: Item;
  errors: Record<string, string>;
  isNew: boolean;
  onChange: (draft: Item) => void;
  onApply: () => void;
  onCancel: () => void;
}

function ItemForm({ section, draft, errors, isNew, onChange, onApply, onCancel }: ItemFormProps) {
  const set = (key: string, value: string | number) => onChange({ ...draft, [key]: value });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onApply();
      }}
    >
      <div className="admin-form-grid">
        {section.fields.map((f) => {
          const id = `f-${section.key ?? "root"}-${f.key}`;
          const value = draft[f.key];
          const err = errors[f.key];
          return (
            <div key={f.key} className={`admin-field${f.wide || f.type === "textarea" ? " admin-field--wide" : ""}`}>
              <label htmlFor={id} className="admin-label">
                {f.label} {f.required && <em>*</em>}
              </label>
              {f.type === "textarea" ? (
                <textarea id={id} className="admin-input" rows={3} value={String(value ?? "")} placeholder={f.placeholder} aria-invalid={!!err} onChange={(e) => set(f.key, e.target.value)} />
              ) : f.type === "select" ? (
                <select id={id} className="admin-input" value={String(value ?? "")} aria-invalid={!!err} onChange={(e) => set(f.key, e.target.value)}>
                  {f.options?.map((o) => (
                    <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>
                  ))}
                </select>
              ) : f.type === "deadline" ? (
                <input id={id} type="datetime-local" className="admin-input" value={unixToLocalInput(value)} aria-invalid={!!err} onChange={(e) => set(f.key, localInputToUnix(e.target.value))} />
              ) : (
                <input id={id} type="text" className="admin-input" value={String(value ?? "")} placeholder={f.placeholder} aria-invalid={!!err} onChange={(e) => set(f.key, e.target.value)} />
              )}
              {err ? <span className="admin-error-text">{err}</span> : f.help && <span className="admin-help">{f.help}</span>}
            </div>
          );
        })}
      </div>
      <div className="admin-form-actions">
        <button type="button" className="admin-btn admin-btn--ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="admin-btn">{isNew ? `Add ${section.itemLabel}` : "Done"}</button>
      </div>
    </form>
  );
}
