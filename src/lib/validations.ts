import { z } from "zod";

export const LineItemSchema = z.object({
  name: z.string().min(1),
  specification: z.string().nullable().optional(),
  unit: z.string().nullable().optional(),
  quantity: z.coerce.number().nullable().optional(),
  unitPrice: z.coerce.number().nullable().optional(),
  amount: z.coerce.number().nullable().optional(),
  taxRate: z.string().nullable().optional(),
  taxAmount: z.coerce.number().nullable().optional(),
});

export const InvoiceCreateSchema = z.object({
  fileName: z.string(),
  filePath: z.string(),
  fileType: z.string(),
  invoiceType: z.string().nullable().optional(),
  invoiceCode: z.string().nullable().optional(),
  invoiceNumber: z.string().nullable().optional(),
  invoiceDate: z.string().nullable().optional(),
  vendorName: z.string().nullable().optional(),
  vendorTaxId: z.string().nullable().optional(),
  vendorAddress: z.string().nullable().optional(),
  vendorBank: z.string().nullable().optional(),
  buyerName: z.string().nullable().optional(),
  buyerTaxId: z.string().nullable().optional(),
  buyerAddress: z.string().nullable().optional(),
  buyerBank: z.string().nullable().optional(),
  subtotal: z.coerce.number().nullable().optional(),
  taxRate: z.string().nullable().optional(),
  taxAmount: z.coerce.number().nullable().optional(),
  totalAmount: z.coerce.number().nullable().optional(),
  remarks: z.string().nullable().optional(),
  ocrRawResponse: z.string().nullable().optional(),
  lineItems: z.array(LineItemSchema).optional().default([]),
});

export const InvoiceUpdateSchema = InvoiceCreateSchema.omit({
  fileName: true,
  filePath: true,
  fileType: true,
}).extend({
  invoiceStatus: z.string().optional(),
  lineItems: z.array(LineItemSchema).optional(),
});

export type InvoiceCreateInput = z.infer<typeof InvoiceCreateSchema>;
export type InvoiceUpdateInput = z.infer<typeof InvoiceUpdateSchema>;
