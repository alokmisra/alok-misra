"use server";

import { redirect } from "next/navigation";
import { attemptLogin, logout, requireAdmin } from "@/lib/admin/auth";
import { CONTENT, sanitizeContent, type ContentDef } from "@/lib/admin/schemas";
import { StoreError, deleteFile, readFile, storageMode, writeFile } from "@/lib/admin/store";
import {
  SLUG_RE,
  isoToDisplayDate,
  serializeBlogFile,
} from "@/lib/blog-format";

export type ActionResult =
  | { ok: true; sha: string | null; message: string }
  | { ok: false; error: string };

function liveNote(): string {
  return storageMode() === "github"
    ? "Saved. The live site updates in about 1–2 minutes."
    : "Saved to local files.";
}

function failure(err: unknown): ActionResult {
  if (err instanceof StoreError || err instanceof Error) return { ok: false, error: err.message };
  return { ok: false, error: "Something went wrong. Please try again." };
}

// ── Auth ─────────────────────────────────────────────────────────────────────

export async function loginAction(
  _prev: { error: string | null },
  formData: FormData
): Promise<{ error: string | null }> {
  const password = String(formData.get("password") ?? "");
  const result = await attemptLogin(password);
  if (!result.ok) return { error: result.error };
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await logout();
  redirect("/admin/login");
}

// ── Structured content (publications, guidance, evaluation groups) ──────────

export async function saveContentAction(
  id: ContentDef["id"],
  data: unknown,
  sha: string | null
): Promise<ActionResult> {
  await requireAdmin();
  const def = CONTENT[id];
  if (!def) return { ok: false, error: "Unknown content type." };
  try {
    const clean = sanitizeContent(def, data);
    const newSha = await writeFile(
      def.path,
      JSON.stringify(clean, null, 2) + "\n",
      `content: update ${def.title.toLowerCase()} (via admin)`,
      sha
    );
    return { ok: true, sha: newSha, message: liveNote() };
  } catch (err) {
    return failure(err);
  }
}

// ── Blog posts ───────────────────────────────────────────────────────────────

export interface BlogInput {
  /** Slug of the post being edited; null when creating */
  originalSlug: string | null;
  sha: string | null;
  title: string;
  excerpt: string;
  dateIso: string;
  tags: string;
  slug: string;
  pinned: boolean;
  thumbnail: string;
  content: string;
}

const blogPath = (slug: string) => `data/blogs/${slug}.md`;

export async function saveBlogAction(input: BlogInput): Promise<ActionResult & { slug?: string }> {
  await requireAdmin();
  let created: string;
  try {
    const slug = (input.originalSlug ?? input.slug).trim();
    if (!SLUG_RE.test(slug)) {
      return { ok: false, error: "Link name may only use lowercase letters, numbers and hyphens." };
    }
    if (input.originalSlug && !SLUG_RE.test(input.originalSlug)) {
      return { ok: false, error: "Invalid post." };
    }
    const title = input.title.trim();
    const content = input.content.trim();
    if (!title) return { ok: false, error: "Title is required." };
    if (!content) return { ok: false, error: "Post content is required." };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dateIso)) return { ok: false, error: "Pick a publish date." };
    if (title.length > 300 || input.excerpt.length > 600) {
      return { ok: false, error: "Title or summary is too long." };
    }
    if (content.length > 200_000) return { ok: false, error: "Post is too long." };
    const thumbnail = input.thumbnail.trim();
    if (thumbnail && !/^https:\/\/[^\s"]+$/.test(thumbnail)) {
      return { ok: false, error: "Cover image must be an https:// link." };
    }

    // Creating: make sure we don't overwrite an existing post.
    if (!input.originalSlug && (await readFile(blogPath(slug)))) {
      return { ok: false, error: "A post with this link name already exists. Choose another." };
    }

    const file = serializeBlogFile({
      title,
      excerpt: input.excerpt.trim(),
      date: isoToDisplayDate(input.dateIso),
      tags: input.tags.split(","),
      slug,
      pinned: input.pinned,
      thumbnail,
      content,
    });

    const newSha = await writeFile(
      blogPath(slug),
      file,
      `content: ${input.originalSlug ? "update" : "add"} blog post "${slug}" (via admin)`,
      input.originalSlug ? input.sha : null
    );
    if (!input.originalSlug) {
      created = slug;
    } else {
      return { ok: true, sha: newSha, slug, message: liveNote() };
    }
  } catch (err) {
    return failure(err);
  }
  // New post: go to its edit page (redirect must be outside try/catch).
  redirect(`/admin/blog/${created}?created=1`);
}

export async function deleteBlogAction(slug: string, sha: string | null): Promise<ActionResult> {
  await requireAdmin();
  if (!SLUG_RE.test(slug)) return { ok: false, error: "Invalid post." };
  try {
    await deleteFile(blogPath(slug), `content: delete blog post "${slug}" (via admin)`, sha);
  } catch (err) {
    return failure(err);
  }
  redirect("/admin/blog?deleted=1");
}
