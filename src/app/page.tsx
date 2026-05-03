import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, STATUS_LABELS, STATUS_COLORS, cn } from "@/lib/utils";

async function getStats() {
  const [total, pending, invoices, amountResult] = await Promise.all([
    prisma.invoice.count(),
    prisma.invoice.count({ where: { invoiceStatus: "PENDING" } }),
    prisma.invoice.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.invoice.aggregate({ _sum: { totalAmount: true } }),
  ]);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthTotal = await prisma.invoice.aggregate({
    where: { createdAt: { gte: monthStart } },
    _sum: { totalAmount: true },
  });

  return {
    total,
    pending,
    totalAmount: amountResult._sum.totalAmount ?? 0,
    monthAmount: monthTotal._sum.totalAmount ?? 0,
    recent: invoices,
  };
}

export default async function DashboardPage() {
  const stats = await getStats();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">首页</h1>
        <Link
          href="/invoices/new"
          className="rounded-md bg-orange-500 px-4 py-2 text-sm text-white hover:bg-orange-600"
        >
          上传发票
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "发票总数", value: `${stats.total} 张` },
          { label: "总金额", value: formatCurrency(stats.totalAmount) },
          { label: "待确认", value: `${stats.pending} 张` },
          { label: "本月录入", value: formatCurrency(stats.monthAmount) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="text-xs text-gray-400">{stat.label}</p>
            <p className="mt-1 text-xl font-semibold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-medium text-gray-700">最近发票</h2>
        {stats.recent.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 py-12 text-center">
            <p className="text-sm text-gray-400">还没有发票</p>
            <Link
              href="/invoices/new"
              className="mt-2 inline-block text-sm text-orange-500 hover:text-orange-700"
            >
              上传第一张发票 →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left">开票日期</th>
                  <th className="px-4 py-3 text-left">发票号码</th>
                  <th className="px-4 py-3 text-left">销售方</th>
                  <th className="px-4 py-3 text-right">金额</th>
                  <th className="px-4 py-3 text-center">状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.recent.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{formatDate(inv.invoiceDate)}</td>
                    <td className="px-4 py-3 font-mono">{inv.invoiceNumber ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/invoices/${inv.id}`}
                        className="text-orange-600 hover:underline"
                      >
                        {inv.vendorName ?? "—"}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-orange-600">
                      {formatCurrency(inv.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                          STATUS_COLORS[inv.invoiceStatus] ?? "bg-gray-100 text-gray-600"
                        )}
                      >
                        {STATUS_LABELS[inv.invoiceStatus] ?? inv.invoiceStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
