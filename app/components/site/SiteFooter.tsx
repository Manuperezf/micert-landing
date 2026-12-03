import Link from "next/link";
import AskAIFooter from "./AskAIFooter";
import CookiePreferencesLink from "@/src/components/cookie-preferences-link";
import styles from "./site.module.css";

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerTop}>
          <div className={styles.footerBrand}>
            <a className={styles.footerLogoLink} href="/">
              <img
                className={styles.footerLogo}
                src="/logo.svg"
                alt="MiCert"
                width={107}
                height={32}
              />
            </a>
            <p className={styles.footerTag}>
              Certificados digitales verificables para OTEC.
            </p>
            <div className={styles.footerSocial}>
              <a
                className={styles.menuLink}
                href="https://www.instagram.com/micert_chile/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MiCert en Instagram"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41-.56-.22-.96-.48-1.38-.9-.42-.42-.68-.82-.9-1.38-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07zM12 0C8.74 0 8.33.01 7.05.07c-1.28.06-2.15.26-2.91.56-.79.31-1.46.72-2.13 1.38C1.35 2.65.94 3.32.63 4.14c-.3.76-.5 1.63-.56 2.91C.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.28.26 2.15.56 2.91.31.79.72 1.46 1.38 2.13.67.66 1.34 1.07 2.13 1.38.76.3 1.63.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.28-.06 2.15-.26 2.91-.56.79-.31 1.46-.72 2.13-1.38.66-.67 1.07-1.34 1.38-2.13.3-.76.5-1.63.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.28-.26-2.15-.56-2.91-.31-.79-.72-1.46-1.38-2.13-.67-.66-1.34-1.07-2.13-1.38-.76-.3-1.63-.5-2.91-.56C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-10.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z" />
                </svg>
              </a>
              <a
                className={styles.menuLink}
                href="https://www.linkedin.com/company/micert/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MiCert en LinkedIn"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
                </svg>
              </a>
            </div>
          </div>
          <div className={styles.footerCols}>
            <div className={styles.footerCol}>
              <p className={styles.footerHeading}>Producto</p>
              <Link className={styles.menuLink} href="/#como-funciona">
                Cómo funciona
              </Link>
              <Link className={styles.menuLink} href="/#como-funciona">
                Cursos
              </Link>
              <Link className={styles.menuLink} href="/eventos">
                Eventos
              </Link>
              <Link className={styles.menuLink} href="/actividades">
                Actividades
              </Link>
              <Link className={styles.menuLink} href="/cotizador">
                Cotizador gratis
              </Link>
              <Link className={styles.menuLink} href="/precios">
                Precios
              </Link>
            </div>
            <div className={styles.footerCol}>
              <p className={styles.footerHeading}>Recursos</p>
              <Link className={styles.menuLink} href="/recursos">
                Guías para OTEC
              </Link>
              <Link className={styles.menuLink} href="/recursos/categoria/caso">
                Casos de clientes
              </Link>
            </div>
            <div className={styles.footerCol}>
              <p className={styles.footerHeading}>Empresa</p>
              <Link className={styles.menuLink} href="/demo">
                Prueba gratis
              </Link>
              <a className={styles.menuLink} href="mailto:hola@micert.cl">
                hola@micert.cl
              </a>
              <a
                className={styles.menuLink}
                href="https://wa.me/56950686974"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
            </div>
            <div className={styles.footerCol}>
              <p className={styles.footerHeading}>Legal</p>
              <Link className={styles.menuLink} href="/privacidad">
                Privacidad
              </Link>
              <Link className={styles.menuLink} href="/terminos">
                Términos y condiciones
              </Link>
              <CookiePreferencesLink className={styles.menuLink} />
            </div>
          </div>
        </div>
        <AskAIFooter />
        <div className={styles.footerBottom}>
          <span>© 2026 MiCert. Todos los derechos reservados.</span>
          <span>Hecho en Chile</span>
        </div>
      </div>
    </footer>
  );
}
