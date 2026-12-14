import { parseBlogFile, type BlogPost } from "@/lib/blog-format";
import { listDir, readFile } from "@/lib/admin/store";

export async function loadBlogList(): Promise<{ posts: BlogPost[]; error?: string }> {
  try {
    const names = (await listDir("data/blogs")).filter((n) => /^[a-z0-9-]+\.md$/.test(n));
    const posts = await Promise.all(
      names.map(async (name) => {
        const file = await readFile(`data/blogs/${name}`);
        return parseBlogFile(name.replace(/\.md$/, ""), file?.content ?? "");
      })
    );
    posts.sort((a, b) => new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime());
    return { posts };
  } catch (err) {
    return { posts: [], error: err instanceof Error ? err.message : "Could not load posts." };
  }
}

export async function loadBlog(slug: string): Promise<{ post: BlogPost; sha: string | null } | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = await readFile(`data/blogs/${slug}.md`);
  if (!file) return null;
  return { post: parseBlogFile(slug, file.content), sha: file.sha };
}
