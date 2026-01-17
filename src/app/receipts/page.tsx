import Link from "next/link";
import { prisma } from "../lib/prisma";

function formatMoney(currency: string | null, amount: any) {
  if (amount == null) return "—";
  const num = typeof amount === "number" ? amount : Number(amount);
  if (Number.isNaN(num)) return "—";
  return `${currency ?? ""} ${num.toFixed(2)}`.trim();
}

function formatDate(d: Date | null) {
  if (!d) return "—";
  // Simple readable format for now
  return d.toISOString().slice(0, 10);
}

export default async function ReceiptsPage() {
  const receipts = await prisma.receipt.findMany({
    orderBy: { id: "desc" },
    select: {
      id: true,
      vendorName: true,
      documentDate: true,
      currency: true,
      total: true,
      _count: { select: { items: true } },
    },
    take: 50,
  });

  return (
    <section className="space-y-3">
      <div>
        <h1 className="text-xl font-semibold mb-1">Receipts</h1>
        <p className="text-sm text-gray-700 max-w-2xl">
          These are receipts you&apos;ve saved to your database from Veryfi JSON.
        </p>
      </div>

      {receipts.length === 0 ? (
        <div className="border border-black rounded-md p-4 bg-white text-sm">
          No receipts yet. Go to <Link className="underline" href="/import">Import</Link> to add one.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-black border-collapse bg-white">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black px-2 py-2 text-left">Date</th>
                <th className="border border-black px-2 py-2 text-left">Vendor</th>
                <th className="border border-black px-2 py-2 text-right">Items</th>
                <th className="border border-black px-2 py-2 text-right">Total</th>
                <th className="border border-black px-2 py-2 text-left">View</th>
              </tr>
            </thead>
            <tbody>
              {receipts.map((r) => (
                <tr key={r.id}>
                  <td className="border border-black px-2 py-2">
                    {formatDate(r.documentDate)}
                  </td>
                  <td className="border border-black px-2 py-2">
                    {r.vendorName ?? <span className="text-gray-500">Unknown</span>}
                  </td>
                  <td className="border border-black px-2 py-2 text-right">
                    {r._count.items}
                  </td>
                  <td className="border border-black px-2 py-2 text-right">
                    {formatMoney(r.currency, r.total)}
                  </td>
                  <td className="border border-black px-2 py-2">
                    <Link className="underline" href={`/receipts/${r.id}`}>
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
