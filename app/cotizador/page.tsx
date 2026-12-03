import type { Metadata } from "next";
import FaqAccordion from "../components/site/FaqAccordion";
import FinalCta from "../components/site/FinalCta";
import SiteFooter from "../components/site/SiteFooter";
import SiteHeader from "../components/site/SiteHeader";
import Cotizador from "../components/cotizador/Cotizador";
import styles from "../components/cotizador/cotizador.module.css";

const TITLE = "Cotización de capacitación gratis para OTEC | MiCert";
const DESCRIPTION =
  "Crea cotizaciones de capacitación en minutos y descárgalas en PDF. Con RUT, folio, validez, IVA exento o afecto y código SENCE. Gratis y sin registro.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/cotizador" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://micert.cl/cotizador",
  },
};

const STEPS = [
  {
    n: "01",
    title: "Tus datos, una vez",
    text: "Logo, razón social, RUT, firma y datos de transferencia quedan guardados en tu navegador para la próxima cotización.",
  },
  {
    n: "02",
    title: "El total se calcula solo",
    text: "Agrega el curso y lo que lo acompaña. Cantidad por valor, descuento e IVA, con la fecha de validez calculada.",
  },
  {
    n: "03",
    title: "Descarga o envía",
    text: "PDF tamaño carta, listo para adjuntar o compartir por WhatsApp con quien te pidió el curso.",
  },
] as const;

const FAQ = [
  {
    question: "¿Tiene algún costo?",
    answer: "No. Creas y descargas cotizaciones gratis, sin registrarte ni dejar tus datos.",
  },
  {
    question: "¿Dónde quedan los datos que escribo?",
    answer:
      "En tu navegador. El PDF se genera en tu computador o celular y no lo guardamos en ningún servidor. Los datos de tu OTEC se recuerdan solo en ese navegador para la próxima vez.",
  },
  {
    question: "¿La cotización reemplaza a la factura?",
    answer:
      "No. Es una propuesta comercial, no un documento tributario. La factura electrónica la sigues emitiendo ante el SII con tu sistema habitual.",
  },
  {
    question: "¿Sirve para cursos con código SENCE?",
    answer:
      "Sí. Si agregas el código, la cotización indica que el curso puede imputarse a la franquicia tributaria, sujeto a los requisitos de la empresa.",
  },
  {
    question: "¿Los cursos de capacitación llevan IVA?",
    answer:
      "Los servicios de capacitación suelen facturarse exentos de IVA, por eso el cotizador parte en exento. Si cotizas algo afecto, cámbialo a afecto 19% y el total se recalcula.",
  },
  {
    question: "¿Qué debe incluir una cotización de capacitación?",
    answer:
      "Los datos del OTEC y de la empresa, el curso con horas y modalidad, la cantidad de participantes y el valor por persona, el total con o sin IVA, la fecha de validez y cómo confirmar la compra, normalmente con una orden de compra.",
  },
];

export default function CotizadorPage() {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main>
        <section className={`${styles.shell} ${styles.hero}`}>
          <p className={styles.kicker}>
            <span className={styles.kickerMark} aria-hidden="true" />
            Cotizador gratis para OTEC
          </p>
          <h1 className={styles.h1}>Cotizaciones de capacitación, listas en minutos.</h1>
          <p className={styles.lede}>
            Completa los datos y descarga un PDF claro para enviar a la empresa. Sin registro y sin costo.
          </p>
        </section>

        <Cotizador />

        <section className={`${styles.shell} ${styles.section}`}>
          <div className={styles.head}>
            <p className={styles.kicker}>
              <span className={styles.kickerMark} aria-hidden="true" />
              Cómo funciona
            </p>
          </div>
          <div className={styles.steps}>
            {STEPS.map((step) => (
              <article key={step.n} className={styles.step}>
                <span className={styles.stepNum}>{step.n}</span>
                <div>
                  <h2 className={styles.stepTitle}>{step.title}</h2>
                  <p className={styles.stepText}>{step.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className={styles.faqFrame}>
          <p className={styles.faqKicker}>
            <span className={styles.kickerMark} aria-hidden="true" />
            Preguntas frecuentes
          </p>
          <FaqAccordion
            id="cotizador-faq"
            title="Lo que suelen preguntar sobre el cotizador."
            items={FAQ.map((item) => ({
              question: item.question,
              answer: item.answer,
              schemaText: item.answer,
            }))}
          />
        </div>

        <FinalCta title="Cuando la empresa acepte, emite los certificados con MiCert." />
      </main>
      <SiteFooter />
    </div>
  );
}
