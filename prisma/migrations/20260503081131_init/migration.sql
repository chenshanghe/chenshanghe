-- CreateTable
CREATE TABLE "Invoice" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "fileName" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "ocrStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "ocrRawResponse" TEXT,
    "invoiceStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "invoiceCode" TEXT,
    "invoiceNumber" TEXT,
    "invoiceDate" TEXT,
    "invoiceType" TEXT,
    "vendorName" TEXT,
    "vendorTaxId" TEXT,
    "vendorAddress" TEXT,
    "vendorBank" TEXT,
    "buyerName" TEXT,
    "buyerTaxId" TEXT,
    "buyerAddress" TEXT,
    "buyerBank" TEXT,
    "subtotal" REAL,
    "taxRate" TEXT,
    "taxAmount" REAL,
    "totalAmount" REAL,
    "remarks" TEXT
);

-- CreateTable
CREATE TABLE "LineItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "invoiceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "specification" TEXT,
    "unit" TEXT,
    "quantity" REAL,
    "unitPrice" REAL,
    "amount" REAL,
    "taxRate" TEXT,
    "taxAmount" REAL,
    CONSTRAINT "LineItem_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "Invoice" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
