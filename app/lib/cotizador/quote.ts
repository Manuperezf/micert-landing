// Lógica del cotizador: la usan la vista previa y el PDF, para que los números
// y los textos coincidan siempre. Todo ocurre en el navegador; nada se envía a
// un servidor.

export type Plantilla = "simple" | "banda" | "clasica";
export type Validez = "15" | "30" | "60" | "exacta";
export type Iva = "exento" | "afecto";

export type QuoteLine = {
  id: string;
  concepto: string;
  cantidad: string;
  valor: string;
  /** Detalle opcional de la línea, que se muestra bajo el concepto. */
  modalidad: string;
  horas: string;
  lugar: string;
  fecha: string;
  descripcion: string;
};

export type QuoteLogo = {
  dataUrl: string;
  width: number;
  height: number;
};

export type QuoteData = {
  numero: string;
  emision: string;
  validez: Validez;
  vence: string;
  plantilla: Plantilla;
  acento: string;
  logo: QuoteLogo | null;
  otec: string;
  otecRut: string;
  otecDir: string;
  otecMail: string;
  cliente: string;
  clienteRut: string;
  contacto: string;
  cargo: string;
  clienteMail: string;
  lineas: QuoteLine[];
  descuento: string;
  iva: Iva;
  sence: string;
  documento: DocumentoContratacion;
  condicion: CondicionPago;
  condicionOtra: string;
  incluye: string;
  notas: string;
  firma: string;
  firmaCargo: string;
  banco: string;
  tipoCuenta: string;
  nCuenta: string;
  rutTitular: string;
  mailPago: string;
};

export const ACENTOS = [
  { value: "#262626", label: "Negro" },
  { value: "#0c59f2", label: "Azul" },
  { value: "#1f6b57", label: "Verde" },
  { value: "#0e7490", label: "Petróleo" },
  { value: "#9a3f27", label: "Terracota" },
  { value: "#6b3fa0", label: "Morado" },
] as const;

export const MODALIDADES = ["Presencial", "E-learning", "Sincrónica online", "Mixta"] as const;

export type DocumentoContratacion = "sin_oc" | "con_oc" | "contrato";
export type CondicionPago = "anticipado" | "30_dias" | "50_50" | "contra_factura" | "otra";

export const DOCUMENTOS_CONTRATACION: { value: DocumentoContratacion; label: string }[] = [
  { value: "sin_oc", label: "Sin orden de compra" },
  { value: "con_oc", label: "Con orden de compra" },
  { value: "contrato", label: "Según contrato o convenio" },
];

// Sin plazos mayores a 30 días: la Ley 21.217 prohíbe pactarlos cuando una empresa
// de menor tamaño factura a una que no lo es, salvo excepciones en su beneficio.
export const CONDICIONES_PAGO: { value: CondicionPago; label: string }[] = [
  { value: "anticipado", label: "Anticipado" },
  { value: "30_dias", label: "A 30 días desde la factura" },
  { value: "50_50", label: "50% al inicio y 50% al cierre" },
  { value: "contra_factura", label: "Contra factura" },
  { value: "otra", label: "Otra condición acordada" },
];

export const TIPOS_DE_CUENTA = ["Cuenta corriente", "Cuenta vista", "Cuenta RUT", "Cuenta de ahorro"] as const;

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

let lineSeq = 0;
export function newLine(partial: Partial<QuoteLine> = {}): QuoteLine {
  lineSeq += 1;
  return {
    id: `l${Date.now().toString(36)}${lineSeq}`,
    concepto: "",
    cantidad: "1",
    valor: "",
    modalidad: "",
    horas: "",
    lugar: "",
    fecha: "",
    descripcion: "",
    ...partial,
  };
}

/** Quita una etiqueta que el usuario haya escrito en el campo ("lugar: Mi casa" → "Mi casa"). */
function withoutLabel(value: string, labels: string[]): string {
  const v = (value ?? "").trim();
  const re = new RegExp(`^(?:${labels.join("|")})\\s*:\\s*`, "i");
  return v.replace(re, "").trim();
}

/**
 * Detalle de una línea en dos partes: los datos con su etiqueta en una línea
 * ("Modalidad: Presencial · Duración: 8 horas · Lugar: … · Fecha: …") y, debajo,
 * la descripción libre. Separadas por un salto de línea.
 */
