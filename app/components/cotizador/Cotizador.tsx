"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from "react";
import Link from "next/link";
import { sendGAEvent } from "@next/third-parties/google";
import {
  ACENTOS,
  CONDICIONES_PAGO,
  DOCUMENTOS_CONTRATACION,
  MODALIDADES,
  REMEMBERED_FIELDS,
  TIPOS_DE_CUENTA,
  computeQuote,
  emptyQuote,
  formatCLP,
  formatRutInput,
  formatThousands,
  rutProblem,
  lineDetail,
  newLine,
  parseISODate,
  quoteFileName,
  todayISO,
  type Plantilla,
  type QuoteData,
  type QuoteLine,
  type QuoteLogo,
} from "../../lib/cotizador/quote";
import DatePicker from "./DatePicker";
import QuotePreview from "./QuotePreview";
import styles from "./cotizador.module.css";

const STORAGE_KEY = "micert-cotizador-v1";
const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const LOGO_MAX_SIDE = 600;

type Action = "download" | "whatsapp" | "email";
type Origin = "form";

const EXAMPLE_OTEC: Partial<QuoteData> = {
  otec: "Andes Capacitación SpA",
  otecRut: "76.482.915-8",
  otecDir: "Av. Providencia 1208, of. 504, Providencia",
  otecMail: "cursos@andescapacitacion.cl",
  firma: "Carolina Rivas Soto",
  firmaCargo: "Coordinadora académica",
};

const EXAMPLE_QUOTE: Partial<QuoteData> = {
  numero: "2026-045",
  cliente: "Constructora Los Robles SpA",
  clienteRut: "96.715.320-6",
  contacto: "María José Fuentes",
  cargo: "Jefa de Personas",
  clienteMail: "mjfuentes@losrobles.cl",
  descuento: "10",
  iva: "exento",
  sence: "1238012345",
  incluye: "Manual de bolsillo para autoaprendizaje\nAcceso a plataforma con material y evaluaciones\nCertificado digital con QR verificable",
};

