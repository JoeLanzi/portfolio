import mdx from "@next/mdx";

const withMDX = mdx({
  extension: /\.mdx?$/,
  options: {},
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  transpilePackages: ["next-mdx-remote"],
  outputFileTracingIncludes: {
    "/api/routes/stream-response": [
      "src/app/blog/posts/**/*",
      "src/app/projects/content/**/*",
      "public/**/*",
    ],
  },
  outputFileTracingExcludes: {
    "/**": [
      ".git/**/*",
      ".next/cache/**/*",
      "public/**/*.{avif,bmp,gif,ico,jpeg,jpg,png,svg,tif,tiff,webp,mp4,webm,mov,mp3,wav,flac,pdf}",
    ],
  },
};

export default withMDX(nextConfig);
