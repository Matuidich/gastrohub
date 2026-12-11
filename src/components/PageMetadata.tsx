import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { steakImage } from "../assets/steakImage";

const pages: Record<string, { title: string; description: string }> = {
  "/": {
    title: "GastroHub | Cocina para compartir",
    description: "Descubre la carta de inspiración boliviana de GastroHub. Consulta los platos, sus ingredientes, precios en bolivianos y disponibilidad.",
  },
  "/menu": { title: "Menú | GastroHub", description: "Explora los platos, sus ingredientes, precios en bolivianos y disponibilidad." },
  "/login": { title: "Iniciar sesión | GastroHub", description: "Ingresa a GastroHub para consultar el menú y los pedidos." },
  "/pedidos": { title: "Pedidos | GastroHub", description: "Consulta el detalle y el estado de los pedidos por mesa." },
  "/admin": { title: "Gestión de platos | GastroHub", description: "Administra los platos y la disponibilidad de la carta GastroHub." },
  "/admin/categorias": { title: "Categorías | GastroHub", description: "Administra las categorías de la carta GastroHub." },
};

export default function PageMetadata() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";

  useEffect(() => {
    const { title, description } = Object.hasOwn(pages, path) ? pages[path] : {
      title: "Página no encontrada | GastroHub", description: "Vuelve a la portada de GastroHub.",
    };
    const url = new URL(import.meta.env.VITE_SITE_URL || window.location.origin);
    const pageUrl = new URL(url.origin);
    pageUrl.pathname = path;
    const home = path === "/";

    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:image"]')?.setAttribute("content", new URL(steakImage.src, url).href);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", home ? "index, follow" : "noindex, follow");

    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]') ?? document.createElement("meta");
    ogUrl.setAttribute("property", "og:url");
    ogUrl.content = pageUrl.href;
    if (!ogUrl.isConnected) document.head.append(ogUrl);

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (home) {
      const link = canonical ?? document.createElement("link");
      link.rel = "canonical";
      link.href = pageUrl.href;
      if (!link.isConnected) document.head.append(link);
    } else {
      canonical?.remove();
    }
  }, [path]);

  return null;
}
