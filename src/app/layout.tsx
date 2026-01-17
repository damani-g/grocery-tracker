import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Grocery Tracker",
  description: "Track grocery spending and price trends using Veryfi data",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-black">
        <header className="border-b border-black">
          <div className="max-w-5xl mx-auto flex items-center justify-between px-4 py-3">
            <Link href="/" className="font-bold text-lg">
              Grocery Tracker
            </Link>

            <nav className="flex gap-6 text-sm font-medium">
              <Link href="api/import" className="hover:underline">
                Import
              </Link>
              <Link href="/receipts" className="hover:underline">
                Receipts
              </Link>
              <Link href="/dashboard" className="hover:underline">
                Dashboard
              </Link>
            </nav>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 py-6">
          {children}
        </main>
      </body>
    </html>
  );
}
