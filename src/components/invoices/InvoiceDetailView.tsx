import type { InvoiceWithLineItems } from "@/types/invoice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";

interface Props {
  invoice: InvoiceWithLineItems;
}

function DL({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex gap-2">
      <dt className="w-28 shrink-0 text-xs text-gray-400">{label}</dt>
      <dd className="text-sm text-gray-800">{value ?? "—"}</dd>
    </div>
  );
}

function SectionBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <h3 className="mb-3 text-sm font-medium text-gray-700">{title}</h3>
      <dl className="space-y-1.5">{children}</dl>
    </div>
  );
}

export function InvoiceDetailView({ invoice }: Props) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h2 className="text-base font-semibold text-gray-900">
          {invoice.invoiceType ?? "增值税发票"}
        </h2>
        <InvoiceStatusBadge status={invoice.invoiceStatus} />
      </div>

      <SectionBox title="发票基本信息">
        <DL label="发票代码" value={invoice.invoiceCode} />
        <DL label="发票号码" value={invoice.invoiceNumber} />
        <DL label="开票日期" value={formatDate(invoice.invoiceDate)} />
      </SectionBox>

      <div className="grid grid-cols-2 gap-4">
        <SectionBox title="销售方">
          <DL label="名称" value={invoice.vendorName} />
          <DL label="税号" value={invoice.vendorTaxId} />
          <DL label="地址电话" value={invoice.vendorAddress} />
          <DL label="开户行账号" value={invoice.vendorBank} />
        </SectionBox>
        <SectionBox title="购买方">
          <DL label="名称" value={invoice.buyerName} />
          <DL label="税号" value={invoice.buyerTaxId} />
          <DL label="地址电话" value={invoice.buyerAddress} />
          <DL label="开户行账号" value={invoice.buyerBank} />
        </SectionBox>
      </div>

      <SectionBox title="金额">
        <div className="grid grid-cols-4 gap-2">
          <div className="text-center">
            <p className="text-xs text-gray-400">税率</p>
            <p className="text-sm font-medium">{invoice.taxRate ?? "—"}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400">合计金额</p>
            <p className="text-sm font-medium">{formatCurrency(invoice.subtotal)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400">合计税额</p>
            <p className="text-sm font-medium">{formatCurrency(invoice.taxAmount)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400">价税合计</p>
            <p className="text-lg font-bold text-orange-600">
              {formatCurrency(invoice.totalAmount)}
            </p>
          </div>
        </div>
      </SectionBox>

      {invoice.lineItems.length > 0 && (
        <div className="rounded-lg border border-gray-200 p-4">
          <h3 className="mb-3 text-sm font-medium text-gray-700">货物明细</h3>
          <table className="w-full text-xs">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-2 py-1.5 text-left">名称</th>
                <th className="px-2 py-1.5 text-left">规格</th>
                <th className="px-2 py-1.5 text-center">单位</th>
                <th className="px-2 py-1.5 text-right">数量</th>
                <th className="px-2 py-1.5 text-right">单价</th>
                <th className="px-2 py-1.5 text-right">金额</th>
                <th className="px-2 py-1.5 text-center">税率</th>
                <th className="px-2 py-1.5 text-right">税额</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {invoice.lineItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-2 py-1.5">{item.name}</td>
                  <td className="px-2 py-1.5 text-gray-500">{item.specification ?? "—"}</td>
                  <td className="px-2 py-1.5 text-center">{item.unit ?? "—"}</td>
                  <td className="px-2 py-1.5 text-right">{item.quantity ?? "—"}</td>
                  <td className="px-2 py-1.5 text-right">{item.unitPrice ?? "—"}</td>
                  <td className="px-2 py-1.5 text-right">{formatCurrency(item.amount)}</td>
                  <td className="px-2 py-1.5 text-center">{item.taxRate ?? "—"}</td>
                  <td className="px-2 py-1.5 text-right">{formatCurrency(item.taxAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {invoice.remarks && (
        <SectionBox title="备注">
          <p className="text-sm text-gray-700">{invoice.remarks}</p>
        </SectionBox>
      )}
    </div>
  );
}