function joinEs(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

type TextField = {
  [K in keyof QuoteData]: QuoteData[K] extends string ? K : never;
}[keyof QuoteData];

function Chevron({ open = false }: { open?: boolean }) {
  return (
    <svg
      className={`${styles.chev} ${open ? styles.chevOpen : ""}`}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function Field({
  label,
  children,
  className,
  error,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  error?: string;
}) {
  return (
    <label className={`${styles.field} ${className ?? ""}`}>
      <span className={styles.fieldLabel}>{label}</span>
      {children}
      {error ? <span className={styles.error}>{error}</span> : null}
    </label>
  );
}

/** Para controles que no son input (el selector de fecha): un label envolvente
 * reenviaría al botón los clics dentro del calendario. */
function FieldBox({ id, label, children, className }: { id: string; label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`${styles.field} ${className ?? ""}`}>
      <span className={styles.fieldLabel} id={id}>
        {label}
      </span>
      {children}
    </div>
  );
}

/** Reduce el logo a un máximo de 600 px por lado, para el navegador y el PDF. */
function readLogo(file: File): Promise<QuoteLogo> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("image"));
      img.onload = () => {
        const ratio = Math.min(1, LOGO_MAX_SIDE / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * ratio));
        const height = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("canvas"));
          return;
        }
        const jpeg = file.type === "image/jpeg";
        if (jpeg) {
          ctx.fillStyle = "#fff";
          ctx.fillRect(0, 0, width, height);
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve({
          dataUrl: jpeg ? canvas.toDataURL("image/jpeg", 0.9) : canvas.toDataURL("image/png"),
          width,
          height,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function track(name: string, params: Record<string, string>) {
  try {
    sendGAEvent("event", name, params);
  } catch {
    // Sin consentimiento de cookies no hay Analytics: no pasa nada.
  }
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export default function Cotizador() {
  const [data, setData] = useState<QuoteData>(emptyQuote);
  const [loaded, setLoaded] = useState(false);
  const [openOtec, setOpenOtec] = useState(true);
  const [openCliente, setOpenCliente] = useState(true);
  const [rutTouched, setRutTouched] = useState({ otecRut: false, clienteRut: false, rutTitular: false });
  const [logoError, setLogoError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [origin, setOrigin] = useState<Origin>("form");
  const [showCta, setShowCta] = useState(false);
  const [warning, setWarning] = useState<{ action: Action; missing: string[] } | null>(null);
  const [openDesign, setOpenDesign] = useState(true);
  const [view, setView] = useState<"editar" | "ver">("editar");
  const [confirmNew, setConfirmNew] = useState(false);
  const [openLines, setOpenLines] = useState<string[]>([]);
  const toggleLine = (id: string) =>
    setOpenLines((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const toolRef = useRef<HTMLDivElement>(null);

  // Datos del OTEC guardados en este navegador.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<QuoteData>;
        const picked: Partial<QuoteData> = {};
        for (const key of REMEMBERED_FIELDS) {
          if (key in saved) (picked as Record<string, unknown>)[key] = saved[key];
        }
        setData((prev) => ({ ...prev, ...picked }));
        if (typeof picked.otec === "string" && picked.otec.trim()) {
          setOpenOtec(false);
          setOpenDesign(false);
        }
      }
    } catch {
      // Almacenamiento no disponible o dañado: se parte de cero.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    // Los datos del ejemplo no se guardan como si fueran del OTEC.
    if (data.otec === EXAMPLE_OTEC.otec) return;
    const id = window.setTimeout(() => {
      const toSave: Partial<QuoteData> = {};
      for (const key of REMEMBERED_FIELDS) (toSave as Record<string, unknown>)[key] = data[key];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      } catch {
        try {
          // Si el logo no cabe, se guarda el resto.
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...toSave, logo: null }));
        } catch {
          // Sin almacenamiento disponible.
        }
      }
    }, 400);
    return () => window.clearTimeout(id);
  }, [data, loaded]);

  const set = <K extends keyof QuoteData>(key: K, value: QuoteData[K]) =>
    setData((prev) => ({ ...prev, [key]: value }));

  const bind = (key: TextField) => ({
    value: data[key] as string,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      set(key, e.target.value as QuoteData[typeof key]),
  });

  const bindRut = (key: "otecRut" | "clienteRut" | "rutTitular") => ({
    value: data[key],
    onChange: (e: ChangeEvent<HTMLInputElement>) => set(key, formatRutInput(e.target.value)),
    onBlur: () => setRutTouched((prev) => ({ ...prev, [key]: true })),
    inputMode: "text" as const,
    autoComplete: "off",
    spellCheck: false,
    maxLength: 12,
  });

  const rutError = (key: "otecRut" | "clienteRut" | "rutTitular") => {
    if (!rutTouched[key]) return undefined;
    const problem = rutProblem(data[key]);
    if (problem === "incompleto") return "El RUT está incompleto.";
    if (problem === "verificador") return "Revisa el RUT: el dígito verificador no coincide.";
    return undefined;
  };

  const updateLine = (id: string, patch: Partial<QuoteLine>) =>
    setData((prev) => ({
      ...prev,
      lineas: prev.lineas.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));

  const removeLine = (id: string) =>
    setData((prev) => ({
      ...prev,
      lineas: prev.lineas.length > 1 ? prev.lineas.filter((l) => l.id !== id) : prev.lineas,
    }));

  const handleLogo = async (file: File | undefined) => {
    setLogoError("");
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setLogoError("Sube un PNG o un JPG.");
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError("El logo pesa más de 2 MB.");
      return;
    }
    try {
      set("logo", await readLogo(file));
    } catch {
      setLogoError("No pudimos leer la imagen. Prueba con otra.");
    }
  };

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    void handleLogo(e.dataTransfer.files?.[0]);
  };

  const buildPdf = async () => {
    const { buildQuotePdf } = await import("../../lib/cotizador/pdf");
    return buildQuotePdf(data);
  };

  const c = computeQuote(data);
  const fileName = quoteFileName(data);
  const curso = c.lineas[0]?.concepto || "la capacitación";
  const saludo = data.contacto.trim() ? `Hola ${data.contacto.trim().split(/\s+/)[0]}` : "Hola";
  const numeroTxt = c.hasNumero ? ` N° ${data.numero.trim()}` : "";
  const shareText = `${saludo}, te envío la cotización${numeroTxt} para ${curso}, por un total de ${formatCLP(c.total)}. Cualquier duda, me escribes.`;

  const handleDownload = async () => {
    setBusy(true);
    setStatus("");
    try {
      downloadBlob(await buildPdf(), fileName);
      track("quote_download", { plantilla: data.plantilla });
      setStatus("Listo. El PDF quedó en tu carpeta de descargas.");
      setShowCta(true);
    } catch {
      setStatus("No pudimos generar el PDF. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  const canShareFiles = () => {
    try {
      const probe = new File([""], "cotizacion.pdf", { type: "application/pdf" });
      return typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] });
    } catch {
      return false;
    }
  };

  const handleWhatsApp = async () => {
    setStatus("");
    const native = canShareFiles();
    // En computador se abre WhatsApp antes de generar el PDF, para que el navegador no bloquee la ventana.
    if (!native) window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noopener");
    setBusy(true);
    try {
      const blob = await buildPdf();
      if (native) {
        const file = new File([blob], fileName, { type: "application/pdf" });
        try {
          await navigator.share({ files: [file], text: shareText });
        } catch (err) {
          if ((err as DOMException)?.name !== "AbortError") throw err;
          return;
        }
        setStatus("");
      } else {
        downloadBlob(blob, fileName);
        setStatus("Descargamos el PDF: adjúntalo en el chat de WhatsApp que se abrió.");
      }
      setShowCta(true);
      track("quote_share", { method: native ? "whatsapp_nativo" : "whatsapp" });
    } catch {
      setStatus("No pudimos generar el PDF. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  const handleEmail = async () => {
    setStatus("");
    const subject = `Cotización${numeroTxt} · ${curso}`;
    const href = `mailto:${encodeURIComponent(data.clienteMail.trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(shareText)}`;
    setBusy(true);
    try {
      const blob = await buildPdf();
      downloadBlob(blob, fileName);
      window.location.href = href;
      setStatus("Descargamos el PDF: adjúntalo al correo que se abrió.");
      setShowCta(true);
      track("quote_share", { method: "email" });
    } catch {
      setStatus("No pudimos generar el PDF. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  const missingFields = () => {
    const missing: string[] = [];
    if (!c.lineas.some((l) => l.concepto)) missing.push("el curso");
    if (!data.cliente.trim()) missing.push("la empresa cliente");
    if (!data.otec.trim()) missing.push("los datos de tu OTEC");
    return missing;
  };

  const run = (action: Action, from: Origin, force = false) => {
    setOrigin(from);
    setShowCta(false);
    const missing = force ? [] : missingFields();
    if (missing.length) {
      setStatus("");
      setWarning({ action, missing });
      return;
    }
    setWarning(null);
    if (action === "download") void handleDownload();
    else if (action === "whatsapp") void handleWhatsApp();
    else void handleEmail();
  };

  const hasQuoteContent =
    data.cliente.trim() !== "" || data.lineas.some((l) => l.concepto.trim() || l.valor.trim());

  const handleNew = () => {
    if (hasQuoteContent && !confirmNew) {
      setConfirmNew(true);
      window.setTimeout(() => setConfirmNew(false), 5000);
      return;
    }
    setConfirmNew(false);
    const wasExample = data.otec === EXAMPLE_OTEC.otec;
    setData((prev) =>
      wasExample
        ? emptyQuote()
        : { ...emptyQuote(), ...Object.fromEntries(REMEMBERED_FIELDS.map((k) => [k, prev[k]])) },
    );
    setRutTouched({ otecRut: false, clienteRut: false, rutTitular: false });
    setOpenCliente(true);
    if (wasExample) setOpenOtec(true);
    setWarning(null);
    setShowCta(false);
    setOrigin("form");
    setStatus(wasExample ? "Formulario vacío: ya puedes armar tu cotización." : "Empezaste una cotización nueva. Los datos de tu OTEC se mantienen.");
  };

  const loadExample = () => {
    setData((prev) => ({
      ...prev,
      ...EXAMPLE_QUOTE,
      ...(prev.otec.trim() ? {} : EXAMPLE_OTEC),
      lineas: [
        newLine({
          concepto: "Soporte Vital Básico (RCP y DEA)",
          cantidad: "20",
          valor: "60000",
          modalidad: "Presencial",
          horas: "8",
          lugar: "Instalaciones del cliente, Santiago",
          fecha: "Por confirmar",
        }),
        newLine({ concepto: "Coffee break", cantidad: "20", valor: "3500" }),
      ],
    }));
    setOpenCliente(false);
    setWarning(null);
    setShowCta(false);
    setOrigin("form");
    setStatus("Cargamos un ejemplo. Para armar la tuya, usa «Nueva cotización».");
    track("quote_example", { origen: "formulario" });
  };

  const switchView = (next: "editar" | "ver") => {
    setView(next);
    const el = toolRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 76;
    if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
  };

  const plantillaName = data.plantilla === "simple" ? "Simple" : data.plantilla === "banda" ? "Banda" : "Clásica";

  const customColor = !ACENTOS.some((a) => a.value === data.acento.toLowerCase());
  const colorName = ACENTOS.find((a) => a.value === data.acento.toLowerCase())?.label ?? "Color propio";
  const designSummary = `${plantillaName} · ${colorName} · ${data.logo ? "con logo" : "sin logo"}`;

  const feedback = (where: Origin) =>
    origin !== where ? null : (
      <>
        {warning ? (
          <div className={styles.warning} role="alert">
            <p>Te falta {joinEs(warning.missing)}. ¿Quieres descargarla igual?</p>
            <div className={styles.warningActions}>
              <button type="button" className={styles.textBtn} onClick={() => run(warning.action, where, true)}>
                Descargar igual
              </button>
              <button
                type="button"
                className={styles.textBtn}
                onClick={() => {
                  setWarning(null);
                  if (warning.missing.includes("la empresa cliente")) setOpenCliente(true);
                  if (warning.missing.includes("los datos de tu OTEC")) setOpenOtec(true);
                }}
              >
                Seguir editando
              </button>
            </div>
          </div>
        ) : null}
        <p className={styles.status} role="status" aria-live="polite">
          {status}
        </p>
        {showCta ? (
          <p className={styles.cta}>
            ¿Y cuando la empresa acepte? Emite los certificados con MiCert.{" "}
            <Link href="/demo" onClick={() => track("quote_cta_demo", { origen: where })}>
              Prueba con 5 certificados <span aria-hidden="true">→</span>
            </Link>
          </p>
        ) : null}
      </>
    );
  const otecSummary = [data.otec.trim(), data.otecRut.trim()].filter(Boolean).join(" · ");
  const clienteSummary = [data.cliente.trim(), data.contacto.trim()].filter(Boolean).join(" · ");

  return (
    <div
      ref={toolRef}
      className={`${styles.shell} ${styles.tool} ${view === "ver" ? styles.viewVer : styles.viewEditar}`}
    >
      <div className={styles.tabs} role="tablist" aria-label="Cotizador">
        <button type="button" role="tab" aria-selected={view === "editar"} onClick={() => switchView("editar")}>
          Editar
        </button>
        <button type="button" role="tab" aria-selected={view === "ver"} onClick={() => switchView("ver")}>
          Ver cotización
        </button>
      </div>

      <div className={styles.previewCol}>
        <QuotePreview data={data} />
        <button
          type="button"
          className={`${styles.textBtn} ${styles.mobileOnly} ${styles.backToEdit}`}
          onClick={() => switchView("editar")}
        >
          Volver a editar
        </button>
      </div>

      <form className={styles.form} onSubmit={(e) => e.preventDefault()} noValidate>
        <div className={styles.formTop}>
          <button type="button" className={styles.textBtn} onClick={loadExample}>
            Ver un ejemplo
          </button>
          <button
            type="button"
            className={`${styles.textBtn} ${confirmNew ? styles.textBtnDanger : ""}`}
            onClick={handleNew}
          >
            {confirmNew ? "¿Borrar cliente y líneas? Haz clic para confirmar" : "Nueva cotización"}
          </button>
        </div>

        <div className={styles.card}>
          <button
            type="button"
            className={styles.cardToggle}
            aria-expanded={openDesign}
            aria-controls="panel-diseno"
            onClick={() => setOpenDesign((v) => !v)}
          >
            <span className={styles.rowToggleText}>
              <span className={styles.rowToggleTitle}>Diseño</span>
              <span className={styles.rowToggleValue}>{designSummary}</span>
            </span>
            <Chevron open={openDesign} />
          </button>
          {openDesign ? (
          <div id="panel-diseno" className={styles.cardBody}>
          <div>
            <p className={styles.groupLabel}>Logo</p>
            <label
              className={`${styles.dropzone} ${dragging ? styles.dropzoneActive : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              <input
                type="file"
                accept="image/png,image/jpeg"
                aria-label={data.logo ? "Cambiar el logo del OTEC" : "Subir el logo del OTEC"}
                onChange={(e) => {
                  void handleLogo(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {data.logo ? (
                <span className={styles.dropLogo}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={data.logo.dataUrl} alt="Logo cargado" />
                </span>
              ) : (
                <span className={styles.dropIcon} aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 16V4" />
                    <path d="M7 9l5-5 5 5" />
                    <path d="M4 20h16" />
                  </svg>
                </span>
              )}
              <span className={styles.dropText}>
                <span className={styles.dropTitle}>
                  {dragging ? "Suelta el logo aquí" : data.logo ? "Logo cargado" : "Arrastra tu logo aquí"}
                </span>
                <span className={styles.hint}>
                  {data.logo ? "Haz clic o arrastra otro para cambiarlo." : "O haz clic para elegirlo. PNG o JPG, hasta 2 MB."}
                </span>
              </span>
            </label>
            {logoError ? <p className={styles.error}>{logoError}</p> : null}
            {data.logo ? (
              <button type="button" className={styles.textBtn} onClick={() => set("logo", null)}>
                Quitar logo
              </button>
            ) : null}
          </div>

          <div>
            <p className={styles.groupLabel} id="plantilla-label">
              Plantilla
            </p>
            <div className={styles.templates} role="radiogroup" aria-labelledby="plantilla-label">
              {(["simple", "banda", "clasica"] as Plantilla[]).map((p) => {
                const active = data.plantilla === p;
                return (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`${styles.template} ${active ? styles.templateActive : ""}`}
                    onClick={() => set("plantilla", p)}
                  >
                    <span className={styles.thumb} aria-hidden="true">
                      {p === "banda" ? (
                        <span className={styles.thumbBand} style={{ background: data.acento }} />
                      ) : p === "clasica" ? (
                        <span className={styles.thumbCenter}>
                          <span className={styles.thumbDot} style={{ background: data.acento }} />
                          <span className={styles.thumbRule}>
                            <span style={{ background: data.acento }} />
                            <span className={styles.thumbRuleGap} />
                            <span style={{ background: data.acento }} />
                          </span>
                        </span>
                      ) : (
                        <span className={styles.thumbHead}>
                          <span className={styles.thumbDot} style={{ background: data.acento }} />
                          <span className={styles.thumbBar} style={{ width: 22, background: "var(--line-strong)" }} />
                        </span>
                      )}
                      <span className={styles.thumbBar} />
                      <span className={styles.thumbBar} style={{ width: "80%" }} />
                      <span className={styles.thumbBar} style={{ width: "60%" }} />
                      <span className={styles.thumbTotal} style={{ background: data.acento }} />
                    </span>
                    {p === "simple" ? "Simple" : p === "banda" ? "Banda" : "Clásica"}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className={styles.groupLabel}>Color</p>
            <div className={styles.swatches}>
              {ACENTOS.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  aria-label={`Color ${a.label}`}
                  aria-pressed={data.acento.toLowerCase() === a.value}
                  className={`${styles.swatch} ${data.acento.toLowerCase() === a.value ? styles.swatchActive : ""}`}
                  style={{ background: a.value }}
                  onClick={() => set("acento", a.value)}
                />
              ))}
              <span className={styles.customColor}>
                <label
                  className={`${styles.swatch} ${styles.swatchCustom} ${customColor ? styles.swatchActive : ""}`}
                  style={customColor ? { background: data.acento } : undefined}
                  title="Elegir otro color"
                >
                  <input
                    type="color"
                    value={data.acento}
                    onChange={(e) => set("acento", e.target.value)}
                    aria-label="Elegir otro color"
                  />
                </label>
                Otro
              </span>
            </div>
          </div>
          </div>
          ) : null}
        </div>

        <div className={styles.grid3}>
          <Field label="N° de cotización">
            <input className={styles.input} placeholder="Opcional" {...bind("numero")} />
          </Field>
          <FieldBox id="lbl-emision" label="Fecha de emisión" className={styles.emisionField}>
            <DatePicker
              aria-labelledby="lbl-emision"
              value={data.emision}
              onChange={(v) => set("emision", v || todayISO())}
              allowClear={false}
            />
          </FieldBox>
          <Field label="Válida por">
            <select
              className={styles.input}
              value={data.validez}
              onChange={(e) => {
                const next = e.target.value as QuoteData["validez"];
                setData((prev) => {
                  if (next !== "exacta" || prev.vence) return { ...prev, validez: next };
                  // Parte desde la fecha que ya se estaba mostrando.
                  const base = parseISODate(prev.emision) ?? new Date();
                  const dias = prev.validez === "exacta" ? 30 : Number(prev.validez);
                  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + dias);
                  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
                  return { ...prev, validez: next, vence: iso };
                });
              }}
            >
              <option value="15">15 días</option>
              <option value="30">30 días</option>
              <option value="60">60 días</option>
              <option value="exacta">Otra fecha</option>
            </select>
          </Field>
          {data.validez === "exacta" ? (
            <FieldBox id="lbl-vence" label="Válida hasta" className={styles.full}>
              <DatePicker
                aria-labelledby="lbl-vence"
                value={data.vence}
                onChange={(v) => set("vence", v)}
                min={data.emision}
              />
            </FieldBox>
          ) : null}
        </div>

        <div className={styles.collapsibles}>
          <button
            type="button"
            className={styles.rowToggle}
            aria-expanded={openOtec}
            aria-controls="panel-otec"
            onClick={() => setOpenOtec((v) => !v)}
          >
            <span className={styles.rowToggleText}>
              <span className={styles.rowToggleTitle}>Tu OTEC</span>
              <span className={`${styles.rowToggleValue} ${otecSummary ? "" : styles.rowTogglePlaceholder}`}>
                {otecSummary || "Razón social, RUT, dirección y correo"}
              </span>
            </span>
            <Chevron open={openOtec} />
          </button>
          {openOtec ? (
            <div id="panel-otec" className={`${styles.rowPanel} ${styles.grid2}`}>
              <Field label="Razón social">
                <input className={styles.input} autoComplete="organization" {...bind("otec")} />
              </Field>
              <Field label="RUT" error={rutError("otecRut")}>
                <input
                  className={`${styles.input} ${rutError("otecRut") ? styles.inputInvalid : ""}`}
                  placeholder="76.123.456-7"
                  {...bindRut("otecRut")}
                />
              </Field>
              <Field label="Dirección">
                <input className={styles.input} autoComplete="street-address" {...bind("otecDir")} />
              </Field>
              <Field label="Correo para órdenes de compra">
                <input className={styles.input} type="email" autoComplete="email" {...bind("otecMail")} />
              </Field>
            </div>
          ) : null}

          <button
            type="button"
            className={styles.rowToggle}
            aria-expanded={openCliente}
            aria-controls="panel-cliente"
            onClick={() => setOpenCliente((v) => !v)}
          >
            <span className={styles.rowToggleText}>
              <span className={styles.rowToggleTitle}>Empresa cliente</span>
              <span className={`${styles.rowToggleValue} ${clienteSummary ? "" : styles.rowTogglePlaceholder}`}>
                {clienteSummary || "A quién le envías la cotización"}
              </span>
            </span>
            <Chevron open={openCliente} />
          </button>
          {openCliente ? (
            <div id="panel-cliente" className={`${styles.rowPanel} ${styles.grid2}`}>
              <Field label="Razón social">
                <input className={styles.input} {...bind("cliente")} />
              </Field>
              <Field label="RUT" error={rutError("clienteRut")}>
                <input
                  className={`${styles.input} ${rutError("clienteRut") ? styles.inputInvalid : ""}`}
                  {...bindRut("clienteRut")}
                />
              </Field>
              <Field label="Quién solicita">
                <input className={styles.input} {...bind("contacto")} />
              </Field>
              <Field label="Cargo">
                <input className={styles.input} {...bind("cargo")} />
              </Field>
              <Field label="Correo" className={styles.full}>
                <input className={styles.input} type="email" {...bind("clienteMail")} />
              </Field>
            </div>
          ) : null}
        </div>

        <div className={styles.lines}>
          <div className={`${styles.lineGrid} ${styles.lineHead}`} aria-hidden="true">
            <span>Concepto</span>
            <span>Cant.</span>
            <span>Valor unitario</span>
            <span />
          </div>
          {data.lineas.map((l, i) => {
            const detalle = lineDetail(l);
            const open = openLines.includes(l.id);
            return (
              <div key={l.id} className={styles.lineItem}>
              <div className={styles.lineGrid}>
                <input
                  className={styles.input}
                  aria-label={`Concepto de la línea ${i + 1}`}
                  placeholder={i === 0 ? "Ej: Curso de primeros auxilios" : "Ej: Coffee break"}
                  value={l.concepto}
                  onChange={(e) => updateLine(l.id, { concepto: e.target.value })}
                />
                <input
                  className={styles.input}
                  aria-label={`Cantidad de la línea ${i + 1}`}
                  inputMode="numeric"
                  value={l.cantidad}
                  onChange={(e) => updateLine(l.id, { cantidad: e.target.value.replace(/\D/g, "") })}
                />
                <input
                  className={styles.input}
                  aria-label={`Valor unitario de la línea ${i + 1}`}
                  inputMode="numeric"
                  placeholder="$"
                  value={formatThousands(l.valor)}
                  onChange={(e) => updateLine(l.id, { valor: e.target.value.replace(/\D/g, "") })}
                />
                <button
                  type="button"
                  className={styles.iconBtn}
                  aria-label={`Eliminar la línea ${i + 1}`}
                  disabled={data.lineas.length === 1}
                  onClick={() => removeLine(l.id)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
                {open ? (
                  <div className={`${styles.lineDetail} ${styles.grid2}`} id={`detalle-${l.id}`}>
                    <Field label="Modalidad">
                      <select
                        className={styles.input}
                        value={l.modalidad}
                        onChange={(e) => updateLine(l.id, { modalidad: e.target.value })}
                      >
                        <option value="">Sin indicar</option>
                        {MODALIDADES.map((m) => (
                          <option key={m}>{m}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Horas">
                      <input
                        className={styles.input}
                        inputMode="numeric"
                        value={l.horas}
                        onChange={(e) => updateLine(l.id, { horas: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                      />
                    </Field>
                    <Field label="Lugar">
                      <input
                        className={styles.input}
                        placeholder="Ej: Instalaciones del cliente"
                        value={l.lugar}
                        onChange={(e) => updateLine(l.id, { lugar: e.target.value })}
                      />
                    </Field>
                    <Field label="Fecha">
                      <input
                        className={styles.input}
                        placeholder="Ej: Por confirmar"
                        value={l.fecha}
                        onChange={(e) => updateLine(l.id, { fecha: e.target.value })}
                      />
                    </Field>
                    <Field label="Descripción" className={styles.full}>
                      <input
                        className={styles.input}
                        placeholder="Ej: Incluye manual y certificado"
                        value={l.descripcion}
                        onChange={(e) => updateLine(l.id, { descripcion: e.target.value })}
                      />
                    </Field>
                    <button type="button" className={`${styles.textBtn} ${styles.full}`} onClick={() => toggleLine(l.id)}>
                      Listo
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className={styles.lineDetailToggle}
                    aria-expanded={false}
                    aria-controls={`detalle-${l.id}`}
                    onClick={() => toggleLine(l.id)}
                  >
                    {detalle ? (
                      <>
                        <span className={styles.lineDetailText}>{detalle.replace(/\n/g, " · ")}</span>
                        <span className={styles.lineDetailEdit}>Editar</span>
                      </>
                    ) : (
                      <span>+ Detalle (modalidad, horas, lugar, fecha)</span>
                    )}
                  </button>
                )}
              </div>
            );
          })}
          <button
            type="button"
            className={styles.textBtn}
            onClick={() => setData((prev) => ({ ...prev, lineas: [...prev.lineas, newLine()] }))}
          >
            + Agregar línea
          </button>
        </div>

        <div className={styles.grid2}>
          <Field label="Descuento %">
            <input
              className={styles.input}
              inputMode="numeric"
              placeholder="0"
              value={data.descuento}
              onChange={(e) => set("descuento", e.target.value.replace(/\D/g, "").slice(0, 3))}
            />
          </Field>
          <Field label="IVA">
            <select className={styles.input} {...bind("iva")}>
              <option value="exento">Exento</option>
              <option value="afecto">Afecto 19%</option>
            </select>
          </Field>
        </div>

        <details className={styles.details}>
          <summary>
            <span>Más detalles</span>
            <span className={styles.summaryHint}>
              SENCE, pago, notas, firma
              <Chevron />
            </span>
          </summary>
          <div className={`${styles.detailsBody} ${styles.grid2}`}>
            <Field label="Código SENCE" className={styles.full}>
              <input className={styles.input} inputMode="numeric" placeholder="Opcional" {...bind("sence")} />
            </Field>
            <p className={`${styles.subhead} ${styles.full}`}>Contratación y pago</p>
            <Field label="Documento de contratación">
              <select className={styles.input} {...bind("documento")}>
                {DOCUMENTOS_CONTRATACION.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Condición de pago">
              <select className={styles.input} {...bind("condicion")}>
                {CONDICIONES_PAGO.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
            {data.condicion === "otra" ? (
              <Field label="Condición acordada" className={styles.full}>
                <input
                  className={styles.input}
                  placeholder="Ej: Pago en 3 cuotas mensuales"
                  {...bind("condicionOtra")}
                />
              </Field>
            ) : null}
            <p className={`${styles.subhead} ${styles.full}`}>Contenido y firma</p>
            <Field label="Qué incluye (una línea por ítem)" className={styles.full}>
              <textarea className={styles.input} {...bind("incluye")} />
            </Field>
            <Field label="Notas" className={styles.full}>
              <textarea className={styles.input} placeholder="Ej: Precio especial de fin de año" {...bind("notas")} />
            </Field>
            <Field label="Firma">
              <input className={styles.input} placeholder="Nombre y apellido" {...bind("firma")} />
            </Field>
            <Field label="Cargo">
              <input className={styles.input} {...bind("firmaCargo")} />
            </Field>
            <p className={`${styles.subhead} ${styles.full}`}>
              Datos de transferencia <span>(opcional, solo aparecen si los completas)</span>
            </p>
            <Field label="Banco">
              <input className={styles.input} {...bind("banco")} />
            </Field>
            <Field label="Tipo de cuenta">
              <select className={styles.input} {...bind("tipoCuenta")}>
                {TIPOS_DE_CUENTA.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="N° de cuenta">
              <input className={styles.input} inputMode="numeric" {...bind("nCuenta")} />
            </Field>
            <Field label="RUT del titular" error={rutError("rutTitular")}>
              <input
                className={`${styles.input} ${rutError("rutTitular") ? styles.inputInvalid : ""}`}
                {...bindRut("rutTitular")}
              />
            </Field>
            <Field label="Correo para el comprobante" className={styles.full}>
              <input className={styles.input} type="email" {...bind("mailPago")} />
            </Field>
          </div>
        </details>

        <div className={styles.actions}>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={() => run("download", "form")}
            disabled={busy}
          >
            {busy && origin === "form" ? "Generando PDF…" : "Descargar PDF"}
          </button>
          <div className={styles.secondaryActions}>
            <button type="button" className={styles.textBtn} onClick={() => run("whatsapp", "form")} disabled={busy}>
              Compartir por WhatsApp
            </button>
            <button type="button" className={styles.textBtn} onClick={() => run("email", "form")} disabled={busy}>
              Enviar por correo
            </button>
          </div>
          {feedback("form")}
          <button type="button" className={`${styles.textBtn} ${styles.mobileOnly}`} onClick={() => switchView("ver")}>
            Ver cotización
          </button>
          <p className={styles.privacy}>
            Tus datos no salen de este navegador: el PDF se genera aquí y no lo guardamos en ningún servidor.
          </p>
        </div>
      </form>
    </div>
  );
}
