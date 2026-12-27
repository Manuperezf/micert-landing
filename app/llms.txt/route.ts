import { MICERT_DESCRIPTION } from "../lib/site-schema";
import {
  RESOURCE_ARTICLES,
  articlesByDateDesc,
  type ResourceTipo,
} from "../lib/recursos";

// llms.txt se arma con la lista de artículos de lib/recursos.ts, así que
// cada artículo nuevo aparece aquí solo, con su descripción.
export const dynamic = "force-static";

const SITE = "https://micert.cl";

const MAIN_PAGES = [
  ["Inicio", "/", "qué es MiCert, para qué sirve y para quién"],
  [
    "Cursos",
    "/cursos",
    "certificados con código único y QR para los cursos de un OTEC, emitidos desde Excel, enviados por correo y verificables en una página pública",
  ],
  [
    "Eventos",
    "/eventos",
    "certificados de asistencia para webinars, charlas y seminarios",
  ],
  [
    "Actividades",
    "/actividades",
    "registro de asistencia con QR y encuesta de satisfacción anónima para clases online y presenciales",
  ],
  [
    "Cotizador gratis",
    "/cotizador",
    "genera cotizaciones de capacitación en PDF, con RUT, validez, IVA exento o afecto y código SENCE; gratis, sin registro y sin guardar datos en servidores",
  ],
  [
    "Planes y precios",
    "/precios",
    "planes Básico, Estándar y Pro, packs adicionales, Actividades y demo sin costo",
  ],
  [
    "Recursos",
    "/recursos",
    "guías sobre certificación digital, SENCE y normativa",
  ],
] as const;

const SECTIONS: { tipo: ResourceTipo; title: string }[] = [
  { tipo: "Producto", title: "Guías de producto" },
  { tipo: "Comparativa", title: "Comparativas" },
  { tipo: "Normativa", title: "Normativa y gestión de una OTEC" },
  { tipo: "Caso", title: "Casos de clientes" },
];

function oneLine(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function buildLlmsTxt() {
  const lines: string[] = [
    "# MiCert",
    "",
    `> ${MICERT_DESCRIPTION}`,
    "",
    "MiCert Digital SpA. Certificados digitales verificables, sin PDF editables ni conocimientos técnicos. No es un LMS: se especializa en la emisión, el diseño y la validación de certificados, y en el registro de asistencia y satisfacción de las clases.",
    "",
    "## Principal",
    "",
    ...MAIN_PAGES.map(
      ([name, path, description]) => `- [${name}](${SITE}${path}): ${description}`,
    ),
  ];

  for (const section of SECTIONS) {
    const articles = articlesByDateDesc(
      RESOURCE_ARTICLES.filter((article) => article.tipo === section.tipo),
    );
    if (articles.length === 0) continue;
    lines.push("", `## ${section.title}`, "");
    if (section.tipo === "Caso") {
      lines.push(
        `- [Casos de clientes](${SITE}/recursos/categoria/caso): cómo certifican sus cursos los OTEC que usan MiCert`,
      );
    }
    for (const article of articles) {
      const description = oneLine(article.metaDescription || article.excerpt);
      lines.push(
        `- [${oneLine(article.title)}](${SITE}/recursos/${article.slug}): ${description}`,
      );
    }
  }

  lines.push(
    "",
    "## Opcional",
    "",
    `- [Política de privacidad](${SITE}/privacidad)`,
    `- [Términos y condiciones](${SITE}/terminos)`,
    "",
  );

  return lines.join("\n");
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
