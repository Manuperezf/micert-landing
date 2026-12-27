import type { Metadata, ResolvingMetadata } from "next";
import Image from "next/image";
import Link from "next/link";
import FaqAccordion from "../components/site/FaqAccordion";
import FinalCta from "../components/site/FinalCta";
import JsonLd from "../components/site/JsonLd";
import SiteFooter from "../components/site/SiteFooter";
import SiteHeader from "../components/site/SiteHeader";
import { DEMO_URL, MEET_URL } from "../components/home/links";
import {
  CURSOS_BREADCRUMB_SCHEMA,
  CURSOS_DESCRIPTION,
  CURSOS_FAQ,
  CURSOS_SOFTWARE_SCHEMA,
  CURSOS_TITLE,
} from "../lib/cursos";
import { formatClp } from "../lib/actividades";
import { PLANS } from "../lib/plans";
import { getArticleBySlug, type ResourceArticle } from "../lib/recursos";
import styles from "../components/eventos/eventos.module.css";

export async function generateMetadata(
  _: Record<string, never>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const previous = await parent;
  return {
    title: CURSOS_TITLE,
    description: CURSOS_DESCRIPTION,
    alternates: { canonical: "/cursos" },
    openGraph: {
      title: CURSOS_TITLE,
      description: CURSOS_DESCRIPTION,
      url: "/cursos",
      images: previous.openGraph?.images,
    },
  };
}

const CHECKS = [
  "5 certificados gratis",
  "Sin tarjeta de crédito",
  "Con tus propias plantillas",
];

const CARD_ROWS = [
  ["Curso", "Trabajo en altura física"],
  ["Horas y modalidad", "16 horas · Presencial"],
  ["Nota", "6,4"],
  ["Emitido por", "Norte Capacita"],
] as const;

const STEPS = [
  {
    n: "01",
    title: "Importa desde Excel",
    text: "Sube la planilla del curso con el RUT, nombre, correo y nota de cada participante.",
  },
  {
    n: "02",
    title: "Diseña una vez",
    text: "Campos arrastrables, firmas, logos y QR. Lo reutilizas en cada curso.",
  },
  {
    n: "03",
    title: "Emite y envía",
    text: "Todo el curso de una vez. Llega al correo de cada participante y ves el estado de envío.",
  },
] as const;

const FEATURES = [
  {
    title: "Código único y QR",
    text: "Cada certificado sale con su propio código y un QR que lleva a su página de verificación. Deja de ser un PDF editable.",
    icon: "qr",
  },
  {
    title: "Ficha pública de verificación",
    text: "Muestra el estado y los datos del curso, como horas, modalidad y nota. El RUT aparece parcialmente oculto.",
    icon: "shield",
  },
  {
    title: "Con el diseño de tu OTEC",
    text: "Tus logos, tus firmas y el QR donde prefieras. Guardas plantillas y las usas en cada curso.",
    icon: "design",
  },
  {
    title: "Directo a LinkedIn",
    text: "El participante lo agrega a su perfil con un clic, con tu OTEC como emisor.",
    icon: "share",
  },
] as const;

const RUBROS = [
  {
    title: "Minería",
    text: "Inducción de faena, trabajo en altura, aislamiento y bloqueo.",
    icon: "mineria",
  },
  {
    title: "Construcción",
    text: "Montaje de andamios, prevención de riesgos, operación de maquinaria.",
    icon: "construccion",
  },
  {
    title: "Salud",
    text: "RCP y primeros auxilios, IAAS, atención de urgencias.",
    icon: "salud",
  },
  {
    title: "Logística y transporte",
    text: "Grúa horquilla, manejo defensivo, carga y descarga.",
    icon: "logistica",
  },
  {
    title: "Industria y energía",
    text: "Riesgo eléctrico, sustancias peligrosas, espacios confinados.",
    icon: "energia",
  },
] as const;

