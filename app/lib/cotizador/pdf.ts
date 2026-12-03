// PDF tamaño carta de la cotización. Se genera en el navegador y jsPDF se carga
// solo cuando el usuario descarga, para no pesar en la carga de la página.
// Las medidas siguen la vista previa: 1 px de la vista previa (816 px de ancho)
// equivale a 0,75 pt del PDF (612 pt de ancho).

import type { jsPDF as JsPDF } from "jspdf";
import { computeQuote, formatCLP, hexToRgb, type QuoteData } from "./quote";

const PAGE_W = 612;
const PAGE_H = 792;
const MX = 48;
const TOP = 42;
const BOTTOM = 52;
const CONTENT_W = PAGE_W - MX * 2;

const INK: [number, number, number] = [38, 38, 38];
const MUTED: [number, number, number] = [101, 100, 93];
const FAINT: [number, number, number] = [138, 137, 130];
const LINE: [number, number, number] = [230, 228, 218];

const BODY = 9;
const LEAD = 13.5;

// Inter Tight, la tipografía de micert.cl, en TTF estático (regular y seminegrita),
// generado desde el archivo variable del sitio (SIL OFL 1.1).
const FONT = "InterTight";
const FONT_FILES = {
  normal: "/fonts/cotizador/InterTight-Regular.ttf",
  bold: "/fonts/cotizador/InterTight-SemiBold.ttf",
} as const;

let fontCache: Promise<Record<keyof typeof FONT_FILES, string>> | null = null;

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + 0x8000)));
  }
  return btoa(binary);
}

function loadFonts() {
  if (!fontCache) {
    fontCache = Promise.all(
      (Object.keys(FONT_FILES) as (keyof typeof FONT_FILES)[]).map(async (style) => {
        const res = await fetch(FONT_FILES[style]);
        const type = res.headers.get("content-type") ?? "";
        if (!res.ok || type.includes("text/html")) throw new Error(`font ${style}`);
        return [style, toBase64(await res.arrayBuffer())] as const;
      }),
    )
      .then((entries) => Object.fromEntries(entries) as Record<keyof typeof FONT_FILES, string>)
      .catch((err) => {
        fontCache = null;
        throw err;
      });
  }
  return fontCache;
}

