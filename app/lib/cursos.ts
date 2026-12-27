import { formatClp } from "./actividades";
import { PLANS } from "./plans";

export const CURSOS_TITLE =
  "Certificados con QR para cursos de OTEC | MiCert";

export const CURSOS_DESCRIPTION =
  "Emite los certificados de todo el curso desde Excel, con código único y QR. Cada participante lo recibe por correo y cualquier empresa lo verifica.";

const planSummary = PLANS.map(
  (plan) =>
    `${plan.name} (${formatClp(plan.priceMonthly)} + IVA, ${plan.volume.replace(" al mes", "")})`,
).join(", ");

export const CURSOS_FAQ = [
  {
    question: "¿Qué necesito para emitir los certificados de un curso?",
    answer:
      "Una planilla de Excel con el RUT, nombre, correo y nota de cada participante, y un diseño de certificado. El diseño lo haces una vez y lo reutilizas en cada curso.",
  },
  {
    question: "¿Cómo se verifica un certificado?",
    answer:
      "Cada certificado lleva un QR y un código corto. Al escanearlo o ingresar el código se abre una página pública con el estado actual y los datos del curso. No hace falta crear cuenta.",
  },
  {
    question: "¿Puedo poner fecha de vencimiento a los certificados?",
    answer:
      "Sí. Defines una regla de vigencia por curso. La validez queda fija al emitir y el estado cambia solo: vigente, por vencer o vencido.",
  },
  {
    question: "¿Qué pasa si emito un certificado con un error?",
    answer:
      "Lo anulas. La anulación es definitiva y queda registrada; luego emites el corregido. La página de verificación deja de mostrar el anulado como válido al instante.",
  },
  {
    question: "¿Sirve para cursos con código SENCE?",
    answer:
      "Sí. En el editor configuras los campos que pide tu curso, y MiCert guarda el registro de qué se emitió, a quién y cuándo. Nada se borra: los certificados se anulan y la vigencia queda fija desde la emisión.",
  },
  {
    question: "¿El participante puede agregar el certificado a LinkedIn?",
    answer:
      "Sí. Desde la página de verificación de su certificado lo agrega a su perfil con un clic, con tu OTEC como emisor.",
  },
  {
    question: "¿Reemplaza a mi plataforma de cursos o LMS?",
    answer:
      "No. MiCert no dicta ni gestiona cursos en lo pedagógico. Se dedica a emitir, diseñar y validar certificados, y convive con el LMS o el sistema que ya uses.",
  },
  {
    question: "¿Cuánto cuesta?",
    answer: `Tres planes según los certificados que emites al mes: ${planSummary}. El plan anual incluye 2 meses gratis, y puedes partir con una demo sin costo de 5 certificados.`,
  },
] as const;

export const CURSOS_BREADCRUMB_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Inicio",
      item: "https://micert.cl/",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Cursos",
      item: "https://micert.cl/cursos",
    },
  ],
};

export const CURSOS_SOFTWARE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "MiCert",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: "https://micert.cl/cursos",
  inLanguage: "es-CL",
  description: CURSOS_DESCRIPTION,
  featureList: [
    "Emisión masiva de certificados desde Excel",
    "Código único y QR en cada certificado",
    "Página pública de verificación",
    "Envío de certificados por correo",
    "Editor visual y plantillas reutilizables",
    "Vigencia, vencimiento y anulación con registro",
    "Agregar el certificado a LinkedIn",
  ],
  provider: {
    "@type": "Organization",
    name: "MiCert Digital SpA",
    url: "https://micert.cl",
  },
  offers: PLANS.map((plan) => ({
    "@type": "Offer",
    name: `Plan ${plan.name}`,
    description: plan.volume,
    price: plan.priceMonthly,
    priceCurrency: "CLP",
    url: "https://micert.cl/precios",
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: plan.priceMonthly,
      priceCurrency: "CLP",
      unitText: "MONTH",
      valueAddedTaxIncluded: false,
    },
  })),
};
