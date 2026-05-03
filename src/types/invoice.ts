import type { Invoice, LineItem } from "@prisma/client";

export type { Invoice, LineItem };

export type InvoiceWithLineItems = Invoice & { lineItems: LineItem[] };

export type InvoiceListResponse = {
  invoices: Invoice[];
  total: number;
  page: number;
  totalPages: number;
};

export type OcrResult = {
  invoiceType?: string | null;
  invoiceCode?: string | null;
  invoiceNumber?: string | null;
  invoiceDate?: string | null;
  vendorName?: string | null;
  vendorTaxId?: string | null;
  vendorAddress?: string | null;
  vendorBank?: string | null;
  buyerName?: string | null;
  buyerTaxId?: string | null;
  buyerAddress?: string | null;
  buyerBank?: string | null;
  subtotal?: number | null;
  taxRate?: string | null;
  taxAmount?: number | null;
  totalAmount?: number | null;
  remarks?: string | null;
  rawText?: string | null;
  lineItems?: LineItemInput[];
};

export type LineItemInput = {
  name: string;
  specification?: string | null;
  unit?: string | null;
  quantity?: number | null;
  unitPrice?: number | null;
  amount?: number | null;
  taxRate?: string | null;
  taxAmount?: number | null;
};
