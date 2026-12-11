import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { homeHeroSizes, steakImage } from "./src/assets/steakImage.ts";

export default defineConfig(({ mode }) => {
  const { VITE_API_URL, VITE_SITE_URL } = loadEnv(mode, process.cwd(), "VITE_");
  if (process.env.VERCEL_ENV === "production") {
    const apiUrl = URL.parse(VITE_API_URL || "");
    if (apiUrl?.protocol !== "https:" || apiUrl.pathname.replace(/\/+$/, "") !== "/api" ||
      apiUrl.username || apiUrl.password || apiUrl.search || apiUrl.hash) {
      throw new Error("Configura VITE_API_URL en Vercel con la URL HTTPS de Railway y el sufijo /api.");
    }
  }

  const siteUrl = VITE_SITE_URL ? new URL(VITE_SITE_URL) : null;
  if (siteUrl && siteUrl.protocol !== "https:") {
    throw new Error("VITE_SITE_URL debe ser una URL HTTPS pública.");
  }

  return {
    plugins: [
      react(),
      {
        name: "gastrohub-html",
        transformIndexHtml(html) {
          // All routes share this HTML. Preload the hero only when opening the home page.
          const preload = `<script>
      if (location.pathname === "/") {
        const hero = document.createElement("link");
        hero.rel = "preload";
        hero.as = "image";
        hero.fetchPriority = "high";
        hero.imageSrcset = ${JSON.stringify(steakImage.srcSet)};
        hero.imageSizes = ${JSON.stringify(homeHeroSizes)};
        document.head.append(hero);
      }
    </script>`;
          const pageHtml = html.replace("<!-- home-hero-preload -->", preload);
          if (!siteUrl) return pageHtml;

          const homeUrl = new URL("/", siteUrl).href;
          const imageUrl = new URL(steakImage.src, siteUrl).href;
          return {
            html: pageHtml.replace(`content="${steakImage.src}"`, `content="${imageUrl}"`),
            tags: [
              { tag: "meta", attrs: { property: "og:url", content: homeUrl }, injectTo: "head" },
              { tag: "link", attrs: { rel: "canonical", href: homeUrl }, injectTo: "head" },
            ],
          };
        },
      },
    ],
  };
});
