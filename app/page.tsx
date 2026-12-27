import type { Metadata } from "next";
import ActividadesHome from "./components/home/ActividadesHome";
import CasosClientes from "./components/home/CasosClientes";
import Cycle from "./components/home/Cycle";
import DataCompliance from "./components/home/DataCompliance";
import FinalCta from "./components/site/FinalCta";
import HomeFaq from "./components/home/HomeFaq";
import HomeHero from "./components/home/HomeHero";
import HomePlans from "./components/home/HomePlans";
import HowItWorks from "./components/home/HowItWorks";
import Industries from "./components/home/Industries";
import ProductBlock from "./components/home/ProductBlock";
import Statement from "./components/home/Statement";
import JsonLd from "./components/site/JsonLd";
import { PLAN_INCLUDES } from "./lib/plans";
import {
  MICERT_DESCRIPTION,
  ORGANIZATION_SCHEMA,
  WEBSITE_SCHEMA,
  buildSoftwareSchema,
} from "./lib/site-schema";
import SiteFooter from "./components/site/SiteFooter";
import SiteHeader from "./components/site/SiteHeader";
import styles from "./components/home/home.module.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const HOME_SOFTWARE_SCHEMA = buildSoftwareSchema({
  path: "/",
  description: MICERT_DESCRIPTION,
  featureList: [
    ...PLAN_INCLUDES,
    "Certificados con QR para cursos, eventos y charlas",
    "Vigencia y revocación de certificados",
    "Registro de asistencia con QR y encuesta de satisfacción (Actividades)",
  ],
});

export default function Home() {
  return (
    <>
      <JsonLd data={ORGANIZATION_SCHEMA} />
      <JsonLd data={WEBSITE_SCHEMA} />
      <JsonLd data={HOME_SOFTWARE_SCHEMA} />
      <SiteHeader />
      <div className={styles.home}>
        <HomeHero />
        <ProductBlock />
        <Statement />
        <HowItWorks />
        <Industries />
        <Cycle />
        <ActividadesHome />
        <DataCompliance />
        <CasosClientes />
        <HomePlans />
        <HomeFaq />
        <FinalCta />
      </div>
      <SiteFooter />
    </>
  );
}