export function lineDetail(l: Pick<QuoteLine, "modalidad" | "horas" | "lugar" | "fecha" | "descripcion">): string {
  const horas = toInt(l.horas ?? "");
  const modalidad = withoutLabel(l.modalidad, ["modalidad"]);
  const lugar = withoutLabel(l.lugar, ["lugar"]);
  const fecha = withoutLabel(l.fecha, ["fecha", "fechas"]);
  // Espacio sin quiebre entre la etiqueta y su valor, para que el PDF no los separe.
  const nb = "\u00a0";
  const datos = [
    modalidad ? `Modalidad:${nb}${modalidad}` : "",
    horas ? `Duración:${nb}${horas}${nb}${horas === 1 ? "hora" : "horas"}` : "",
    lugar ? `Lugar:${nb}${lugar}` : "",
    fecha ? `Fecha:${nb}${fecha}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return [datos, withoutLabel(l.descripcion, ["descripción", "descripcion"])].filter(Boolean).join("\n");
}

/** Fecha de hoy en Chile, en formato AAAA-MM-DD. */
export function todayISO(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function emptyQuote(): QuoteData {
  return {
    numero: "",
    emision: todayISO(),
    validez: "30",
    vence: "",
    plantilla: "simple",
    acento: ACENTOS[0].value,
    logo: null,
    otec: "",
    otecRut: "",
    otecDir: "",
    otecMail: "",
    cliente: "",
    clienteRut: "",
    contacto: "",
    cargo: "",
    clienteMail: "",
    lineas: [newLine()],
    descuento: "",
    iva: "exento",
    sence: "",
    documento: "sin_oc",
    condicion: "anticipado",
    condicionOtra: "",
    incluye: "",
    notas: "",
    firma: "",
    firmaCargo: "",
    banco: "",
    tipoCuenta: TIPOS_DE_CUENTA[0],
    nCuenta: "",
    rutTitular: "",
    mailPago: "",
  };
}

/** Campos que se recuerdan en el navegador para la próxima cotización. */
export const REMEMBERED_FIELDS = [
  "plantilla", "acento", "logo", "otec", "otecRut", "otecDir", "otecMail",
  "documento", "condicion", "condicionOtra", "firma", "firmaCargo", "banco", "tipoCuenta", "nCuenta", "rutTitular", "mailPago",
] as const satisfies readonly (keyof QuoteData)[];

export function toInt(value: string): number {
  const n = parseInt(String(value).replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

export function formatCLP(value: number): string {
  const sign = value < 0 ? "-" : "";
  const digits = Math.round(Math.abs(value)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}$${digits}`;
}

/** Separador de miles mientras se escribe un monto. */
export function formatThousands(value: string): string {
  const digits = value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function parseISODate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return null;
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatLongDate(date: Date | null): string {
  if (!date) return "";
  return `${date.getDate()} de ${MESES[date.getMonth()]} de ${date.getFullYear()}`;
}

/* RUT chileno -------------------------------------------------------------- */

function cleanRut(value: string): string {
  return value.replace(/[^0-9kK]/g, "").toUpperCase();
}

function rutVerifier(body: string): string {
  let sum = 0;
  let factor = 2;
  for (let i = body.length - 1; i >= 0; i -= 1) {
    sum += Number(body[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const rest = 11 - (sum % 11);
  if (rest === 11) return "0";
  if (rest === 10) return "K";
  return String(rest);
}

const RUT_MAX = 9; // hasta 8 dígitos más el verificador
const RUT_MIN = 7; // 6 dígitos más el verificador

/** true si el RUT es válido. */
export function isValidRut(value: string): boolean {
  const clean = cleanRut(value);
  if (clean.length < RUT_MIN || clean.length > RUT_MAX) return false;
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  if (!/^\d+$/.test(body)) return false;
  return rutVerifier(body) === dv;
}

/** Motivo por el que un RUT no es válido, o null si lo es o está vacío. */
export function rutProblem(value: string): "incompleto" | "verificador" | null {
  const clean = cleanRut(value);
  if (!clean) return null;
  if (clean.length < RUT_MIN) return "incompleto";
  return isValidRut(clean) ? null : "verificador";
}

/**
 * Formato mientras se escribe: solo números y una K final, máximo 9 caracteres,
 * con puntos y guion (770360625 → 77.036.062-5).
 */
export function formatRutInput(value: string): string {
  let clean = value.replace(/[^0-9kK]/g, "").toUpperCase().replace(/^K+/, "");
  // La K solo puede ser el dígito verificador.
  const k = clean.indexOf("K");
  if (k !== -1) clean = clean.slice(0, k + 1).replace(/K(?!$)/g, "");
  clean = clean.slice(0, RUT_MAX);
  if (clean.length < 2) return clean;
  const body = clean.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${body}-${clean.slice(-1)}`;
}

/** 12345678k → 12.345.678-K. Si no parece un RUT, lo deja como está. */
export function formatRut(value: string): string {
  const clean = cleanRut(value);
  if (clean.length < 2 || !/^\d+$/.test(clean.slice(0, -1))) return value.trim();
  const body = clean.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${body}-${clean.slice(-1)}`;
}

/* Cálculo ------------------------------------------------------------------ */

export type ComputedLine = {
  id: string;
  concepto: string;
  cantidad: number;
  unitario: number;
  total: number;
  detalle: string;
};

export type ComputedQuote = {
  lineas: ComputedLine[];
  subtotal: number;
  descuentoPct: number;
  descuento: number;
  neto: number;
  iva: number;
  total: number;
  afecto: boolean;
  emisionTxt: string;
  venceTxt: string;
  incluye: string[];
  iniciales: string;
  hasNumero: boolean;
  hasSence: boolean;
  hasNotas: boolean;
  hasBanco: boolean;
  totalLabel: string;
  condiciones: string[];
};

/** Texto de Condiciones del documento: lo usan la vista previa y el PDF. */
export function quoteConditions(d: QuoteData): string[] {
  const mail = d.otecMail.trim();
  const pago: Record<CondicionPago, string> = {
    anticipado: "Pago anticipado, antes del inicio del curso.",
    "30_dias": "Pago a 30 días desde la recepción de la factura.",
    "50_50": "Pago de 50% al inicio y 50% al cierre del curso.",
    contra_factura: "Pago contra factura.",
    otra: d.condicionOtra.trim() ? `${d.condicionOtra.trim().replace(/\.$/, "")}.` : "",
  };
  const contratacion: Record<DocumentoContratacion, string> = {
    sin_oc: mail ? `Para confirmar, responde con tu aceptación a ${mail}.` : "Para confirmar, basta con tu aceptación por escrito.",
    con_oc: mail ? `Para confirmar, envía la orden de compra a ${mail}.` : "Para confirmar, envía la orden de compra.",
    contrato: "Se rige por el contrato o convenio vigente entre las partes.",
  };
  return [
    pago[d.condicion] ?? "",
    contratacion[d.documento] ?? "",
    d.sence.trim()
      ? `Código SENCE ${d.sence.trim()}. Imputable a franquicia tributaria, sujeto a los requisitos de la empresa.`
      : "",
    "Valores en pesos chilenos.",
  ].filter(Boolean);
}

export function computeQuote(d: QuoteData): ComputedQuote {
  const lineas = d.lineas
    .filter((l) => l.concepto.trim() || toInt(l.valor) > 0)
    .map((l) => {
      const cantidad = toInt(l.cantidad);
      const unitario = toInt(l.valor);
      return {
        id: l.id,
        concepto: l.concepto.trim(),
        cantidad,
        unitario,
        total: cantidad * unitario,
        detalle: lineDetail(l),
      };
    });
  const subtotal = lineas.reduce((acc, l) => acc + l.total, 0);
  const descuentoPct = Math.min(100, toInt(d.descuento));
  const descuento = Math.round((subtotal * descuentoPct) / 100);
  const neto = subtotal - descuento;
  const afecto = d.iva === "afecto";
  const iva = afecto ? Math.round(neto * 0.19) : 0;

  const emision = parseISODate(d.emision) ?? parseISODate(todayISO());
  let vence: Date | null = null;
  if (d.validez === "exacta") {
    vence = parseISODate(d.vence);
  } else if (emision) {
    vence = new Date(emision.getFullYear(), emision.getMonth(), emision.getDate() + Number(d.validez));
  }

  const words = d.otec
    .replace(/\b(SpA|Ltda\.?|S\.A\.|EIRL|Limitada)\b/gi, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const iniciales = ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase();

  return {
    lineas,
    subtotal,
    descuentoPct,
    descuento,
    neto,
    iva,
    total: neto + iva,
    afecto,
    emisionTxt: formatLongDate(emision),
    venceTxt: formatLongDate(vence),
    incluye: d.incluye.split("\n").map((s) => s.trim()).filter(Boolean),
    iniciales,
    hasNumero: d.numero.trim() !== "",
    hasSence: d.sence.trim() !== "",
    hasNotas: d.notas.trim() !== "",
    hasBanco: d.banco.trim() !== "" && d.nCuenta.trim() !== "",
    totalLabel: afecto ? "Total" : "Total exento de IVA",
    condiciones: quoteConditions(d),
  };
}

/** Nombre del archivo PDF, sin caracteres que rompan descargas. */
export function quoteFileName(d: QuoteData): string {
  const base = ["Cotizacion", d.numero.trim() || d.cliente.trim()].filter(Boolean).join(" ");
  const safe = base
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9 ._-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return `${safe || "Cotizacion"}.pdf`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [38, 38, 38];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
