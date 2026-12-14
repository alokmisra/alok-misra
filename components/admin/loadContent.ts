import { CONTENT, type ContentData, type ContentDef } from "@/lib/admin/schemas";
import { readFile } from "@/lib/admin/store";

/** Read a content file for the editor. Returns parsed data + its version sha. */
export async function loadContent(id: ContentDef["id"]): Promise<{ data: ContentData; sha: string | null; error?: string }> {
  const def = CONTENT[id];
  const empty: ContentData = def.sections[0].key === null ? [] : Object.fromEntries(def.sections.map((s) => [s.key, []]));
  try {
    const file = await readFile(def.path);
    if (!file) return { data: empty, sha: null };
    return { data: JSON.parse(file.content) as ContentData, sha: file.sha };
  } catch (err) {
    return { data: empty, sha: null, error: err instanceof Error ? err.message : "Could not load content." };
  }
}
