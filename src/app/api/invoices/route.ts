import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { InvoiceCreateSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const limit = 20;
  const skip = (page - 1) * limit;
  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "";

  const where: Record<string, unknown> = {};
  if (status && status !== "ALL") where.invoiceStatus = status;
  if (search) {
    where.OR = [
      { vendorName: { contains: search } },
      { buyerName: { contains: search } },
      { invoiceNumber: { contains: search } },
    ];
  }

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.invoice.count({ where }),
  ]);

  return NextResponse.json({
    invoices,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = InvoiceCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { lineItems, ...invoiceData } = parsed.data;

    const invoice = await prisma.invoice.create({
      data: {
        ...invoiceData,
        ocrStatus: "SUCCESS",
        lineItems: {
          create: (lineItems ?? []).map((item) => ({
            name: item.name,
            specification: item.specification ?? null,
            unit: item.unit ?? null,
            quantity: item.quantity ?? null,
            unitPrice: item.unitPrice ?? null,
            amount: item.amount ?? null,
            taxRate: item.taxRate ?? null,
            taxAmount: item.taxAmount ?? null,
          })),
        },
      },
      include: { lineItems: true },
    });

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (error) {
    console.error("Create invoice error:", error);
    return NextResponse.json({ error: "保存发票失败" }, { status: 500 });
  }
}
