"use client";

import { useState } from "react";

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
  subtotal: number | null;
  currency: string | null;
  lineItems: LineItemPreview[];
};

export default function ImportPage() {
  const [rawJson, setRawJson] = useState("");
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ReceiptPreview | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  async function handlePreview() {
    setError(null);
    setSaveMessage(null);
    setPreview(null);

    if (!rawJson.trim()) {
      setError("Please paste some JSON first.");
      return;
    }

    setLoadingPreview(true);
    try {
      const res = await fetch("/api/import/preview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ raw: rawJson }),
      });

      let data: any;
      try {
        data = await res.json();
      } catch {
        setError("Server did not return valid JSON.");
        return;
      }

      if (!res.ok || !data.ok) {
        setError(data?.error || "Failed to generate preview.");
      } else {
        setPreview(data.preview as ReceiptPreview);
      }
    } catch (err: any) {
      setError(err?.message || "Network error.");
    } finally {
      setLoadingPreview(false);
    }
  }

  async function handleSave() {
    if (!preview) {
      setError("Please preview the receipt before saving.");
      return;
    }

    setError(null);
    setSaveMessage(null);
    setLoadingSave(true);

    try {
      const res = await fetch("/api/import/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ raw: rawJson }),
      });

      let data: any;
      try {
        data = await res.json();
      } catch {
        setError("Server did not return valid JSON when saving.");
        return;
      }

      if (!res.ok || !data.ok) {
        setError(data?.error || "Failed to save receipt.");
      } else {
        setSaveMessage(
          `Receipt saved with id ${data.receiptId}. You can later view it on the Receipts page.`
        );
      }
    } catch (err: any) {
      setError(err?.message || "Network error while saving.");
    } finally {
      setLoadingSave(false);
    }
  }

  function handleClear() {
    setRawJson("");
    setError(null);
    setPreview(null);
    setSaveMessage(null);
  }

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold mb-1">Import Veryfi JSON</h1>
        <p className="text-sm text-gray-700 max-w-2xl">
          In Veryfi, open a processed document, copy the JSON, and paste it
          here. First, click <strong>Preview</strong> to validate and inspect
          the data. When you&apos;re satisfied, click{" "}
          <strong>Save to database</strong> to store the receipt and its line
          items.
        </p>
      </div>

      <textarea
        value={rawJson}
        onChange={(e) => setRawJson(e.target.value)}
        placeholder='Paste Veryfi JSON here (e.g. {"id": ..., "vendor": ...})'
        className="w-full h-64 border border-black rounded-md p-2 text-xs font-mono bg-white"
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="border border-black px-3 py-1.5 rounded text-sm bg-white hover:bg-gray-100"
          onClick={handlePreview}
          disabled={loadingPreview || loadingSave}
        >
          {loadingPreview ? "Validating..." : "Preview"}
        </button>

        <button
          type="button"
          className="border border-black px-3 py-1.5 rounded text-sm bg-white hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleSave}
          disabled={!preview || loadingSave || loadingPreview}
        >
          {loadingSave ? "Saving..." : "Save to database"}
        </button>

        <button
          type="button"
          className="text-xs text-gray-700 underline"
          onClick={handleClear}
        >
          Clear
        </button>
      </div>

      {error && (
        <div className="border border-red-500 bg-red-50 text-red-800 text-sm rounded-md p-2">
          {error}
        </div>
      )}

      {saveMessage && (
        <div className="border border-green-600 bg-green-50 text-green-800 text-sm rounded-md p-2">
          {saveMessage}
        </div>
      )}

      {preview && (
        <div className="space-y-3 mt-4">
          <div className="border border-black rounded-md p-3 bg-white">
            <h2 className="text-sm font-semibold mb-2">Receipt Summary</h2>
            <div className="text-sm space-y-1">
              <p>
                <span className="font-medium">Vendor:</span>{" "}
                {preview.vendorName || <span className="text-gray-500">N/A</span>}
              </p>
              <p>
                <span className="font-medium">Date:</span>{" "}
                {preview.documentDate || (
                  <span className="text-gray-500">N/A</span>
                )}
              </p>
              <p>
                <span className="font-medium">Subtotal:</span>{" "}
                {preview.subtotal != null ? (
                  <>
                    {preview.currency ? preview.currency + " " : ""}
                    {preview.subtotal.toFixed(2)}
                  </>
                ) : (
                  <span className="text-gray-500">N/A</span>
                )}
              </p>
              <p>
                <span className="font-medium">Total:</span>{" "}
                {preview.total != null ? (
                  <>
                    {preview.currency ? preview.currency + " " : ""}
                    {preview.total.toFixed(2)}
                  </>
                ) : (
                  <span className="text-gray-500">N/A</span>
                )}
              </p>
              <p className="text-xs text-gray-700">
                Document ID:{" "}
                {preview.documentId ?? (
                  <span className="text-gray-500">N/A</span>
                )}
              </p>
            </div>
          </div>

          <div className="border border-black rounded-md p-3 bg-white">
            <h2 className="text-sm font-semibold mb-2">Line Items</h2>
            {preview.lineItems.length === 0 ? (
              <p className="text-sm text-gray-700">
                No line items found in this JSON.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs border border-black border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-black px-2 py-1 text-left">
                        #
                      </th>
                      <th className="border border-black px-2 py-1 text-left">
                        Description
                      </th>
                      <th className="border border-black px-2 py-1 text-right">
                        Qty
                      </th>
                      <th className="border border-black px-2 py-1 text-right">
                        Unit Price
                      </th>
                      <th className="border border-black px-2 py-1 text-right">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.lineItems.map((item, index) => (
                      <tr key={item.id ?? index}>
                        <td className="border border-black px-2 py-1 align-top">
                          {index + 1}
                        </td>
                        <td className="border border-black px-2 py-1 align-top">
                          {item.description || (
                            <span className="text-gray-500">No description</span>
                          )}
                        </td>
                        <td className="border border-black px-2 py-1 text-right align-top">
                          {item.quantity != null ? item.quantity : (
                            <span className="text-gray-500">–</span>
                          )}
                        </td>
                        <td className="border border-black px-2 py-1 text-right align-top">
                          {item.unitPrice != null ? (
                            <>
                              {preview.currency ? preview.currency + " " : ""}
                              {item.unitPrice.toFixed(2)}
                            </>
                          ) : (
                            <span className="text-gray-500">–</span>
                          )}
                        </td>
                        <td className="border border-black px-2 py-1 text-right align-top">
                          {item.total != null ? (
                            <>
                              {preview.currency ? preview.currency + " " : ""}
                              {item.total.toFixed(2)}
                            </>
                          ) : (
                            <span className="text-gray-500">–</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
