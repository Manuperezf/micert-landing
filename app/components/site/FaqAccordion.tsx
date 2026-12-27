import type { ReactNode } from "react";
import { buildFaqPageSchema } from "../../lib/faq-schema";
import styles from "../precios/precios.module.css";

export type FaqAccordionItem = {
  question: string;
  answer: ReactNode;
  schemaText: string;
};

type FaqAccordionProps = {
  title: string;
  items: FaqAccordionItem[];
  id: string;
};

// Desplegable nativo (<details>): las respuestas quedan en el HTML y las
// leen igual los buscadores, los lectores de IA y los lectores de pantalla,
// aunque estén cerradas.
export default function FaqAccordion({ title, items, id }: FaqAccordionProps) {
  const schema = buildFaqPageSchema(
    items.map((item) => ({ question: item.question, answer: item.schemaText })),
  );

  return (
    <section className={styles.faq} aria-labelledby={id}>
      {schema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ) : null}
      <div className={styles.faqLayout}>
        <h2 className={styles.faqTitle} id={id}>
          {title}
        </h2>
        <div className={styles.faqList}>
          {items.map((item) => (
            <details className={styles.faqItem} key={item.question}>
              <summary className={styles.faqButton}>
                {item.question}
                <span className={styles.faqPlus} aria-hidden="true">
                  +
                </span>
              </summary>
              <div className={styles.faqPanel}>
                <p className={styles.faqAnswer}>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
