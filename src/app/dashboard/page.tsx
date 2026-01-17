import { prisma } from "../lib/prisma";

function formatMoney(currency: string | null, amount: any) {
  if (amount == null) return "—";
  const num = typeof amount === "number" ? amount : Number(amount);
  if (Number.isNaN(num)) return "—";
  return `${currency ?? ""} ${num.toFixed(2)}`.trim();
}

function startOfDay(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

// We'll define "week" as starting on Monday
function startOfWeek(d: Date): Date {
  const copy = startOfDay(d);
  const day = copy.getDay(); // 0 (Sun) - 6 (Sat)
  const diff = (day + 6) % 7; // how many days since Monday
  copy.setDate(copy.getDate() - diff);
  return copy;
}

function startOfMonth(d: Date): Date {
  const copy = startOfDay(d);
  copy.setDate(1);
  return copy;
}

export default async function DashboardPage() {
  const now = new Date();
  const weekStart = startOfWeek(now);
  const monthStart = startOfMonth(now);

  // This week's spend (from Monday to now)
  const weekTotals = await prisma.receipt.aggregate({
    _sum: { total: true },
    where: {
      documentDate: {
        gte: weekStart,
        lte: now,
      },
    },
  });

  // This month's spend (from 1st of month to now)
  const monthTotals = await prisma.receipt.aggregate({
    _sum: { total: true },
    where: {
      documentDate: {
        gte: monthStart,
        lte: now,
      },
    },
  });

  // For simplicity we assume a single currency (e.g. CAD) for now.
  // We'll grab the most recent non-null currency in the current month.
  const recentWithCurrency = await prisma.receipt.findFirst({
    where: {
      currency: { not: null },
      documentDate: {
        gte: monthStart,
        lte: now,
      },
    },
    orderBy: { documentDate: "desc" },
    select: { currency: true },
  });

  const currency = recentWithCurrency?.currency ?? "CAD";

  // This month's spend by store
  const byStore = await prisma.receipt.groupBy({
    by: ["vendorName"],
    where: {
      documentDate: {
        gte: monthStart,
        lte: now,
      },
    },
    _sum: { total: true },
    _count: { _all: true },
    orderBy: {
      _sum: {
        total: "desc",
      },
    },
  });

  const weekTotal = weekTotals._sum.total;
  const monthTotal = monthTotals._sum.total;

  const weekLabel = `${weekStart.toISOString().slice(0, 10)} → ${now
    .toISOString()
    .slice(0, 10)}`;
  const monthLabel = `${monthStart.toISOString().slice(0, 7)}`; // YYYY-MM

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold mb-1">Dashboard</h1>
        <p className="text-sm text-gray-700 max-w-2xl">
          High-level view of your grocery spending based on the receipts you&apos;ve
          imported from Veryfi.
        </p>
      </div>

      {/* Top summary cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-md border border-black bg-white p-4">
          <h2 className="text-sm font-medium mb-1">This Week&apos;s Spend</h2>
          <p className="text-2xl font-semibold">
            {weekTotal != null ? formatMoney(currency, weekTotal) : "—"}
          </p>
          <p className="text-xs text-gray-700 mt-1">
            From <span className="font-mono">{weekLabel}</span>
          </p>
        </div>

        <div className="rounded-md border border-black bg-white p-4">
          <h2 className="text-sm font-medium mb-1">This Month&apos;s Spend</h2>
          <p className="text-2xl font-semibold">
            {monthTotal != null ? formatMoney(currency, monthTotal) : "—"}
          </p>
          <p className="text-xs text-gray-700 mt-1">
            Month: <span className="font-mono">{monthLabel}</span>
          </p>
        </div>

        <div className="rounded-md border border-black bg-white p-4">
          <h2 className="text-sm font-medium mb-1">Saved Receipts</h2>
          <p className="text-sm">
            This dashboard only includes receipts with a{" "}
            <span className="font-medium">document date</span>. To add more data,
            import additional Veryfi JSON on the{" "}
            <a href="/import" className="underline">
              Import
            </a>{" "}
            page.
          </p>
        </div>
      </div>

      {/* By-store table */}
      <div className="border border-black rounded-md bg-white p-4">
        <h2 className="text-sm font-semibold mb-2">Spending by Store (This Month)</h2>

        {byStore.length === 0 ? (
          <p className="text-sm text-gray-700">
            No receipts found for the current month. Import at least one receipt to
            see store breakdowns.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-black border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-black px-2 py-2 text-left">
                    Store
                  </th>
                  <th className="border border-black px-2 py-2 text-right">
                    # Receipts
                  </th>
                  <th className="border border-black px-2 py-2 text-right">
                    Total Spend
                  </th>
                </tr>
              </thead>
              <tbody>
                {byStore.map((row, idx) => {
                  const name =
                    row.vendorName ?? `Unknown store ${row.vendorName ?? ""}`;
                  const total = row._sum.total;

                  return (
                    <tr key={idx}>
                      <td className="border border-black px-2 py-2">
                        {name || "Unknown"}
                      </td>
                      <td className="border border-black px-2 py-2 text-right">
                        {row._count._all}
                      </td>
                      <td className="border border-black px-2 py-2 text-right">
                        {total != null
                          ? formatMoney(currency, total)
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
