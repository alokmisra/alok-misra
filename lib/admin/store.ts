// Content storage for the admin panel.
//
//  • Production (GITHUB_TOKEN set): reads/writes files in the GitHub repo via the
//    Contents API. Each save is a commit, and Vercel redeploys the site from it.
//  • Local development (no GITHUB_TOKEN): reads/writes the working tree directly,
//    so the dev server hot-reloads the change. Disabled in production builds.
//
// Paths are repo-relative, e.g. "data/content/publications.json".

import { promises as fs } from "fs";
import path from "path";

export interface StoredFile {
  content: string;
  /** Git blob sha in GitHub mode; used to detect concurrent edits. Null in local mode. */
  sha: string | null;
}

export class StoreError extends Error {}

/** Only these locations may ever be written by the admin panel. */
const WRITABLE = [/^data\/content\/[a-z0-9-]+\.json$/, /^data\/blogs\/[a-z0-9-]+\.md$/];

function assertWritable(filePath: string) {
  if (!WRITABLE.some((re) => re.test(filePath))) {
    throw new StoreError(`Refusing to write outside content folders: ${filePath}`);
  }
}

function githubConfig() {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO; // "owner/name"
  const branch = process.env.GITHUB_BRANCH || "main";
  if (!token) return null;
  if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    throw new StoreError("GITHUB_REPO must be set as owner/name.");
  }
  return { token, repo, branch };
}

export function storageMode(): "github" | "local" | "unconfigured" {
  if (process.env.GITHUB_TOKEN) return "github";
  return process.env.NODE_ENV === "production" ? "unconfigured" : "local";
}

function requireMode() {
  const mode = storageMode();
  if (mode === "unconfigured") {
    throw new StoreError("Saving is not configured: set GITHUB_TOKEN and GITHUB_REPO on the server.");
  }
  return mode;
}

async function gh(pathname: string, init: RequestInit = {}) {
  const cfg = githubConfig()!;
  const res = await fetch(`https://api.github.com/repos/${cfg.repo}${pathname}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${cfg.token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.headers ?? {}),
    },
  });
  return res;
}

async function ghError(res: Response, action: string): Promise<never> {
  if (res.status === 409 || res.status === 422) {
    throw new StoreError(
      "This content was changed elsewhere since you opened it. Reload the page and apply your edit again."
    );
  }
  if (res.status === 401 || res.status === 403) {
    throw new StoreError("GitHub rejected the access token. Check GITHUB_TOKEN permissions.");
  }
  let detail = "";
  try {
    detail = ((await res.json()) as { message?: string }).message ?? "";
  } catch {
    /* ignore */
  }
  throw new StoreError(`GitHub ${action} failed (${res.status}) ${detail}`.trim());
}

const localPath = (p: string) => path.join(process.cwd(), p);

export async function readFile(filePath: string): Promise<StoredFile | null> {
  if (requireMode() === "local") {
    try {
      return { content: await fs.readFile(localPath(filePath), "utf8"), sha: null };
    } catch {
      return null;
    }
  }
  const cfg = githubConfig()!;
  const res = await gh(`/contents/${filePath}?ref=${encodeURIComponent(cfg.branch)}`);
  if (res.status === 404) return null;
  if (!res.ok) await ghError(res, "read");
  const json = (await res.json()) as { content: string; sha: string };
  return { content: Buffer.from(json.content, "base64").toString("utf8"), sha: json.sha };
}

/** List file names (not paths) in a directory. */
export async function listDir(dirPath: string): Promise<string[]> {
  if (requireMode() === "local") {
    try {
      return await fs.readdir(localPath(dirPath));
    } catch {
      return [];
    }
  }
  const cfg = githubConfig()!;
  const res = await gh(`/contents/${dirPath}?ref=${encodeURIComponent(cfg.branch)}`);
  if (res.status === 404) return [];
  if (!res.ok) await ghError(res, "list");
  const items = (await res.json()) as { name: string; type: string }[];
  return items.filter((i) => i.type === "file").map((i) => i.name);
}

/**
 * Create or update a file. Pass the sha you read (or null for a new file);
 * GitHub rejects the write if the file changed in between.
 * Returns the new sha.
 */
export async function writeFile(
  filePath: string,
  content: string,
  message: string,
  sha: string | null
): Promise<string | null> {
  assertWritable(filePath);
  if (requireMode() === "local") {
    await fs.mkdir(path.dirname(localPath(filePath)), { recursive: true });
    await fs.writeFile(localPath(filePath), content, "utf8");
    return null;
  }
  const cfg = githubConfig()!;
  const res = await gh(`/contents/${filePath}`, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: Buffer.from(content, "utf8").toString("base64"),
      branch: cfg.branch,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!res.ok) await ghError(res, "save");
  const json = (await res.json()) as { content: { sha: string } };
  return json.content.sha;
}

export async function deleteFile(filePath: string, message: string, sha: string | null): Promise<void> {
  assertWritable(filePath);
  if (requireMode() === "local") {
    await fs.unlink(localPath(filePath));
    return;
  }
  if (!sha) throw new StoreError("Missing file version; reload and try again.");
  const cfg = githubConfig()!;
  const res = await gh(`/contents/${filePath}`, {
    method: "DELETE",
    body: JSON.stringify({ message, sha, branch: cfg.branch }),
  });
  if (!res.ok) await ghError(res, "delete");
}
