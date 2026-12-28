import type { Booking } from "@/lib/types/bookings";
import type { Payment } from "@/lib/types/payments";
import { bdt, fmtDate } from "@/lib/formatters";

// Invoice PDF generation, client side only. The PDF is built directly
// (no extra dependency) so Download Invoice works as a real .pdf file.

export interface InvoiceData {
  booking: Booking;
  payment?: Payment | null;
}

const PAGE_W = 595;
const PAGE_H = 842;

// Warm Banquet Editorial colours, as PDF rgb triplets.
const BURGUNDY = "0.42 0.12 0.16";
const SAFFRON = "0.91 0.63 0.23";
const IVORY = "1 0.97 0.93";
const CHARCOAL = "0.16 0.14 0.13";
const MUTED = "0.45 0.40 0.36";
const LINE = "0.88 0.80 0.70";
const WHITE = "1 1 1";
const GREEN = "0.13 0.45 0.25";

// Built-in PDF fonts only cover plain ASCII, so strip anything else.
function clean(value: string): string {
  return value
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .trim();
}

function wrap(value: string, maxChars: number): string[] {
  const words = value.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (word.length > maxChars) {
      if (line) lines.push(line);
      for (let i = 0; i < word.length; i += maxChars) {
        lines.push(word.slice(i, i + maxChars));
      }
      line = "";
    } else if (!line) {
      line = word;
    } else if (line.length + word.length + 1 <= maxChars) {
      line = `${line} ${word}`;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : ["-"];
}

class PdfPage {
  private ops: string[] = [];

  rect(x: number, y: number, w: number, h: number, fill: string) {
    this.ops.push(`${fill} rg ${x} ${y} ${w} ${h} re f`);
  }

  line(x1: number, y: number, x2: number, stroke: string, width = 0.7) {
    this.ops.push(`${stroke} RG ${width} w ${x1} ${y} m ${x2} ${y} l S`);
  }

  text(
    value: string,
    x: number,
    y: number,
    size: number,
    color: string,
    bold = false,
    align: "left" | "right" = "left",
  ) {
    const safe = clean(value) || "-";
    // Helvetica average glyph width is about 0.52 of the font size.
    const width = safe.length * size * (bold ? 0.55 : 0.52);
    const startX = align === "right" ? x - width : x;
    this.ops.push(
      `BT /${bold ? "F2" : "F1"} ${size} Tf ${color} rg ${startX.toFixed(1)} ${y} Td (${safe}) Tj ET`,
    );
  }

  wrapped(
    value: string,
    x: number,
    y: number,
    size: number,
    color: string,
    maxChars: number,
    bold = false,
    leading = 15,
  ): number {
    let cursor = y;
    for (const part of wrap(value, maxChars)) {
      this.text(part, x, cursor, size, color, bold);
      cursor -= leading;
    }
    return cursor;
  }

  toString(): string {
    return this.ops.join("\n");
  }
}

function buildInvoicePdf({ booking, payment }: InvoiceData): Blob {
  const page = new PdfPage();
  const left = 48;
  const right = PAGE_W - 48;
  const issueDate = fmtDate(new Date().toISOString());
  const paymentDate = payment ? fmtDate(payment.paidAt || payment.date) : "-";
  const invoiceNo = `CP-${booking.id.slice(-8).toUpperCase()}`;

  // Page background and header band.
  page.rect(0, 0, PAGE_W, PAGE_H, IVORY);
  page.rect(0, PAGE_H - 118, PAGE_W, 118, BURGUNDY);
  page.rect(0, PAGE_H - 124, PAGE_W, 6, SAFFRON);
  page.text("CaterPro", left, PAGE_H - 58, 30, WHITE, true);
  page.text(
    "Premium catering, made simple across Bangladesh",
    left,
    PAGE_H - 80,
    10.5,
    WHITE,
  );
  page.text("INVOICE", right, PAGE_H - 58, 26, WHITE, true, "right");
  page.text(`Invoice No: ${invoiceNo}`, right, PAGE_H - 80, 10.5, WHITE, false, "right");

  // Paid stamp.
  page.rect(right - 92, PAGE_H - 162, 92, 26, SAFFRON);
  page.text("PAID", right - 62, PAGE_H - 154, 13, BURGUNDY, true);
  page.text(`Issued: ${issueDate}`, left, PAGE_H - 154, 10.5, MUTED);
  page.wrapped(
    `Booking ID: ${booking.id}`,
    left,
    PAGE_H - 172,
    10.5,
    MUTED,
    52,
  );

  // Billed to / catering partner.
  let y = PAGE_H - 216;
  page.text("Billed To", left, y, 12, BURGUNDY, true);
  page.text("Catering Partner", 320, y, 12, BURGUNDY, true);
  y -= 20;
  const customerLines = [
    booking.customerName || "Customer",
    booking.customerEmail,
    booking.customerPhone,
  ].filter(Boolean);
  const partnerLines = [
    booking.businessName || booking.managerName || "CaterPro partner",
    booking.managerName && booking.businessName ? booking.managerName : "",
    booking.category ? `${booking.category} catering` : "",
  ].filter(Boolean);
  let leftY = y;
  for (const value of customerLines) {
    leftY = page.wrapped(value, left, leftY, 10.5, CHARCOAL, 38, value === customerLines[0]);
  }
  let rightY = y;
  for (const value of partnerLines) {
    rightY = page.wrapped(value, 320, rightY, 10.5, CHARCOAL, 34, value === partnerLines[0]);
  }
  y = Math.min(leftY, rightY) - 14;
  page.line(left, y, right, LINE);
  y -= 30;

  // Event details.
  page.text("Event Details", left, y, 13, BURGUNDY, true);
  y -= 22;
  const eventRows: Array<[string, string]> = [
    ["Event type", booking.eventType || booking.category || "-"],
    ["Event date", fmtDate(booking.eventDate)],
    ["Location", booking.location || "-"],
    ["Guests", `${booking.guestCount} guests`],
  ];
  for (const [label, value] of eventRows) {
    page.text(label, left, y, 10.5, MUTED);
    y = page.wrapped(value, 170, y, 10.5, CHARCOAL, 52, true) - 3;
  }
  y -= 12;

  // Items table.
  const tableTop = y;
  page.rect(left, tableTop - 8, right - left, 30, BURGUNDY);
  page.text("Package", left + 12, tableTop + 2, 10.5, WHITE, true);
  page.text("Guests", 350, tableTop + 2, 10.5, WHITE, true, "right");
  page.text("Price / Person", 452, tableTop + 2, 10.5, WHITE, true, "right");
  page.text("Amount", right - 12, tableTop + 2, 10.5, WHITE, true, "right");
  y = tableTop - 34;
  const packageEndY = page.wrapped(
    booking.packageName,
    left + 12,
    y,
    11,
    CHARCOAL,
    34,
    true,
  );
  if (booking.category) {
    page.text(booking.category, left + 12, packageEndY + 2, 9.5, MUTED);
  }
  page.text(String(booking.guestCount), 350, y, 11, CHARCOAL, false, "right");
  page.text(bdt(booking.pricePerPerson), 452, y, 11, CHARCOAL, false, "right");
  page.text(bdt(booking.totalAmount), right - 12, y, 11, CHARCOAL, true, "right");
  y = Math.min(packageEndY - 20, y - 38);
  page.line(left, y + 12, right, LINE);
  y -= 12;
  page.text("Service charge", 350, y, 10.5, MUTED, false, "right");
  page.text("BDT 0", right - 12, y, 10.5, CHARCOAL, false, "right");
  // Keep a clear gap below the service charge row so the Total Paid
  // background box never covers the text above it.
  y -= 46;
  page.rect(320, y - 12, right - 320, 40, "0.98 0.93 0.83");
  page.text("Total Paid", 334, y + 3, 12, BURGUNDY, true);
  page.text(bdt(booking.totalAmount), right - 12, y + 3, 14, BURGUNDY, true, "right");
  y -= 56;

  // Payment details.
  page.text("Payment Details", left, y, 13, BURGUNDY, true);
  y -= 22;
  const paymentRows: Array<[string, string]> = [
    ["Payment method", payment?.method || "Stripe"],
    ["Payment status", "Paid"],
    ["Payment date", paymentDate],
    ["Transaction ID", payment?.tranId || payment?.id || "-"],
  ];
  for (const [label, value] of paymentRows) {
    page.text(label, left, y, 10.5, MUTED);
    y =
      page.wrapped(
        value,
        170,
        y,
        10.5,
        label === "Payment status" ? GREEN : CHARCOAL,
        52,
        true,
      ) - 3;
  }

  // Footer.
  page.line(left, 92, right, LINE);
  page.text(
    "Thank you for booking with CaterPro.",
    PAGE_W / 2 + 118,
    70,
    11,
    BURGUNDY,
    true,
    "right",
  );
  page.text(
    "House 12, Road 5, Dhanmondi, Dhaka - hello@caterpro.com.bd",
    PAGE_W / 2 + 158,
    52,
    9.5,
    MUTED,
    false,
    "right",
  );

  const content = page.toString();
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}

/** Generate the invoice PDF and trigger a browser download. */
export function downloadInvoice(data: InvoiceData): void {
  const blob = buildInvoicePdf(data);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `caterpro-invoice-${data.booking.id}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
