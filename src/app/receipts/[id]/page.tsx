import Link from "next/link";
import { prisma } from "../../lib/prisma";
import { notFound } from "next/navigation";

function formatMoney(currency: string | null, amount: any) {
  if (amount == null) return "—";
  const num = typeof amount === "number" ? amount : Number(amount);
  if (Number.isNaN(num)) return "—";
  return `${currency ?? ""} ${num.toFixed(2)}`.trim();
}

function formatDateTime(d: Date | null) {
  if (!d) return "—";
  return d.toISOString().replace("T", " ").slice(0, 19);
}

export default async function ReceiptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 👇 This is the important change
  const { id } = await params;
  const numericId = Number(id);
  if (Number.isNaN(numericId)) notFound();

  const receipt = await prisma.receipt.findUnique({
    where: { id: numericId },
    include: {
      items: {
        orderBy: { id: "asc" },
      },
    },
  });

  if (!receipt) notFound();

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">
            Receipt #{receipt.id}
          </h1>
          <p className="text-sm text-gray-700">
            <span className="font-medium">Vendor:</span>{" "}
            {receipt.vendorName ?? "Unknown"}{" "}
            · <span className="font-medium">Date:</span>{" "}
            {formatDateTime(receipt.documentDate)}
          </p>
        </div>

        <Link href="/receipts" className="underline text-sm">
          ← Back to receipts
        </Link>
      </div>

      <div className="border border-black rounded-md p-3 bg-white text-sm space-y-1">
        <p>
          <span className="font-medium">Subtotal:</span>{" "}
          {formatMoney(receipt.currency, receipt.subtotal)}
        </p>
        <p>
          <span className="font-medium">Total:</span>{" "}
          {formatMoney(receipt.currency, receipt.total)}
        </p>
        <p className="text-xs text-gray-700">
          Veryfi ID: {receipt.veryfiId ?? "—"} · Reference:{" "}
          {receipt.reference ?? "—"}
        </p>
      </div>

      <div className="border border-black rounded-md p-3 bg-white">
        <h2 className="text-sm font-semibold mb-2">Line Items</h2>

        {receipt.items.length === 0 ? (
          <p className="text-sm text-gray-700">
            No items saved for this receipt.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-black border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-black px-2 py-2 text-left">#</th>
                  <th className="border border-black px-2 py-2 text-left">
                    Description
                  </th>
                  <th className="border border-black px-2 py-2 text-right">
                    Qty
                  </th>
                  <th className="border border-black px-2 py-2 text-right">
                    Unit Price
                  </th>
                  <th className="border border-black px-2 py-2 text-right">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {receipt.items.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="border border-black px-2 py-2">{idx + 1}</td>
                    <td className="border border-black px-2 py-2">
                      {item.description}
                    </td>
                    <td className="border border-black px-2 py-2 text-right">
                      {item.quantity ?? (
                        <span className="text-gray-500">—</span>
                      )}
                    </td>
                    <td className="border border-black px-2 py-2 text-right">
                      {item.unitPrice != null ? (
                        formatMoney(receipt.currency, item.unitPrice)
                      ) : (
                        <span className="text-gray-500">—</span>
                      )}
                    </td>
                    <td className="border border-black px-2 py-2 text-right">
                      {item.total != null ? (
                        formatMoney(receipt.currency, item.total)
                      ) : (
                        <span className="text-gray-500">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <details className="border border-black rounded-md p-3 bg-white">
        <summary className="cursor-pointer text-sm font-semibold">
          Raw JSON (debug)
        </summary>
        <pre className="mt-3 text-xs overflow-auto max-h-96 bg-gray-50 p-2 border border-black">
          {JSON.stringify(receipt.rawJson, null, 2)}
        </pre>
      </details>
    </section>
  );
}
