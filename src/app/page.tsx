import Link from "next/link";

export default function HomePage() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-2">
          Welcome to Grocery Tracker
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          This app will connect to your Veryfi data and help you track weekly
          and monthly grocery spending, see price trends for items, and monitor
          expiry dates over time.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Link
          href="/api/import"
          className="block rounded-lg border bg-white p-4 hover:shadow-sm transition"
        >
          <h2 className="font-medium mb-1 text-black">Import Veryfi JSON</h2>
          <p className="text-xs text-slate-600">
            Paste raw Veryfi JSON and save it into your own database for
            analysis.
          </p>
        </Link>

        <Link
          href="/receipts"
          className="block rounded-lg border bg-white p-4 hover:shadow-sm transition"
        >
          <h2 className="font-medium mb-1 text-black">Receipts</h2>
          <p className="text-xs text-slate-600">
            Browse individual receipts and line items extracted from Veryfi.
          </p>
        </Link>

        <Link
          href="/dashboard"
          className="block rounded-lg border bg-white p-4 hover:shadow-sm transition"
        >
          <h2 className="font-medium mb-1 text-black">Dashboard</h2>
          <p className="text-xs text-slate-600">
            View weekly & monthly spending, store breakdowns, and trends.
          </p>
        </Link>
      </div>
    </section>
  );
}
