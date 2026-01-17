import { NextRequest, NextResponse } from "next/server";

type LineItemPreview = {
  id: string | number;
  description: string;
  quantity: number | null;
  unitPrice: number | null;
  total: number | null;
};

type ReceiptPreview = {
  documentId: string | number | null;
  vendorName: string | null;
  documentDate: string | null;
  total: number | null;
  currency: string | null;
  lineItems: LineItemPreview[];
};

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
    } catch (err) {
      return NextResponse.json(
        { ok: false, error: "Invalid JSON. Please check your paste." },
        { status: 400 }
      );
    }

    // Veryfi-ish fields; we’re defensive because formats can vary slightly.
    const vendorName: string | null =
      parsed.vendor?.name ??
      parsed.vendor_name ??
      null;

    const documentDate: string | null =
      parsed.date ??
      parsed.created_date ??
      parsed.document_date ??
      null;

    const total: number | null =
      typeof parsed.total === "number" ? parsed.total : null;

    const currency: string | null =
      parsed.currency ??
      parsed.currency_code ??
      null;

    const lineItemsSource: any[] = Array.isArray(parsed.line_items)
      ? parsed.line_items
      : [];

    const lineItems: LineItemPreview[] = lineItemsSource.map(
      (item: any, index: number) => {
        const description: string =
          item.description ??
          item.text ??
          item.product_description ??
          "";

        const quantity: number | null =
          typeof item.quantity === "number" ? item.quantity : null;

        const unitPrice: number | null =
          typeof item.unit_price === "number"
            ? item.unit_price
            : typeof item.price === "number"
            ? item.price
            : null;

        const total: number | null =
          typeof item.total === "number"
            ? item.total
            : typeof item.line_total === "number"
            ? item.line_total
            : null;

        return {
          id: item.id ?? index,
          description,
          quantity,
          unitPrice,
          total,
        };
      }
    );

    const preview: ReceiptPreview = {
      documentId: parsed.id ?? null,
      vendorName,
      documentDate,
      total,
      currency,
      lineItems,
    };

    // Basic sanity check
    if (!vendorName && !documentDate && !total && lineItems.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "JSON parsed, but expected Veryfi fields (vendor, date, total, line_items) were not found.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, preview });
  } catch (err: any) {
    console.error("Preview error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "Server error while generating preview.",
        details: err?.message ?? "Unknown error",
      },
      { status: 500 }
    );
  }
}
