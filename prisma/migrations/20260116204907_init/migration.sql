-- CreateTable
CREATE TABLE "Receipt" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "veryfiId" INTEGER,
    "reference" TEXT,
    "documentDate" DATETIME,
    "vendorName" TEXT,
    "currency" TEXT,
    "subtotal" DECIMAL,
    "total" DECIMAL,
    "rawJson" JSONB NOT NULL
);

-- CreateTable
CREATE TABLE "ReceiptItem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "receiptId" INTEGER NOT NULL,
    "lineId" INTEGER,
    "description" TEXT NOT NULL,
    "quantity" REAL,
    "unitPrice" DECIMAL,
    "total" DECIMAL,
    CONSTRAINT "ReceiptItem_receiptId_fkey" FOREIGN KEY ("receiptId") REFERENCES "Receipt" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