export async function buildQuotePdf(d: QuoteData): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter", compress: true });
  // Cada documento nuevo necesita registrar las fuentes, vengan de la red o del caché.
  let family = "helvetica";
  try {
    const fonts = await loadFonts();
    for (const style of Object.keys(FONT_FILES) as (keyof typeof FONT_FILES)[]) {
      const file = `${FONT}-${style}.ttf`;
      doc.addFileToVFS(file, fonts[style]);
      doc.addFont(file, FONT, style);
    }
    family = FONT;
  } catch {
    // Si la fuente no carga, el PDF sale igual con Helvetica.
  }
  const c = computeQuote(d);
  const accent = hexToRgb(d.acento);

  doc.setProperties({
    title: d.numero.trim() ? `Cotización N° ${d.numero.trim()}` : "Cotización",
    subject: "Cotización de capacitación",
    author: d.otec.trim() || "OTEC",
    creator: "MiCert · micert.cl",
  });

  let y = TOP;

  const color = (rgb: [number, number, number]) => doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  const font = (style: "normal" | "bold", size = BODY) => {
    doc.setFont(family, style);
    doc.setFontSize(size);
  };
  const hline = (y0: number, rgb = LINE, width = 0.75) => {
    doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
    doc.setLineWidth(width);
    doc.line(MX, y0, PAGE_W - MX, y0);
  };
  const wrap = (text: string, width: number) => doc.splitTextToSize(text, width) as string[];
  const footer = () => {
    font("normal", 7.5);
    color(FAINT);
    doc.text("Documento no válido como factura", MX, PAGE_H - 30);
    const label = "Hecho con MiCert · micert.cl";
    const w = doc.getTextWidth(label);
    doc.textWithLink(label, PAGE_W - MX - w, PAGE_H - 30, { url: "https://micert.cl/cotizador" });
  };
  const ensure = (h: number) => {
    if (y + h > PAGE_H - BOTTOM) {
      footer();
      doc.addPage();
      y = TOP;
    }
  };

  /* Encabezado ------------------------------------------------------------ */
  const drawLogo = (x: number, yTop: number, maxW: number, maxH: number) => {
    if (!d.logo) return 0;
    const ratio = Math.min(maxW / d.logo.width, maxH / d.logo.height);
    const w = d.logo.width * ratio;
    const h = d.logo.height * ratio;
    const format = d.logo.dataUrl.startsWith("data:image/jpeg") ? "JPEG" : "PNG";
    doc.addImage(d.logo.dataUrl, format, x, yTop + (maxH - h) / 2, w, h);
    return w;
  };
  const drawInitials = (x: number, yTop: number, size: number, onAccent: boolean) => {
    if (onAccent) doc.setFillColor(255, 255, 255);
    else doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.roundedRect(x, yTop, size, size, 6, 6, "F");
    font("bold", 10.5);
    if (onAccent) color(accent);
    else doc.setTextColor(255, 255, 255);
    doc.text(c.iniciales || "·", x + size / 2, yTop + size / 2 + 3.5, { align: "center" });
    return size;
  };

  const otecName = d.otec.trim();
  const otecRut = d.otecRut.trim() ? `RUT ${d.otecRut.trim()}` : "";

  if (d.plantilla === "banda") {
    const bandH = 72;
    doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.rect(0, 0, PAGE_W, bandH, "F");
    const logoTop = 18;
    let x = MX;
    if (d.logo) {
      const maxW = 105;
      const maxH = 30;
      const ratio = Math.min(maxW / d.logo.width, maxH / d.logo.height);
      const boxW = d.logo.width * ratio + 12;
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(x, logoTop - 3, boxW, maxH + 6, 4, 4, "F");
      drawLogo(x + 6, logoTop, maxW, maxH);
      x += boxW + 10;
    } else {
      x += drawInitials(x, logoTop, 30, true) + 10;
    }
    doc.setTextColor(255, 255, 255);
    if (otecName) {
      font("bold", 10.5);
      doc.text(otecName, x, logoTop + 12);
    }
    if (otecRut) {
      font("normal", BODY);
      doc.text(otecRut, x, logoTop + 25);
    }
    doc.setFont(family, "normal");
    doc.setFontSize(19.5);
    doc.text("Cotización", PAGE_W - MX, logoTop + 14, { align: "right" });
    if (c.hasNumero) {
      font("normal", BODY);
      doc.text(`N° ${d.numero.trim()}`, PAGE_W - MX, logoTop + 28, { align: "right" });
    }
    y = bandH + 10;
  } else if (d.plantilla === "clasica") {
    const cx = PAGE_W / 2;
    if (d.logo) {
      const maxW = 120;
      const maxH = 39;
      const ratio = Math.min(maxW / d.logo.width, maxH / d.logo.height);
      drawLogo(cx - (d.logo.width * ratio) / 2, y, maxW, maxH);
      y += maxH + 12;
    } else {
      drawInitials(cx - 15, y, 30, false);
      y += 30 + 12;
    }
    if (otecName) {
      font("bold", 10.5);
      color(INK);
      doc.text(otecName, cx, y + 8, { align: "center" });
      y += 14;
    }
    if (otecRut) {
      font("normal", BODY);
      color(MUTED);
      doc.text(otecRut, cx, y + 8, { align: "center" });
      y += 13;
    }
    y += 16;
    const title = c.hasNumero ? `Cotización N° ${d.numero.trim()}` : "Cotización";
    doc.setFont(family, "normal");
    doc.setFontSize(15);
    color(accent);
    const tw = doc.getTextWidth(title);
    doc.text(title, cx, y + 5, { align: "center" });
    doc.setDrawColor(accent[0], accent[1], accent[2]);
    doc.setLineWidth(0.75);
    doc.line(MX, y, cx - tw / 2 - 12, y);
    doc.line(cx + tw / 2 + 12, y, PAGE_W - MX, y);
    y += 22;
  } else {
    let x = MX;
    x += (d.logo ? drawLogo(x, y, 112, 36) : drawInitials(x, y + 3, 30, false)) + 9;
    color(INK);
    if (otecName) {
      font("bold", 10.5);
      doc.text(otecName, x, y + 15);
    }
    if (otecRut) {
      font("normal", BODY);
      color(MUTED);
      doc.text(otecRut, x, y + 28);
    }
    color(INK);
    doc.setFont(family, "normal");
    doc.setFontSize(19.5);
    doc.text("Cotización", PAGE_W - MX, y + 16, { align: "right" });
    if (c.hasNumero) {
      font("normal", BODY);
      color(MUTED);
      doc.text(`N° ${d.numero.trim()}`, PAGE_W - MX, y + 30, { align: "right" });
    }
    y += 36 + 21;
  }

  /* Para / De / Fechas ---------------------------------------------------- */
  const colGap = 18;
  const colW = (CONTENT_W - colGap * 2) / 3;
  const columns: { label: string; lines: { text: string; bold?: boolean }[] }[] = [
    {
      label: "Para",
      lines: [
        { text: d.cliente.trim(), bold: true },
        { text: d.clienteRut.trim() ? `RUT ${d.clienteRut.trim()}` : "" },
        { text: [d.contacto.trim(), d.cargo.trim()].filter(Boolean).join(", ") },
        { text: d.clienteMail.trim() },
      ],
    },
    {
      label: "De",
      lines: [
        { text: otecName, bold: true },
        { text: d.otecDir.trim() },
        { text: d.otecMail.trim() },
      ],
    },
    {
      label: "Fechas",
      lines: [
        { text: c.emisionTxt ? `Emisión: ${c.emisionTxt}` : "" },
        { text: c.venceTxt ? `Válida hasta: ${c.venceTxt}` : "" },
      ],
    },
  ];
  const colLines = columns.map((col) =>
    col.lines
      .filter((l) => l.text)
      .flatMap((l) => {
        font(l.bold ? "bold" : "normal");
        return wrap(l.text, colW).map((t) => ({ text: t, bold: l.bold }));
      }),
  );
  const infoH = 12 + LEAD + Math.max(1, ...colLines.map((l) => l.length)) * LEAD + 6;
  if (d.plantilla === "simple") hline(y);
  columns.forEach((col, i) => {
    const x = MX + i * (colW + colGap);
    let yy = y + 12 + 8;
    font("normal");
    color(MUTED);
    doc.text(col.label, x, yy);
    colLines[i].forEach((l) => {
      yy += LEAD;
      font(l.bold ? "bold" : "normal");
      color(INK);
      doc.text(l.text, x, yy);
    });
  });
  y += infoH;
  hline(y);
  y += 22;

  /* Detalle ---------------------------------------------------------------- */
  const wTotal = 82;
  const wUnit = 75;
  const wCant = 52;
  const gap = 9;
  const xTotal = PAGE_W - MX;
  const xUnit = xTotal - wTotal - gap;
  const xCant = xUnit - wUnit - gap;
  const descW = xCant - wCant - gap - MX;

  const tableHeader = () => {
    font("normal");
    color(MUTED);
    doc.text("Descripción", MX, y);
    doc.text("Cant.", xCant, y, { align: "right" });
    doc.text("Valor unit.", xUnit, y, { align: "right" });
    doc.text("Total", xTotal, y, { align: "right" });
    y += 7;
    hline(y, INK, 0.75);
    y += 8;
  };
  tableHeader();

  const lineas = c.lineas.length ? c.lineas : [{ id: "x", concepto: "", cantidad: 0, unitario: 0, total: 0 }];
  lineas.forEach((l, i) => {
    font("bold");
    const conceptLines = wrap(l.concepto || "Concepto", descW);
    font("normal");
    const detailLines = i === 0 && c.detalleCurso ? wrap(c.detalleCurso, descW) : [];
    const rowH = 8 + (conceptLines.length + detailLines.length) * LEAD + 4;
    if (y + rowH > PAGE_H - BOTTOM) {
      footer();
      doc.addPage();
      y = TOP;
      tableHeader();
    }
    let yy = y + 10;
    font("bold");
    color(l.concepto ? INK : FAINT);
    conceptLines.forEach((t, k) => doc.text(t, MX, yy + k * LEAD));
    font("normal");
    color(INK);
    doc.text(String(l.cantidad), xCant, yy, { align: "right" });
    doc.text(formatCLP(l.unitario), xUnit, yy, { align: "right" });
    doc.text(formatCLP(l.total), xTotal, yy, { align: "right" });
    yy += conceptLines.length * LEAD;
    color(MUTED);
    detailLines.forEach((t, k) => doc.text(t, MX, yy + k * LEAD));
    y += rowH;
    hline(y);
  });

  /* Totales ---------------------------------------------------------------- */
  const totalsRows: [string, string][] = [];
  if (c.descuentoPct > 0) {
    totalsRows.push(["Subtotal", formatCLP(c.subtotal)]);
    totalsRows.push([`Descuento ${c.descuentoPct}%`, `-${formatCLP(c.descuento)}`]);
  }
  if (c.afecto) {
    totalsRows.push(["Neto", formatCLP(c.neto)]);
    totalsRows.push(["IVA 19%", formatCLP(c.iva)]);
  }
  ensure(16 + totalsRows.length * 15 + 34);
  const tX = PAGE_W - MX - 210;
  y += 16;
  totalsRows.forEach(([label, value]) => {
    font("normal");
    color(MUTED);
    doc.text(label, tX, y);
    color(INK);
    doc.text(value, xTotal, y, { align: "right" });
    y += 15;
  });
  y += 2;
  doc.setDrawColor(INK[0], INK[1], INK[2]);
  doc.setLineWidth(0.75);
  doc.line(tX, y, xTotal, y);
  y += 18;
  font("normal");
  color(INK);
  doc.text(c.totalLabel, tX, y);
  font("bold", 15);
  color(accent);
  doc.text(formatCLP(c.total), xTotal, y + 1, { align: "right" });
  y += 30;

  /* Bloques en dos columnas ------------------------------------------------ */
  const halfGap = 24;
  const halfW = (CONTENT_W - halfGap) / 2;
  const twoColumns = (
    left: { label: string; lines: string[] } | null,
    right: { label: string; lines: string[] } | null,
  ) => {
    const prep = (block: { label: string; lines: string[] } | null) => {
      if (!block || !block.lines.length) return null;
      font("normal");
      return { label: block.label, lines: block.lines.flatMap((t) => wrap(t, halfW)) };
    };
    const L = prep(left);
    const R = prep(right);
    if (!L && !R) return;
    const h = LEAD + Math.max(L?.lines.length ?? 0, R?.lines.length ?? 0) * LEAD;
    ensure(h + 8);
    [L, R].forEach((block, i) => {
      if (!block) return;
      const x = MX + i * (halfW + halfGap);
      let yy = y;
      font("normal");
      color(MUTED);
      doc.text(block.label, x, yy);
      color(INK);
      block.lines.forEach((t) => {
        yy += LEAD;
        doc.text(t, x, yy);
      });
    });
    y += h + 18;
  };

  const condiciones = [
    d.pago.trim() ? `${d.pago.trim()}.` : "",
    d.otecMail.trim() ? `Para confirmar, envía la orden de compra a ${d.otecMail.trim()}.` : "",
    c.hasSence
      ? `Código SENCE ${d.sence.trim()}. Imputable a franquicia tributaria, sujeto a los requisitos de la empresa.`
      : "",
    "Valores en pesos chilenos.",
  ].filter(Boolean);
  twoColumns(c.incluye.length ? { label: "Incluye", lines: c.incluye } : null, {
    label: "Condiciones",
    lines: condiciones,
  });

  const banco = c.hasBanco
    ? [
        `${d.banco.trim()} · ${d.tipoCuenta} N° ${d.nCuenta.trim()}`,
        [otecName ? `Titular: ${otecName}` : "", d.rutTitular.trim() ? `RUT ${d.rutTitular.trim()}` : ""]
          .filter(Boolean)
          .join(", "),
        d.mailPago.trim() ? `Comprobante a ${d.mailPago.trim()}` : "",
      ].filter(Boolean)
    : [];
  twoColumns(
    c.hasNotas ? { label: "Notas", lines: d.notas.trim().split("\n") } : null,
    banco.length ? { label: "Datos para transferencia", lines: banco } : null,
  );

  /* Firma ------------------------------------------------------------------ */
  if (d.firma.trim() || d.firmaCargo.trim()) {
    ensure(34);
    y += 4;
    if (d.firma.trim()) {
      font("bold");
      color(INK);
      doc.text(d.firma.trim(), MX, y);
      y += LEAD;
    }
    const cargo = [d.firmaCargo.trim(), otecName].filter(Boolean).join(", ");
    if (cargo) {
      font("normal");
      color(MUTED);
      doc.text(cargo, MX, y);
    }
  }

  footer();
  return doc.output("blob");
}

export type { JsPDF };
