// Pure markdown + frontmatter helpers for blog posts.
// Shared by the public site (lib/blog.ts) and the admin panel; no Node imports.

export interface BlogPost {
  id: string;
  content: string;
  title?: string;
  excerpt?: string;
  date?: string;
  readTime?: string;
  tags?: string[];
  slug?: string;
  pinned?: boolean;
  thumbnail?: string;
  [key: string]: string | string[] | boolean | undefined;
}

/** Parse a post file. `id` is the file name without ".md". */
export function parseBlogFile(id: string, fileContents: string): BlogPost {
  const normalized = fileContents.replace(/\r\n/g, "\n");

  // Simple manual frontmatter parser
  const parts = normalized.split("---");
  const frontmatterRaw = parts[1] || "";
  const content = parts.slice(2).join("---").trim();

  const metadata: Record<string, string | string[] | boolean> = {};
  frontmatterRaw.split("\n").forEach((line) => {
    const [key, ...valueParts] = line.split(":");
    if (key && valueParts.length > 0) {
      const k = key.trim();
      let v = valueParts.join(":").trim();

      // Remove quotes if present
      if (v.startsWith('"') && v.endsWith('"')) {
        v = v.substring(1, v.length - 1);
      }

      // Handle tags array [ "A", "B" ]
      if (v.startsWith("[") && v.endsWith("]")) {
        metadata[k] = v
          .substring(1, v.length - 1)
          .split(",")
          .map((t) => t.trim().replace(/^"|"$/g, ""))
          .filter(Boolean);
      } else if (v === "true") {
        metadata[k] = true;
      } else if (v === "false") {
        metadata[k] = false;
      } else {
        metadata[k] = v;
      }
    }
  });

  return { id, content, ...metadata };
}

export interface BlogFields {
  title: string;
  excerpt: string;
  date: string; // "December 04, 2024"
  tags: string[];
  slug: string;
  pinned: boolean;
  thumbnail: string;
  content: string;
}

/** Estimate reading time at ~200 words per minute. */
export function estimateReadTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

/** Make a single-line frontmatter value safe for the parser above. */
function oneLine(value: string): string {
  return value.replace(/\s*\n\s*/g, " ").replace(/---/g, "—").trim();
}

/** Serialize a post back into the file format parseBlogFile reads. */
export function serializeBlogFile(f: BlogFields): string {
  const tags = f.tags
    .map((t) => oneLine(t).replace(/[",[\]]/g, ""))
    .filter(Boolean)
    .map((t) => `"${t}"`)
    .join(", ");
  const lines = [
    "---",
    `title: "${oneLine(f.title)}"`,
    `excerpt: "${oneLine(f.excerpt)}"`,
    `date: "${oneLine(f.date)}"`,
    `readTime: "${estimateReadTime(f.content)}"`,
    `tags: [${tags}]`,
    `slug: "${f.slug}"`,
    `pinned: ${f.pinned ? "true" : "false"}`,
  ];
  if (f.thumbnail.trim()) lines.push(`thumbnail: "${oneLine(f.thumbnail)}"`);
  lines.push("---", "", f.content.replace(/\r\n/g, "\n").trim(), "");
  return lines.join("\n");
}

/** "2024-12-04" → "December 04, 2024" (the format existing posts use). */
export function isoToDisplayDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const month = date.toLocaleString("en-US", { month: "long", timeZone: "UTC" });
  return `${month} ${String(d).padStart(2, "0")}, ${y}`;
}

/** "December 04, 2024" → "2024-12-04" for <input type="date">; "" if unparseable. */
export function displayDateToIso(display: string | undefined): string {
  if (!display) return "";
  const t = Date.parse(`${display} UTC`);
  if (Number.isNaN(t)) return "";
  return new Date(t).toISOString().slice(0, 10);
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80)
    .replace(/^-|-$/g, "");
}

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
