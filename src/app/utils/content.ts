import "server-only";

import fs from "fs";
import path from "path";
import matter from "gray-matter";


type Team = {
  name: string;
  role: string;
  avatar: string;
  linkedIn: string;
};

type Metadata = {
  title: string;
  publishedAt: string;
  summary: string;
  image?: string;
  images: string[];
  tag?: string;
  team: Team[];
  link?: string;
};

export type Post = {
  metadata: Metadata;
  slug: string;
  content: string;
};

export type ContentKind = "blog" | "project";

type JsonRecord = Record<string, unknown>;

const COLLECTION_PATHS: Record<ContentKind, string[]> = {
  blog: ["src", "app", "blog", "posts"],
  project: ["src", "app", "projects", "content"],
};

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toStringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function splitList(value: string): string[] {
  return value
    .split(/[\n,]/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function toTeam(value: unknown): Team[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry) => {
      if (!isRecord(entry)) {
        return null;
      }

      return {
        name: toStringValue(entry.name),
        role: toStringValue(entry.role),
        avatar: toStringValue(entry.avatar),
        linkedIn: toStringValue(entry.linkedIn),
      };
    })
    .filter((entry): entry is Team => entry !== null);
}

function normalizeMetadata(value: JsonRecord): Metadata {
  const rawTag = value.tag;
  const tag = typeof rawTag === "string"
    ? rawTag.trim()
    : Array.isArray(rawTag)
      ? rawTag.filter((entry): entry is string => typeof entry === "string").join(", ")
      : "";

  return {
    title: toStringValue(value.title),
    publishedAt: toStringValue(value.publishedAt),
    summary: toStringValue(value.summary),
    image: toStringValue(value.image),
    images: Array.isArray(value.images)
      ? toStringArray(value.images)
      : splitList(toStringValue(value.images)),
    tag,
    team: toTeam(value.team),
    link: toStringValue(value.link),
  };
}

function readLocalMDXFile(filePath: string): Post | null {
  if (!fs.existsSync(filePath)) {
    return null;
  }

  const rawContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(rawContent);

  return {
    metadata: normalizeMetadata(isRecord(data) ? data : {}),
    slug: path.basename(filePath, path.extname(filePath)),
    content,
  };
}

function readLocalCollection(kind: ContentKind): Post[] {
  const directory = path.join(process.cwd(), ...COLLECTION_PATHS[kind]);

  if (!fs.existsSync(directory)) {
    return [];
  }

  return fs.readdirSync(directory)
    .filter((file) => path.extname(file) === ".mdx")
    .map((file) => readLocalMDXFile(path.join(directory, file)))
    .filter((post): post is Post => post !== null);
}

export function sortPosts(posts: Post[]): Post[] {
  return [...posts].sort((left, right) => {
    return new Date(right.metadata.publishedAt).getTime() - new Date(left.metadata.publishedAt).getTime();
  });
}

export async function getContentCollection(kind: ContentKind): Promise<Post[]> {
  return sortPosts(readLocalCollection(kind));
}

export async function getContentBySlug(kind: ContentKind, slug: string): Promise<Post | undefined> {
  const posts = await getContentCollection(kind);
  return posts.find((post) => post.slug === slug);
}

export async function getContentSlugs(kind: ContentKind): Promise<string[]> {
  const posts = await getContentCollection(kind);
  return posts.map((post) => post.slug);
}
