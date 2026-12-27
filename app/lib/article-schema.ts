import { ARTICLE_AUTHOR } from "./authors";
import { articleModifiedISO, type ResourceArticle } from "./recursos";

const SITE = "https://micert.cl";

const organization = {
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: "MiCert",
  url: SITE,
  logo: `${SITE}/logo.svg`,
};

function articleAuthorSchema() {
  if (!ARTICLE_AUTHOR) return organization;
  return {
    "@type": "Person",
    name: ARTICLE_AUTHOR.name,
    jobTitle: ARTICLE_AUTHOR.jobTitle,
    ...(ARTICLE_AUTHOR.url ? { url: ARTICLE_AUTHOR.url } : {}),
    ...(ARTICLE_AUTHOR.image
      ? { image: absoluteUrl(ARTICLE_AUTHOR.image) }
      : {}),
    ...(ARTICLE_AUTHOR.sameAs && ARTICLE_AUTHOR.sameAs.length > 0
      ? { sameAs: ARTICLE_AUTHOR.sameAs }
      : {}),
    worksFor: organization,
  };
}

function articleUrl(slug: string) {
  return `${SITE}/recursos/${slug}`;
}

function absoluteUrl(path: string) {
  if (path.startsWith("https://") || path.startsWith("http://")) return path;
  return `${SITE}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildArticleSchema(article: ResourceArticle) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription || article.excerpt,
    datePublished: article.dateISO,
    dateModified: articleModifiedISO(article),
    ...(article.coverImage
      ? { image: absoluteUrl(article.coverImage) }
      : {}),
    author: articleAuthorSchema(),
    publisher: organization,
    mainEntityOfPage: articleUrl(article.slug),
    inLanguage: "es-CL",
  };
}

export function buildArticleBreadcrumbSchema(article: ResourceArticle) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: `${SITE}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Recursos",
        item: `${SITE}/recursos`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: articleUrl(article.slug),
      },
    ],
  };
}
