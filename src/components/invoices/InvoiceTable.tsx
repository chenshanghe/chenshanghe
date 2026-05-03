"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Invoice } from "@/types/invoice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

interface Props {
  invoices: Invoice[];
  onDeleted?: () => void;
}

export function InvoiceTable({ invoices, onDeleted }: Props) {
  const router = useRouter();

  async function handleDelete(id: string) {
    const res = await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("发票已删除");
      onDeleted?.();
      router.refresh();
    } else {
      toast.error("删除失败");
    }
  }

  if (invoices.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-xs text-gray-500">
          <tr>
            <th className="px-4 py-3 text-left">开票日期</th>
            <th className="px-4 py-3 text-left">发票号码</th>
            <th className="px-4 py-3 text-left">销售方</th>
            <th className="px-4 py-3 text-right">金额</th>
            <th className="px-4 py-3 text-center">状态</th>
            <th className="px-4 py-3 text-center">操作</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {invoices.map((inv) => (
            <tr key={inv.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-gray-600">{formatDate(inv.invoiceDate)}</td>
              <td className="px-4 py-3 font-mono text-gray-800">
                {inv.invoiceNumber ?? "—"}
              </td>
              <td className="px-4 py-3 text-gray-800">{inv.vendorName ?? "—"}</td>
              <td className="px-4 py-3 text-right font-medium text-orange-600">
                {formatCurrency(inv.totalAmount)}
              </td>
              <td className="px-4 py-3 text-center">
                <InvoiceStatusBadge status={inv.invoiceStatus} />
              </td>
              <td className="px-4 py-3 text-center">
                <div className="flex items-center justify-center gap-3">
                  <Link
                    href={`/invoices/${inv.id}`}
                    className="text-orange-500 hover:text-orange-700"
                  >
                    查看
                  </Link>
                  <DeleteConfirmDialog
                    invoiceNumber={inv.invoiceNumber}
                    onConfirm={() => handleDelete(inv.id)}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