const AFTER = [
  {
    title: "Vigencia y vencimiento",
    text: "Una regla por curso. La validez queda fija al emitir y el estado cambia solo: vigente, por vencer o vencido.",
  },
  {
    title: "Anulaciones con respaldo",
    text: "Anula uno o todo un lote. Nada se borra: queda registro de qué se anuló y cuándo, y la ficha pública lo refleja al instante.",
  },
  {
    title: "Registro para auditorías",
    text: "Qué se emitió, a quién y cuándo, en un dashboard con indicadores. Listo cuando SENCE o un cliente pregunta.",
  },
  {
    title: "Datos protegidos",
    text: "Cada OTEC ve solo lo suyo, y MiCert opera como encargado de tratamiento, con Contrato de servicios y DPA firmados.",
  },
] as const;

const GUIDE_SLUGS = [
  "emitir-certificados-masivos-excel",
  "certificados-qr-otec",
  "vencimiento-renovacion-certificados",
  "caso-ceprever-otec",
] as const;

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M7.5 12.5l3 3 6-6" />
    </svg>
  );
}

function Kicker({
  children,
  light = false,
}: {
  children: string;
  light?: boolean;
}) {
  return (
    <p className={`${styles.kicker} ${light ? styles.kickerLight : ""}`}>
      <span className={styles.kickerMark} aria-hidden="true" />
      {children}
    </p>
  );
}

const icon32 = {
  width: 32,
  height: 32,
  viewBox: "0 0 32 32",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true as const,
};

const icon52 = {
  width: 52,
  height: 52,
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true as const,
};

function RubroIcon({ name }: { name: (typeof RUBROS)[number]["icon"] }) {
  if (name === "mineria") {
    return (
      <svg {...icon32} className={styles.typeIcon}>
        <path d="M6 10c4-4 16-4 20 0" />
        <path className={styles.accent} d="M16 6v20" />
        <path d="M12 26h8" />
      </svg>
    );
  }
  if (name === "construccion") {
    return (
      <svg {...icon32} className={styles.typeIcon}>
        <path d="M6 20a10 10 0 0 1 20 0" />
        <path className={styles.accent} d="M16 10v4" />
        <path d="M4 20h24v3H4z" />
      </svg>
    );
  }
  if (name === "salud") {
    return (
      <svg {...icon32} className={styles.typeIcon}>
        <rect x="5" y="5" width="22" height="22" rx="3" />
        <path className={styles.accent} d="M16 11v10M11 16h10" />
      </svg>
    );
  }
  if (name === "logistica") {
    return (
      <svg {...icon32} className={styles.typeIcon}>
        <path d="M4 9h14v12H4zM18 13h5l4 4v4h-9" />
        <circle className={styles.accent} cx="9" cy="23" r="2.5" />
        <circle className={styles.accent} cx="22" cy="23" r="2.5" />
      </svg>
    );
  }
  return (
    <svg {...icon32} className={styles.typeIcon}>
      <path className={styles.accent} d="M18 4L9 18h7l-2 10 9-14h-7z" />
    </svg>
  );
}

function FeatureIcon({ name }: { name: (typeof FEATURES)[number]["icon"] }) {
  if (name === "qr") {
    return (
      <svg {...icon52} className={styles.featureIcon}>
        <rect x="8" y="8" width="12" height="12" rx="1" />
        <rect x="28" y="8" width="12" height="12" rx="1" />
        <rect x="8" y="28" width="12" height="12" rx="1" />
        <path className={styles.accent} d="M28 28h4v4h-4zM36 36h4v4h-4zM28 36v4M36 28h4" />
      </svg>
    );
  }
  if (name === "shield") {
    return (
      <svg {...icon52} className={styles.featureIcon}>
        <path d="M24 6l14 6v11c0 8.5-6 15-14 19-8-4-14-10.5-14-19V12l14-6z" />
        <path className={styles.accent} d="M17 24l5 5 9-10" />
      </svg>
    );
  }
  if (name === "design") {
    return (
      <svg {...icon52} className={styles.featureIcon}>
        <rect x="8" y="10" width="32" height="28" rx="2" />
        <path d="M14 18h12M14 24h20" />
        <path className={styles.accent} d="M14 31c3-3 5 3 8 0s5 3 8 0" />
      </svg>
    );
  }
  return (
    <svg {...icon52} className={styles.featureIcon}>
      <rect x="8" y="8" width="32" height="32" rx="4" />
      <path d="M16 22v10M16 16v.5" />
      <path className={styles.accent} d="M22 32v-6a4 4 0 0 1 8 0v6M22 22v10" />
    </svg>
  );
}

