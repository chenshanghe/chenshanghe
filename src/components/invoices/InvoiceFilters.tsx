"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

const STATUS_OPTIONS = [
  { value: "ALL", label: "全部" },
  { value: "PENDING", label: "待确认" },
  { value: "VERIFIED", label: "已确认" },
  { value: "REJECTED", label: "已拒绝" },
  { value: "REIMBURSED", label: "已报销" },
];

export function InvoiceFilters() {
  const router = useRouter();
  const params = useSearchParams();

  const update = useCallback(
    (key: string, value: string) => {
      const p = new URLSearchParams(params.toString());
      if (value && value !== "ALL") {
        p.set(key, value);
      } else {
        p.delete(key);
      }
      p.delete("page");
      router.push(`/invoices?${p.toString()}`);
    },
    [params, router]
  );

  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        type="text"
        placeholder="搜索发票号、销售方..."
        defaultValue={params.get("search") ?? ""}
        onChange={(e) => update("search", e.target.value)}
        className="h-9 rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400"
      />
      <select
        defaultValue={params.get("status") ?? "ALL"}
        onChange={(e) => update("status", e.target.value)}
        className="h-9 rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-orange-400"
      >
        {STATUS_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
