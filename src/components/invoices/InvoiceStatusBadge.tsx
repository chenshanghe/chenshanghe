import { cn, STATUS_COLORS, STATUS_LABELS } from "@/lib/utils";

export function InvoiceStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        STATUS_COLORS[status] ?? "bg-gray-100 text-gray-600"
      )}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