export default function CursosPage() {
  const basic = PLANS.find((plan) => plan.id === "basico") ?? PLANS[0];
  const guides = GUIDE_SLUGS.map((slug) => getArticleBySlug(slug)).filter(
    (article): article is ResourceArticle => !!article,
  );

  return (
    <div className={styles.page}>
      <JsonLd data={CURSOS_BREADCRUMB_SCHEMA} />
      <JsonLd data={CURSOS_SOFTWARE_SCHEMA} />
      <SiteHeader />
      <main>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <Kicker>Cursos</Kicker>
            <h1 className={styles.h1}>
              Certificados con QR para los cursos de tu OTEC.
            </h1>
            <p className={styles.lede}>
              Cargas el Excel del curso, emites y cada participante recibe su
              certificado con código único y QR. Cualquier empresa comprueba si
              es real y si está vigente, sin llamarte.
            </p>
            <div className={styles.heroActions}>
              <Link
                className={`${styles.btn} ${styles.btnPrimary}`}
                href={DEMO_URL}
              >
                Prueba con 5 certificados
              </Link>
              <Link
                className={`${styles.btn} ${styles.btnSecondary}`}
                href={MEET_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Agenda una reunión por Meet
              </Link>
            </div>
            <div className={styles.checks}>
              {CHECKS.map((label) => (
                <span key={label} className={styles.check}>
                  <CheckIcon />
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div className={styles.visual}>
            <div className={styles.photoWrap}>
              <Image
                src="/landing/fotos/salud.jpg"
                alt="Curso de RCP con maniquíes"
                fill
                priority
                sizes="(max-width: 767px) 350px, 640px"
                className={styles.photo}
              />
            </div>
            <figure
              className={styles.card}
              aria-label="Ejemplo de ficha de verificación del certificado de un curso"
            >
              <div className={styles.cardTop}>
                <span className={styles.badge}>
                  <CheckIcon />
                  Certificado vigente
                </span>
                <span className={styles.code}>4F7A-C21B</span>
              </div>
              <p className={styles.cardKind}>Por aprobar el curso</p>
              <p className={styles.cardName}>Camila Rojas Fuentes</p>
              <dl className={styles.meta}>
                {CARD_ROWS.map(([label, value]) => (
                  <div key={label} className={styles.metaRow}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </figure>
          </div>
        </section>

        <section className={`${styles.shell} ${styles.section}`}>
          <div className={styles.head}>
            <div className={styles.headCopy}>
              <Kicker>Cómo funciona</Kicker>
              <h2 className={styles.h2}>
                De Excel a certificado emitido, en tres pasos.
              </h2>
            </div>
            <p className={styles.aside}>
              El diseño se define una sola vez. Después, cada curso es cargar,
              revisar y emitir.
            </p>
          </div>
          <div className={styles.steps}>
            {STEPS.map((step) => (
              <article key={step.n} className={styles.step}>
                <span className={styles.stepNum}>{step.n}</span>
                <div>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepText}>{step.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={`${styles.shell} ${styles.section}`}>
          <div className={styles.head}>
            <div className={styles.headCopy}>
              <Kicker>Qué lleva cada certificado</Kicker>
              <h2 className={styles.h2}>
                Un certificado que se puede comprobar, no solo un PDF.
              </h2>
            </div>
            <p className={styles.aside}>
              El QR, el código y la página de verificación se generan solos al
              emitir.
            </p>
          </div>
          <div className={styles.features}>
            {FEATURES.map((item) => (
              <article key={item.title} className={styles.feature}>
                <FeatureIcon name={item.icon} />
                <div>
                  <h3 className={styles.featureTitle}>{item.title}</h3>
                  <p className={styles.featureText}>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={`${styles.shell} ${styles.section}`}>
          <div className={styles.head}>
            <div className={styles.headCopy}>
              <Kicker>Por rubro</Kicker>
              <h2 className={styles.h2}>
                Tus clientes están en faena, en obra o en el hospital. Sus
                certificados también se verifican ahí.
              </h2>
            </div>
            <p className={styles.aside}>
              Cada OTEC certifica con su propio diseño, sea cual sea el rubro
              que capacita.
            </p>
          </div>
          <div className={styles.types}>
            {RUBROS.map((item) => (
              <article key={item.title} className={styles.type}>
                <RubroIcon name={item.icon} />
                <div>
                  <h3 className={styles.typeTitle}>{item.title}</h3>
                  <p className={styles.typeText}>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.audience}>
          <div className={styles.shell}>
            <div className={styles.audienceHead}>
              <Kicker light>Después de emitir</Kicker>
              <h2 className={styles.audienceTitle}>
                Emitir es el comienzo. Lo que viene después también está
                resuelto.
              </h2>
            </div>
            <div className={styles.audienceGrid}>
              {AFTER.map((item) => (
                <article key={item.title} className={styles.audienceCell}>
                  <h3 className={styles.audienceName}>{item.title}</h3>
                  <p className={styles.audienceText}>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.shell} ${styles.price}`}>
          <div className={styles.priceCopy}>
            <Kicker>Precio</Kicker>
            <h2 className={styles.h2}>Pagas según cuántos certificados emites.</h2>
            <p className={styles.priceText}>
              Los planes parten en {formatClp(basic.priceMonthly)} + IVA al
              mes, sin instalación ni permanencia en el plan mensual. El plan
              anual incluye 2 meses gratis.
            </p>
            <Link className={styles.arrowLink} href="/precios">
              Ver planes y precios <span className={styles.arrow}>→</span>
            </Link>
          </div>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Planes mensuales</h3>
            <p className={styles.panelText}>
              Si un mes necesitas más, sumas un pack sin cambiar de plan.
            </p>
            <ul className={styles.packList}>
              {PLANS.map((plan) => (
                <li key={plan.id}>
                  <span>
                    {plan.name} · {plan.volume}
                  </span>
                  <span>{formatClp(plan.priceMonthly)} + IVA</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {guides.length > 0 ? (
          <section className={`${styles.shell} ${styles.section}`}>
            <div className={styles.head}>
              <div className={styles.headCopy}>
                <Kicker>Guías</Kicker>
                <h2 className={styles.h2}>Para certificar mejor tus cursos.</h2>
              </div>
              <Link className={styles.arrowLink} href="/recursos">
                Ver todas las guías <span className={styles.arrow}>→</span>
              </Link>
            </div>
            <div className={styles.features}>
              {guides.map((article) => (
                <article key={article.slug} className={styles.feature}>
                  <div>
                    <h3 className={styles.featureTitle}>
                      <Link href={`/recursos/${article.slug}`}>
                        {article.title}
                      </Link>
                    </h3>
                    <p className={styles.featureText}>{article.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        <div className={styles.faqFrame}>
          <p className={styles.faqKicker}>
            <span className={styles.kickerMark} aria-hidden="true" />
            Preguntas frecuentes
          </p>
          <FaqAccordion
            id="cursos-faq"
            title="Lo que suelen preguntar antes de certificar un curso."
            items={CURSOS_FAQ.map((item) => ({
              question: item.question,
              answer: item.answer,
              schemaText: item.answer,
            }))}
          />
        </div>
        <FinalCta title="Certifica tu próximo curso con MiCert." />
      </main>
      <SiteFooter />
    </div>
  );
}
