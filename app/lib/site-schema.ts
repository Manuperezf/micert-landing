import { PLANS } from "./plans";

const SITE = "https://micert.cl";

export const ORGANIZATION_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;

// Misma frase con la que se describe MiCert en llms.txt, para que buscadores
// e IA asocien siempre la marca con lo mismo.
export const MICERT_DESCRIPTION =
  "Plataforma chilena para emitir, distribuir y validar certificados digitales con QR para OTEC (Organismos Técnicos de Capacitación). Emisión masiva desde Excel, editor visual, validación pública y trazabilidad para auditorías SENCE.";

export const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: "MiCert",
  legalName: "MiCert Digital SpA",
  url: SITE,
  logo: `${SITE}/logo.svg`,
  description: MICERT_DESCRIPTION,
  email: "hola@micert.cl",
  telephone: "+56950686974",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Antonio Bellet 193, oficina 1210",
    addressLocality: "Providencia",
    addressRegion: "Región Metropolitana",
    addressCountry: "CL",
  },
  sameAs: [
    "https://www.linkedin.com/company/micert/",
    "https://www.instagram.com/micert_chile/",
  ],
};

export const WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: "MiCert",
  url: `${SITE}/`,
  inLanguage: "es-CL",
  description: MICERT_DESCRIPTION,
  publisher: { "@id": ORGANIZATION_ID },
};

type SoftwareSchemaInput = {
  path: string;
  description: string;
  featureList: string[];
};

// SoftwareApplication con los planes reales de lib/plans.ts. Sin
// calificaciones ni reseñas: solo se agregan cuando existan de verdad.
export function buildSoftwareSchema({
  path,
  description,
  featureList,
}: SoftwareSchemaInput) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "MiCert",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: `${SITE}${path}`,
    inLanguage: "es-CL",
    description,
    featureList,
    provider: { "@id": ORGANIZATION_ID },
    offers: PLANS.map((plan) => ({
      "@type": "Offer",
      name: `Plan ${plan.name}`,
      description: `${plan.volume}. Precio neto mensual, más IVA.`,
      url: `${SITE}/precios`,
      price: plan.priceMonthly,
      priceCurrency: "CLP",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: plan.priceMonthly,
        priceCurrency: "CLP",
        valueAddedTaxIncluded: false,
        referenceQuantity: {
          "@type": "QuantitativeValue",
          value: 1,
          unitCode: "MON",
        },
      },
    })),
  };
}
