"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import type { InvoiceWithLineItems } from "@/types/invoice";
import { InvoiceDetailView } from "@/components/invoices/InvoiceDetailView";
import { OcrResultForm } from "@/components/invoices/OcrResultForm";
import { DeleteConfirmDialog } from "@/components/invoices/DeleteConfirmDialog";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { InvoiceStatusBadge } from "@/components/invoices/InvoiceStatusBadge";

const STATUS_OPTIONS = [
  { value: "PENDING", label: "待确认" },
  { value: "VERIFIED", label: "已确认" },
  { value: "REJECTED", label: "已拒绝" },
  { value: "REIMBURSED", label: "已报销" },
];

export default function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [invoice, setInvoice] = useState<InvoiceWithLineItems | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/invoices/${id}`)
      .then((r) => r.json())
      .then((d) => setInvoice(d.invoice))
      .catch(() => toast.error("加载失败"))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleStatusChange(status: string) {
    const res = await fetch(`/api/invoices/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invoiceStatus: status }),
    });
    if (res.ok) {
      const d = await res.json();
      setInvoice(d.invoice);
      toast.success("状态已更新");
    } else {
      toast.error("更新失败");
    }
  }

  async function handleDelete() {
    const res = await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("发票已删除");
      router.push("/invoices");
    } else {
      toast.error("删除失败");
    }
  }

  async function handleSave(formData: Record<string, unknown>) {
    setSaving(true);
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("保存失败");
      const d = await res.json();
      setInvoice(d.invoice);
      setEditing(false);
      toast.success("已保存");
    } catch {
      toast.error("保存失败");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingSpinner />;
  if (!invoice) return <p className="text-gray-500">发票不存在</p>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/invoices" className="text-sm text-gray-400 hover:text-gray-600">
            ← 返回列表
          </Link>
          <h1 className="text-lg font-semibold text-gray-900">
            发票 #{invoice.invoiceNumber ?? "—"}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={invoice.invoiceStatus}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="h-8 rounded border border-gray-300 px-2 text-xs outline-none focus:border-orange-400"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <button
            onClick={() => setEditing(!editing)}
            className="text-sm text-orange-500 hover:text-orange-700"
          >
            {editing ? "取消编辑" : "编辑"}
          </button>
          <DeleteConfirmDialog
            invoiceNumber={invoice.invoiceNumber}
            onConfirm={handleDelete}
          />
        </div>
      </div>

      {editing ? (
        <div className="grid grid-cols-5 gap-6">
          <div className="col-span-2">
            <p className="mb-2 text-xs text-gray-400">原始发票</p>
            {invoice.fileType === "application/pdf" ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                <span className="text-4xl">📄</span>
                <p className="mt-2 text-xs text-gray-500">{invoice.fileName}</p>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/api/files/${invoice.filePath.replace("uploads/", "")}`}
                alt="发票预览"
                className="w-full rounded-lg border border-gray-200 object-contain"
              />
            )}
          </div>
          <div className="col-span-3">
            <OcrResultForm
              ocr={{
                ...invoice,
                invoiceDate: invoice.invoiceDate ?? undefined,
                lineItems: invoice.lineItems,
              }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onSubmit={handleSave as any}
              loading={saving}
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-6">
          <div className="col-span-2">
            <p className="mb-2 text-xs text-gray-400">原始发票</p>
            {invoice.fileType === "application/pdf" ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                <span className="text-4xl">📄</span>
                <p className="mt-2 text-xs text-gray-500">{invoice.fileName}</p>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/api/files/${invoice.filePath.replace("uploads/", "")}`}
                alt="发票预览"
                className="w-full rounded-lg border border-gray-200 object-contain"
              />
            )}
          </div>
          <div className="col-span-3">
            <InvoiceDetailView invoice={invoice} />
          </div>
        </div>
      )}
    </div>
  );
}
