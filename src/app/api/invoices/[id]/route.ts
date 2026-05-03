import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { InvoiceUpdateSchema } from "@/lib/validations";
import { deleteUploadedFile } from "@/lib/upload";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { lineItems: true },
  });
  if (!invoice) {
    return NextResponse.json({ error: "发票不存在" }, { status: 404 });
  }
  return NextResponse.json({ invoice });
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = InvoiceUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { lineItems, ...invoiceData } = parsed.data;

    const invoice = await prisma.$transaction(async (tx) => {
      if (lineItems !== undefined) {
        await tx.lineItem.deleteMany({ where: { invoiceId: id } });
      }
      return tx.invoice.update({
        where: { id },
        data: {
          ...invoiceData,
          ...(lineItems !== undefined && {
            lineItems: {
              create: lineItems.map((item) => ({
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
          }),
        },
        include: { lineItems: true },
      });
    });

    return NextResponse.json({ invoice });
  } catch (error) {
    console.error("Update invoice error:", error);
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const invoice = await prisma.invoice.findUnique({ where: { id } });
    if (!invoice) {
      return NextResponse.json({ error: "发票不存在" }, { status: 404 });
    }
    await prisma.invoice.delete({ where: { id } });
    await deleteUploadedFile(invoice.filePath);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete invoice error:", error);
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
