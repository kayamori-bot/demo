import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* 关闭 Cache Components 实验特性，使用传统动态渲染模型 */
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
