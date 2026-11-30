import { getContentCollection } from "@/app/utils/content";
import { baseURL, routes as routesConfig } from "@/app/resources";

export default async function sitemap() {
  const [blogsContent, worksContent] = await Promise.all([
    getContentCollection("blog"),
    getContentCollection("project"),
  ]);

  const blogs = blogsContent.map((post) => ({
    url: `https://${baseURL}/blog/${post.slug}`,
    lastModified: post.metadata.publishedAt,
  }));

  const works = worksContent.map((post) => ({
    url: `https://${baseURL}/projects/${post.slug}`,
    lastModified: post.metadata.publishedAt,
  }));

  const activeRoutes = Object.keys(routesConfig).filter((route) => routesConfig[route]);

  const routes = activeRoutes.map((route) => ({
    url: `https://${baseURL}${route !== "/" ? route : ""}`,
    lastModified: new Date().toISOString().split("T")[0],
  }));

  return [...routes, ...blogs, ...works];
}
