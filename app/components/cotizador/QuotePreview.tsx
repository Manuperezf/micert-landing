"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { computeQuote, formatCLP, type QuoteData } from "../../lib/cotizador/quote";
import styles from "./cotizador.module.css";

// La hoja mide 816 x 1056 px (carta a 96 ppp) y se escala al ancho disponible.
// Las medidas son las mismas que usa el PDF (1 px = 0,75 pt).
const SHEET_W = 816;
const SHEET_H = 1056;

const INK = "#262626";
const MUTED = "#65645d";
const FAINT = "#a3a199";
const LINE = "#e6e4da";

const sheet: CSSProperties = {
  boxSizing: "border-box",
  width: SHEET_W,
  minHeight: SHEET_H,
  padding: "56px 64px 40px",
  display: "flex",
  flexDirection: "column",
  gap: 22,
  background: "#fff",
  color: INK,
  fontFamily: "var(--sans)",
  fontSize: 12,
  lineHeight: 1.5,
  letterSpacing: 0,
};

const muted: CSSProperties = { color: MUTED };
const tableCols: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 70px 100px 110px",
  gap: 12,
};

function Ph({ value, placeholder, style }: { value: string; placeholder: string; style?: CSSProperties }) {
  return <span style={{ ...style, ...(value ? null : { color: FAINT }) }}>{value || placeholder}</span>;
}

function Block({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
      <div style={{ ...muted, marginBottom: 2 }}>{label}</div>
      {children}
    </div>
  );
}

