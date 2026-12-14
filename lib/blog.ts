import fs from "fs";
import path from "path";
import { parseBlogFile, type BlogPost } from "./blog-format";

export type { BlogPost };

const blogsDirectory = path.join(process.cwd(), "data/blogs");

export function getSortedBlogsData(): BlogPost[] {
  if (!fs.existsSync(blogsDirectory)) {
    return [];
  }

  const allBlogsData = fs
    .readdirSync(blogsDirectory)
    .filter((f) => f.endsWith(".md"))
    .map((fileName) =>
      parseBlogFile(
        fileName.replace(/\.md$/, ""),
        fs.readFileSync(path.join(blogsDirectory, fileName), "utf8")
      )
    );

  // Newest first
  return allBlogsData.sort(
    (a, b) => new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime()
  );
}
