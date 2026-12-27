// Autor con nombre de los artículos de Recursos.
//
// Mientras ARTICLE_AUTHOR sea null, los artículos siguen firmados por la
// organización (MiCert) en los datos estructurados y sin firma visible.
// Al completarlo, todos los artículos, también los nuevos, pasan a mostrar
// «Por <nombre>, <cargo>» y a declarar una Person como autor en el schema.
export type ArticleAuthor = {
  name: string;
  jobTitle: string;
  // Perfil público de la persona (por ejemplo, LinkedIn).
  url?: string;
  // Foto en /public, por ejemplo "/equipo/nombre.jpg".
  image?: string;
  sameAs?: string[];
};

export const ARTICLE_AUTHOR: ArticleAuthor | null = {
  name: "Manuel Pérez Farías",
  jobTitle: "Cofundador de MiCert",
  url: "https://www.linkedin.com/in/manuperezfarias",
  sameAs: ["https://www.linkedin.com/in/manuperezfarias"],
};
