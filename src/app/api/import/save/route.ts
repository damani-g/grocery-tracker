import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function parseVeryfiDate(raw: string | null | undefined): Date | null {
  if (!raw) return null;
  // Veryfi uses "YYYY-MM-DD hh:mm:ss"
  const normalized = raw.replace(" ", "T");
  const date = new Date(normalized);
  return isNaN(date.getTime()) ? null : date;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body || typeof body.raw !== "string") {
      return NextResponse.json(
        { ok: false, error: "Request body must have a 'raw' JSON string." },
        { status: 400 }
      );
    }

    let parsed: any;
    try {
      parsed = JSON.parse(body.raw);
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid JSON. Please check your paste." },
        { status: 400 }
      );
    }

    // --- Extract core fields ---

    const veryfiId: number | null =
      typeof parsed.id === "number" ? parsed.id : null;

    const reference: string | null =
      typeof parsed.reference_number === "string"
        ? parsed.reference_number
        : null;

    const vendorName: string | null =
      typeof parsed.vendor?.name === "string"
        ? parsed.vendor.name
        : typeof parsed.vendor?.name?.value === "string"
        ? parsed.vendor.name.value
        : typeof parsed.vendor_name === "string"
        ? parsed.vendor_name
        : typeof parsed.vendor_name?.value === "string"
        ? parsed.vendor_name.value
        : null;


    const documentDateRaw: string | null =
      parsed.date?.value ??
      parsed.created_date ??
      parsed.document_date?.value ??
      null;

    const documentDate: Date | null = parseVeryfiDate(documentDateRaw);

    const total: number | null =
      typeof parsed.total === "number"
        ? parsed.total
        : typeof parsed.total?.value === "number"
        ? parsed.total.value
        : null;

    const subtotal: number | null =
      typeof parsed.subtotal === "number"
        ? parsed.subtotal
        : typeof parsed.subtotal?.value === "number"
        ? parsed.subtotal.value
        : null;

    const currency: string | null =
      parsed.currency_code?.value ??
      parsed.currency?.value ??
      null;

    const lineItemsSource: any[] = Array.isArray(parsed.line_items)
      ? parsed.line_items
      : [];

    if (lineItemsSource.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error: "No line_items found in this JSON. Cannot save.",
        },
        { status: 400 }
      );
    }

    // Optional: simple duplicate guard based on veryfiId
    if (veryfiId != null) {
      const existing = await prisma.receipt.findFirst({
        where: { veryfiId },
      });
      if (existing) {
        return NextResponse.json(
          {
            ok: false,
            error: `A receipt with Veryfi id ${veryfiId} already exists (id=${existing.id}).`,
          },
          { status: 400 }
        );
      }
    }

    // --- Create receipt + items in one go ---

    const receipt = await prisma.receipt.create({
      data: {
        veryfiId: veryfiId ?? undefined,
        reference: reference ?? undefined,
        documentDate: documentDate ?? undefined,
        vendorName: vendorName ?? undefined,
        currency: currency ?? undefined,
        total: total ?? undefined,
        subtotal: subtotal ?? undefined,
        rawJson: parsed, // full JSON blob

        items: {
          create: lineItemsSource.map((item: any) => {
            const description: string =
              item.description ??
              item.full_description ??
              item.text ??
              "";

            const quantity: number | null =
              typeof item.quantity === "number"
                ? item.quantity
                : typeof item.quantity?.value === "number"
                ? item.quantity.value
                : null;

            const unitPrice: number | null =
              typeof item.unit_price === "number"
                ? item.unit_price
                : typeof item.price === "number"
                ? item.price
                : typeof item.price?.value === "number"
                ? item.price.value
                : null;

            const lineTotal: number | null =
              typeof item.total === "number"
                ? item.total
                : typeof item.total?.value === "number"
                ? item.total.value
                : typeof item.line_total === "number"
                ? item.line_total
                : typeof item.line_total?.value === "number"
                ? item.line_total.value
                : null;

            return {
              lineId:
                typeof item.id === "number" ? item.id : undefined,
              description: description || "Unknown item",
              quantity: quantity ?? undefined,
              unitPrice: unitPrice ?? undefined,
              total: lineTotal ?? undefined,
            };
          }),
        },
      },
    });

    return NextResponse.json({ ok: true, receiptId: receipt.id });
  } catch (err: any) {
    console.error("Save error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "Server error while saving receipt.",
        details: err?.message ?? "Unknown error",
      },
      { status: 500 }
    );
  }
}