export default function QuotePreview({ data }: { data: QuoteData }) {
  const c = computeQuote(data);
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  const [height, setHeight] = useState(SHEET_H);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    const update = () => {
      setScale(outer.clientWidth / SHEET_W);
      setHeight(inner.offsetHeight);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(outer);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);

  const otec = data.otec.trim();
  const otecRut = data.otecRut.trim();
  const banda = data.plantilla === "banda";
  const accent = data.acento;

  const logoOrInitials = (onAccent: boolean) =>
    data.logo ? (
      <span
        style={
          onAccent
            ? { display: "flex", padding: "4px 8px", borderRadius: 5, background: "#fff" }
            : { display: "flex" }
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={data.logo.dataUrl}
          alt=""
          style={{ maxWidth: onAccent ? 140 : 150, maxHeight: onAccent ? 40 : 48, objectFit: "contain" }}
        />
      </span>
    ) : (
      <span
        style={{
          width: 40,
          height: 40,
          flex: "none",
          borderRadius: 8,
          background: onAccent ? "#fff" : accent,
          color: onAccent ? accent : "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 600,
          fontSize: 14,
        }}
      >
        {c.iniciales || "·"}
      </span>
    );

  const clasica = data.plantilla === "clasica";
  const clasicaHeader = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center" }}>
      {data.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={data.logo.dataUrl} alt="" style={{ maxWidth: 160, maxHeight: 52, objectFit: "contain" }} />
      ) : (
        logoOrInitials(false)
      )}
      <div style={{ display: "flex", flexDirection: "column" }}>
        <Ph value={otec} placeholder="Nombre de tu OTEC" style={{ fontSize: 14, fontWeight: 600 }} />
        {otecRut ? <span style={muted}>RUT {otecRut}</span> : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, width: "100%", marginTop: 2 }}>
        <span style={{ flex: 1, height: 1, background: accent }} />
        <span style={{ fontSize: 20, color: accent }}>
          Cotización{c.hasNumero ? ` N° ${data.numero.trim()}` : ""}
        </span>
        <span style={{ flex: 1, height: 1, background: accent }} />
      </div>
    </div>
  );

  const header = clasica ? clasicaHeader : (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 24,
        ...(banda
          ? { margin: "-56px -64px 10px", padding: "24px 64px", minHeight: 96, boxSizing: "border-box", background: accent, color: "#fff" }
          : null),
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
        {logoOrInitials(banda)}
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <Ph
            value={otec}
            placeholder="Nombre de tu OTEC"
            style={{ fontSize: 14, fontWeight: 600, ...(banda && otec ? { color: "#fff" } : null) }}
          />
          {otecRut ? <span style={banda ? undefined : muted}>RUT {otecRut}</span> : null}
        </div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontSize: 26, lineHeight: 1.2 }}>Cotización</div>
        {c.hasNumero ? <div style={banda ? undefined : muted}>N° {data.numero.trim()}</div> : null}
      </div>
    </div>
  );

  const condiciones = [
    data.pago.trim() ? `${data.pago.trim()}.` : "",
    data.otecMail.trim() ? `Para confirmar, envía la orden de compra a ${data.otecMail.trim()}.` : "",
    c.hasSence
      ? `Código SENCE ${data.sence.trim()}. Imputable a franquicia tributaria, sujeto a los requisitos de la empresa.`
      : "",
    "Valores en pesos chilenos.",
  ].filter(Boolean);

  const contacto = [data.contacto.trim(), data.cargo.trim()].filter(Boolean).join(", ");
  const lineas = c.lineas.length ? c.lineas : null;

  return (
    <div className={styles.previewFrame}>
      <div
        ref={outerRef}
        className={styles.previewScaler}
        style={{ height: Math.ceil(height * scale) }}
        role="img"
        aria-label="Vista previa de la cotización"
      >
        <div ref={innerRef} className={styles.previewInner} style={{ transform: `scale(${scale})` }}>
          <div style={sheet}>
            {header}

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: 24,
                padding: banda || clasica ? "0 0 16px" : "16px 0",
                borderTop: banda || clasica ? "none" : `1px solid ${LINE}`,
                borderBottom: `1px solid ${LINE}`,
              }}
            >
              <Block label="Para">
                <Ph value={data.cliente.trim()} placeholder="Empresa cliente" style={{ fontWeight: 600 }} />
                {data.clienteRut.trim() ? <span>RUT {data.clienteRut.trim()}</span> : null}
                {contacto ? <span>{contacto}</span> : null}
                {data.clienteMail.trim() ? <span>{data.clienteMail.trim()}</span> : null}
              </Block>
              <Block label="De">
                <Ph value={otec} placeholder="Tu OTEC" style={{ fontWeight: 600 }} />
                {data.otecDir.trim() ? <span>{data.otecDir.trim()}</span> : null}
                {data.otecMail.trim() ? <span>{data.otecMail.trim()}</span> : null}
              </Block>
              <Block label="Fechas">
                <span>Emisión: {c.emisionTxt}</span>
                {c.venceTxt ? <span>Válida hasta: {c.venceTxt}</span> : null}
              </Block>
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ ...tableCols, ...muted, paddingBottom: 8, borderBottom: `1px solid ${INK}` }}>
                <span>Descripción</span>
                <span style={{ textAlign: "right" }}>Cant.</span>
                <span style={{ textAlign: "right" }}>Valor unit.</span>
                <span style={{ textAlign: "right" }}>Total</span>
              </div>
              {lineas ? (
                lineas.map((l, i) => (
                  <div key={l.id} style={{ ...tableCols, padding: "11px 0", borderBottom: `1px solid ${LINE}` }}>
                    <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                      <Ph value={l.concepto} placeholder="Concepto" style={{ fontWeight: 600 }} />
                      {i === 0 && c.detalleCurso ? <span style={muted}>{c.detalleCurso}</span> : null}
                    </span>
                    <span style={{ textAlign: "right" }}>{l.cantidad}</span>
                    <span style={{ textAlign: "right" }}>{formatCLP(l.unitario)}</span>
                    <span style={{ textAlign: "right" }}>{formatCLP(l.total)}</span>
                  </div>
                ))
              ) : (
                <div style={{ ...tableCols, padding: "11px 0", borderBottom: `1px solid ${LINE}`, color: FAINT }}>
                  <span style={{ fontWeight: 600 }}>Curso</span>
                  <span style={{ textAlign: "right" }}>0</span>
                  <span style={{ textAlign: "right" }}>$0</span>
                  <span style={{ textAlign: "right" }}>$0</span>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 14 }}>
                <div style={{ width: 280, display: "flex", flexDirection: "column", gap: 5 }}>
                  {c.descuentoPct > 0 ? (
                    <>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={muted}>Subtotal</span>
                        <span>{formatCLP(c.subtotal)}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={muted}>Descuento {c.descuentoPct}%</span>
                        <span>-{formatCLP(c.descuento)}</span>
                      </div>
                    </>
                  ) : null}
                  {c.afecto ? (
                    <>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={muted}>Neto</span>
                        <span>{formatCLP(c.neto)}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={muted}>IVA 19%</span>
                        <span>{formatCLP(c.iva)}</span>
                      </div>
                    </>
                  ) : null}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      marginTop: 6,
                      paddingTop: 10,
                      borderTop: `1px solid ${INK}`,
                    }}
                  >
                    <span>{c.totalLabel}</span>
                    <span style={{ fontSize: 20, fontWeight: 600, color: accent }}>{formatCLP(c.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 32 }}>
              <div>
                {c.incluye.length ? (
                  <Block label="Incluye">
                    {c.incluye.map((item, i) => (
                      <span key={i}>{item}</span>
                    ))}
                  </Block>
                ) : null}
              </div>
              <Block label="Condiciones">
                {condiciones.map((item, i) => (
                  <span key={i}>{item}</span>
                ))}
              </Block>
            </div>

            {c.hasNotas || c.hasBanco ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 32 }}>
                <div>
                  {c.hasNotas ? (
                    <Block label="Notas">
                      <span style={{ whiteSpace: "pre-line" }}>{data.notas.trim()}</span>
                    </Block>
                  ) : null}
                </div>
                <div>
                  {c.hasBanco ? (
                    <Block label="Datos para transferencia">
                      <span>
                        {data.banco.trim()} · {data.tipoCuenta} N° {data.nCuenta.trim()}
                      </span>
                      <span>
                        {[otec ? `Titular: ${otec}` : "", data.rutTitular.trim() ? `RUT ${data.rutTitular.trim()}` : ""]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                      {data.mailPago.trim() ? <span>Comprobante a {data.mailPago.trim()}</span> : null}
                    </Block>
                  ) : null}
                </div>
              </div>
            ) : null}

            {data.firma.trim() || data.firmaCargo.trim() ? (
              <div style={{ display: "flex", flexDirection: "column", marginTop: 4 }}>
                {data.firma.trim() ? <span style={{ fontWeight: 600 }}>{data.firma.trim()}</span> : null}
                <span style={muted}>{[data.firmaCargo.trim(), otec].filter(Boolean).join(", ")}</span>
              </div>
            ) : null}

            <div
              style={{
                marginTop: "auto",
                display: "flex",
                justifyContent: "space-between",
                gap: 16,
                fontSize: 10,
                color: "#8a8982",
              }}
            >
              <span>Documento no válido como factura</span>
              <span>Hecho con MiCert · micert.cl</span>
            </div>
          </div>
        </div>
      </div>
      <p className={styles.previewNote}>Vista previa · PDF tamaño carta</p>
    </div>
  );
}
