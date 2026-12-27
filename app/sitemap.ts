import type { MetadataRoute } from "next";
import {
  RESOURCE_ARTICLES,
  articleModifiedISO,
  getCategoryArticles,
  getFilterCategories,
  getGeneralArticles,
  pageCountFor,
  slicePage,
  type ResourceArticle,
} from "./lib/recursos";

// Última vez que cambió el contenido de cada página fija (AAAA-MM-DD).
// Al cambiar el texto o las secciones de una página, actualiza su fecha aquí
// para que Google sepa que tiene que volver a leerla.
const PAGE_UPDATED = {
  inicio: "2026-12-27",
  precios: "2026-11-13",
  cursos: "2026-12-27",
  eventos: "2026-12-27",
  actividades: "2026-12-27",
  cotizador: "2026-12-11",
} as const;

function newestModifiedISO(articles: ResourceArticle[]) {
  return articles.map(articleModifiedISO).sort().at(-1);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const generalArticles = getGeneralArticles();
  // Recursos cambia cada vez que se publica o actualiza un artículo.
  const recursosUpdated = newestModifiedISO(RESOURCE_ARTICLES);
  const generalPages = pageCountFor(generalArticles.length);

  const listingPages: MetadataRoute.Sitemap = [];
  for (let page = 2; page <= generalPages; page += 1) {
    const articles = slicePage(generalArticles, page);
    const newest = newestModifiedISO(articles);
    if (!newest) continue;
    listingPages.push({
      url: `https://micert.cl/recursos/pagina/${page}`,
      lastModified: new Date(newest),
      priority: 0.5,
    });
  }

  for (const category of getFilterCategories()) {
    const articles = getCategoryArticles(category.slug);
    const pages = pageCountFor(articles.length);
    for (let page = 1; page <= pages; page += 1) {
      const slice = slicePage(articles, page);
      const newest = newestModifiedISO(slice);
      if (!newest) continue;
      const path =
        page === 1
          ? `/recursos/categoria/${category.slug}`
          : `/recursos/categoria/${category.slug}/pagina/${page}`;
      listingPages.push({
        url: `https://micert.cl${path}`,
        lastModified: new Date(newest),
        priority: 0.5,
      });
    }
  }

  return [
    {
      url: "https://micert.cl/",
      lastModified: new Date(PAGE_UPDATED.inicio),
      priority: 1.0,
    },
    {
      url: "https://micert.cl/precios",
      lastModified: new Date(PAGE_UPDATED.precios),
      priority: 0.9,
    },
    {
      url: "https://micert.cl/cursos",
      lastModified: new Date(PAGE_UPDATED.cursos),
      priority: 0.9,
    },
    {
      url: "https://micert.cl/eventos",
      lastModified: new Date(PAGE_UPDATED.eventos),
      priority: 0.8,
    },
    {
      url: "https://micert.cl/actividades",
      lastModified: new Date(PAGE_UPDATED.actividades),
      priority: 0.8,
    },
    {
      url: "https://micert.cl/cotizador",
      lastModified: new Date(PAGE_UPDATED.cotizador),
      priority: 0.8,
    },
    {
      url: "https://micert.cl/recursos",
      lastModified: recursosUpdated ? new Date(recursosUpdated) : undefined,
      priority: 0.85,
    },
    ...listingPages,
    ...RESOURCE_ARTICLES.map((article) => ({
      url: `https://micert.cl/recursos/${article.slug}`,
      lastModified: new Date(articleModifiedISO(article)),
      priority: 0.7,
    })),
  ];
}
