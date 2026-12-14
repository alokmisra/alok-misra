// Field definitions for the editable content files.
// Shared by the admin forms (client) and server-side validation, so keep it
// free of Node/React imports.

export type FieldType = "text" | "textarea" | "select" | "deadline";

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: readonly string[];
  placeholder?: string;
  help?: string;
  /** Regex the (trimmed) value must match */
  pattern?: RegExp;
  patternMessage?: string;
  /** Show this field across the full width of the form */
  wide?: boolean;
}

export interface SectionDef {
  /** Key of the array inside the JSON object, or null when the file is the array itself */
  key: string | null;
  label: string;
  itemLabel: string;
  fields: readonly FieldDef[];
  /** Which field to show as the row title in the list */
  titleField: string;
  /** Which fields to show as the muted subtitle */
  subtitleFields: readonly string[];
}

export interface ContentDef {
  id: "publications" | "guidance" | "evaluation";
  title: string;
  description: string;
  path: string;
  /** Where to see it on the public site */
  publicPath: string;
  sections: readonly SectionDef[];
}

const YEAR = /^\d{4}$/;

export const CONTENT: Record<ContentDef["id"], ContentDef> = {
  publications: {
    id: "publications",
    title: "Publications",
    description: "Journal articles, conference papers and book chapters.",
    path: "data/content/publications.json",
    publicPath: "/publications",
    sections: [
      {
        key: null,
        label: "Publications",
        itemLabel: "publication",
        titleField: "title",
        subtitleFields: ["year", "journal"],
        fields: [
          { key: "title", label: "Title", type: "text", required: true, wide: true },
          { key: "journal", label: "Journal / Conference / Book", type: "text", required: true, wide: true },
          { key: "year", label: "Year", type: "text", required: true, pattern: YEAR, patternMessage: "Use a 4-digit year, e.g. 2025", placeholder: "2025" },
          { key: "type", label: "Type", type: "select", required: true, options: ["Journal article", "Conference paper", "Book chapter"] },
          { key: "doi", label: "DOI", type: "text", placeholder: "10.1016/j.example.2025.01.001", help: "Only the DOI, without https://doi.org/", wide: true },
          { key: "contributors", label: "Authors", type: "textarea", placeholder: "Surname, A.; Misra, A.; …", help: "Separate authors with semicolons", wide: true },
        ],
      },
    ],
  },
  guidance: {
    id: "guidance",
    title: "Guidance",
    description: "Ph.D. scholars and M.Tech students supervised.",
    path: "data/content/guidance.json",
    publicPath: "/guidance",
    sections: [
      {
        key: "phd",
        label: "Ph.D. Scholars",
        itemLabel: "Ph.D. scholar",
        titleField: "name",
        subtitleFields: ["status", "year"],
        fields: [
          { key: "name", label: "Scholar name", type: "text", required: true, placeholder: "Dr. First Last" },
          { key: "status", label: "Status", type: "select", required: true, options: ["ongoing", "completed"] },
          { key: "topic", label: "Thesis topic", type: "textarea", required: true, wide: true },
          { key: "year", label: "Year label", type: "text", required: true, placeholder: "Registered 2024 / Graduated 2025" },
          { key: "institution", label: "Institution", type: "text", required: true, placeholder: "Lovely Professional University" },
        ],
      },
      {
        key: "mtech",
        label: "M.Tech Students",
        itemLabel: "M.Tech student",
        titleField: "name",
        subtitleFields: ["year", "institution"],
        fields: [
          { key: "name", label: "Student name", type: "text", required: true },
          { key: "year", label: "Year", type: "text", required: true, pattern: YEAR, patternMessage: "Use a 4-digit year, e.g. 2025" },
          { key: "topic", label: "Dissertation topic", type: "textarea", required: true, wide: true },
          { key: "institution", label: "Institution", type: "text", required: true, placeholder: "Lovely Professional University" },
        ],
      },
    ],
  },
  evaluation: {
    id: "evaluation",
    title: "Evaluation Groups",
    description: "Course groups shown on the evaluation portal.",
    path: "data/content/evaluation-groups.json",
    publicPath: "/evaluation",
    sections: [
      {
        key: null,
        label: "Evaluation Groups",
        itemLabel: "group",
        titleField: "fallbackName",
        subtitleFields: ["fallbackExpiresAt"],
        fields: [
          {
            key: "fallbackName",
            label: "Group name",
            type: "text",
            required: true,
            placeholder: "DB_CSE332",
            pattern: /^[A-Za-z0-9_-]+$/,
            patternMessage: "Letters, numbers, - and _ only (it is used in the link)",
            help: "Must match the group name in the DiaLabs evaluator",
          },
          {
            key: "fallbackExpiresAt",
            label: "Deadline",
            type: "deadline",
            help: "Used only if the evaluator can't be reached. Leave empty for no deadline.",
          },
          {
            key: "token",
            label: "Group access token",
            type: "text",
            required: true,
            wide: true,
            placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
            pattern: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
            patternMessage: "Paste the token issued by the DiaLabs evaluator (UUID format)",
          },
        ],
      },
    ],
  },
};

