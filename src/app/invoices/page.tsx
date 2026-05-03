import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";
import { InvoiceFilters } from "@/components/invoices/InvoiceFilters";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

interface PageProps {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}

async function InvoiceList({ search = "", status = "", page = 1 }: {
  search?: string;
  status?: string;
  page?: number;
}) {
  const limit = 20;
  const skip = (page - 1) * limit;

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
    prisma.invoice.findMany({ where, orderBy: { createdAt: "desc" }, skip, take: limit }),
    prisma.invoice.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  if (invoices.length === 0) return <EmptyState />;

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">共 {total} 条记录</p>
      <InvoiceTable invoices={invoices} />
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-2">
          {page > 1 && (
            <Link
              href={`/invoices?search=${search}&status=${status}&page=${page - 1}`}
              className="text-sm text-orange-500 hover:text-orange-700"
            >
              ← 上一页
            </Link>
          )}
          <span className="text-sm text-gray-500">
            第 {page} / {totalPages} 页
          </span>
          {page < totalPages && (
            <Link
              href={`/invoices?search=${search}&status=${status}&page=${page + 1}`}
              className="text-sm text-orange-500 hover:text-orange-700"
            >
              下一页 →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export default async function InvoicesPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const search = sp.search ?? "";
  const status = sp.status ?? "";
  const page = Math.max(1, parseInt(sp.page ?? "1"));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">发票列表</h1>
        <Link
          href="/invoices/new"
          className="rounded-md bg-orange-500 px-4 py-2 text-sm text-white hover:bg-orange-600"
        >
          上传发票
        </Link>
      </div>
      <Suspense fallback={null}>
        <InvoiceFilters />
      </Suspense>
      <Suspense fallback={<LoadingSpinner />}>
        <InvoiceList search={search} status={status} page={page} />
      </Suspense>
    </div>
  );
}
