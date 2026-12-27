import type { ReactNode } from "react";
import { ARTICLE_AUTHOR } from "../lib/authors";
import type { ResourceArticle } from "../lib/recursos";

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

function formatISODate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} de ${MONTHS[month - 1]} de ${year}`;
}

// Firma «Por <nombre>, <cargo>» cuando hay un autor con nombre en
// lib/authors.ts. Sin autor configurado no muestra nada.
export function ArticleAuthorName({ separator }: { separator?: ReactNode }) {
  if (!ARTICLE_AUTHOR) return null;
  return (
    <>
      {separator}
      <span className="article-byline-author">
        Por {ARTICLE_AUTHOR.name},{" "}
        {ARTICLE_AUTHOR.jobTitle.charAt(0).toLowerCase() +
          ARTICLE_AUTHOR.jobTitle.slice(1)}
      </span>
    </>
  );
}

// «Actualizado el …» solo si el artículo se revisó después de publicarse.
export function ArticleUpdated({
  article,
  separator,
}: {
  article: ResourceArticle;
  separator?: ReactNode;
}) {
  if (!article.updatedISO || article.updatedISO === article.dateISO) {
    return null;
  }
  return (
    <>
      {separator}
      <span>
        Actualizado el{" "}
        <time dateTime={article.updatedISO}>
          {formatISODate(article.updatedISO)}
        </time>
      </span>
    </>
  );
}