export type Item = Record<string, string | number>;
export type ContentData = Item[] | Record<string, Item[]>;

const MAX_LEN = 2000;
const MAX_ITEMS = 1000;

export function getSectionItems(def: ContentDef, data: ContentData, section: SectionDef): Item[] {
  if (section.key === null) return Array.isArray(data) ? data : [];
  return Array.isArray(data) ? [] : data[section.key] ?? [];
}

/** Validate one item; returns a map of field key → error message. */
export function validateItem(fields: readonly FieldDef[], item: Item): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const f of fields) {
    const raw = item[f.key];
    if (f.type === "deadline") {
      if (raw !== undefined && raw !== "" && (typeof raw !== "number" || !Number.isInteger(raw) || raw < 0)) {
        errors[f.key] = "Invalid date";
      }
      continue;
    }
    const value = typeof raw === "string" ? raw.trim() : "";
    if (f.required && !value) errors[f.key] = "Required";
    else if (value.length > MAX_LEN) errors[f.key] = `Keep it under ${MAX_LEN} characters`;
    else if (value && f.pattern && !f.pattern.test(value)) errors[f.key] = f.patternMessage ?? "Invalid format";
    else if (value && f.options && !f.options.includes(value)) errors[f.key] = "Pick one of the options";
  }
  return errors;
}

/**
 * Server-side: check the whole payload and rebuild it with only known fields,
 * so nothing unexpected can be written to the repo.
 */
export function sanitizeContent(def: ContentDef, input: unknown): ContentData {
  const clean = (section: SectionDef, list: unknown): Item[] => {
    if (!Array.isArray(list)) throw new Error(`${section.label}: expected a list`);
    if (list.length > MAX_ITEMS) throw new Error(`${section.label}: too many entries`);
    return list.map((raw, idx) => {
      if (!raw || typeof raw !== "object") throw new Error(`${section.label} #${idx + 1}: invalid entry`);
      const src = raw as Record<string, unknown>;
      const item: Item = {};
      for (const f of section.fields) {
        const v = src[f.key];
        if (f.type === "deadline") item[f.key] = typeof v === "number" ? v : 0;
        else if (typeof v === "string" && v.trim()) item[f.key] = v.trim();
        else if (f.required) item[f.key] = "";
      }
      const errors = validateItem(section.fields, item);
      const first = Object.entries(errors)[0];
      if (first) {
        const label = section.fields.find((f) => f.key === first[0])?.label ?? first[0];
        throw new Error(`${section.label} #${idx + 1} – ${label}: ${first[1]}`);
      }
      return item;
    });
  };

  if (def.sections.length === 1 && def.sections[0].key === null) {
    return clean(def.sections[0], input);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid data");
  const out: Record<string, Item[]> = {};
  for (const s of def.sections) out[s.key!] = clean(s, (input as Record<string, unknown>)[s.key!]);
  return out;
}
