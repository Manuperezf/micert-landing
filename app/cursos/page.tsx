import type { Metadata, ResolvingMetadata } from "next";
import Image from "next/image";
import Link from "next/link";
import FaqAccordion from "../components/site/FaqAccordion";
import FinalCta from "../components/site/FinalCta";
import JsonLd from "../components/site/JsonLd";
import HomePlans from "../components/home/HomePlans";
import HowItWorks from "../components/home/HowItWorks";
import Industries from "../components/home/Industries";
import ProductBlock from "../components/home/ProductBlock";
import homeStyles from "../components/home/home.module.css";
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
import { getArticleBySlug, type ResourceArticle } from "../lib/recursos";
import cursosStyles from "../components/cursos/cursos.module.css";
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

        <div className={homeStyles.home}>
          <ProductBlock />
          <div className={homeStyles.cursosHow}>
            <HowItWorks showCursosLink={false} />
          </div>
        </div>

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

        <div className={homeStyles.home}>
          <Industries />
        </div>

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

        <div className={homeStyles.home}>
          <HomePlans />
        </div>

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
            <div className={cursosStyles.guides}>
              {guides.map((article) => (
                <Link
                  key={article.slug}
                  href={`/recursos/${article.slug}`}
                  className={cursosStyles.guide}
                >
                  {article.coverImage ? (
                    <div className={cursosStyles.guideThumb}>
                      <Image
                        src={article.coverImage}
                        alt=""
                        fill
                        sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 45vw, 320px"
                        className={cursosStyles.guideImg}
                      />
                    </div>
                  ) : null}
                  <div>
                    <span className={cursosStyles.guideTag}>{article.tipo}</span>
                    <h3 className={cursosStyles.guideTitle}>{article.title}</h3>
                    <p className={cursosStyles.guideText}>{article.excerpt}</p>
                  </div>
                </Link>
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
