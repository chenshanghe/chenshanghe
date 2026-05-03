"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { OcrResult, LineItemInput } from "@/types/invoice";

const LineItemRow = z.object({
  name: z.string().min(1, "必填"),
  specification: z.string().default(""),
  unit: z.string().default(""),
  quantity: z.coerce.number().nullable().optional(),
  unitPrice: z.coerce.number().nullable().optional(),
  amount: z.coerce.number().nullable().optional(),
  taxRate: z.string().default(""),
  taxAmount: z.coerce.number().nullable().optional(),
});

const FormSchema = z.object({
  invoiceType: z.string().default(""),
  invoiceCode: z.string().default(""),
  invoiceNumber: z.string().default(""),
  invoiceDate: z.string().default(""),
  vendorName: z.string().default(""),
  vendorTaxId: z.string().default(""),
  vendorAddress: z.string().default(""),
  vendorBank: z.string().default(""),
  buyerName: z.string().default(""),
  buyerTaxId: z.string().default(""),
  buyerAddress: z.string().default(""),
  buyerBank: z.string().default(""),
  subtotal: z.coerce.number().nullable().optional(),
  taxRate: z.string().default(""),
  taxAmount: z.coerce.number().nullable().optional(),
  totalAmount: z.coerce.number().nullable().optional(),
  remarks: z.string().default(""),
  lineItems: z.array(LineItemRow).default([]),
});

type FormValues = z.input<typeof FormSchema>;

interface Props {
  ocr: OcrResult;
  onSubmit: (data: FormValues) => void;
  loading?: boolean;
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs text-gray-500">{label}</label>
      {children}
      {error && <p className="mt-0.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400"
    />
  );
}

function NumInput({
  value,
  onChange,
  placeholder,
}: {
  value: number | null | undefined;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="number"
      step="0.01"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder ?? "0.00"}
      className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400"
    />
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-3 border-b border-gray-100 pb-1 text-sm font-medium text-gray-700">
        {title}
      </h3>
      <div className="grid grid-cols-2 gap-3">{children}</div>
    </div>
  );
}

export function OcrResultForm({ ocr, onSubmit, loading }: Props) {
  const defaultLineItems = (ocr.lineItems ?? []).map((li) => ({
    name: li.name ?? "",
    specification: li.specification ?? "",
    unit: li.unit ?? "",
    quantity: li.quantity ?? undefined,
    unitPrice: li.unitPrice ?? undefined,
    amount: li.amount ?? undefined,
    taxRate: li.taxRate ?? "",
    taxAmount: li.taxAmount ?? undefined,
  }));

  const { register, control, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      invoiceType: ocr.invoiceType ?? "",
      invoiceCode: ocr.invoiceCode ?? "",
      invoiceNumber: ocr.invoiceNumber ?? "",
      invoiceDate: ocr.invoiceDate ?? "",
      vendorName: ocr.vendorName ?? "",
      vendorTaxId: ocr.vendorTaxId ?? "",
      vendorAddress: ocr.vendorAddress ?? "",
      vendorBank: ocr.vendorBank ?? "",
      buyerName: ocr.buyerName ?? "",
      buyerTaxId: ocr.buyerTaxId ?? "",
      buyerAddress: ocr.buyerAddress ?? "",
      buyerBank: ocr.buyerBank ?? "",
      subtotal: ocr.subtotal ?? null,
      taxRate: ocr.taxRate ?? "",
      taxAmount: ocr.taxAmount ?? null,
      totalAmount: ocr.totalAmount ?? null,
      remarks: ocr.remarks ?? "",
      lineItems: defaultLineItems,
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "lineItems" });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Section title="发票基本信息">
        <Field label="发票类型">
          <input {...register("invoiceType")} className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400" />
        </Field>
        <Field label="开票日期">
          <input {...register("invoiceDate")} type="date" className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400" />
        </Field>
        <Field label="发票代码">
          <input {...register("invoiceCode")} className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm font-mono outline-none focus:border-orange-400" />
        </Field>
        <Field label="发票号码">
          <input {...register("invoiceNumber")} className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm font-mono outline-none focus:border-orange-400" />
        </Field>
      </Section>

      <Section title="销售方信息">
        <div className="col-span-2">
          <Field label="名称">
            <input {...register("vendorName")} className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400" />
          </Field>
        </div>
        <Field label="纳税人识别号">
          <input {...register("vendorTaxId")} className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm font-mono outline-none focus:border-orange-400" />
        </Field>
        <Field label="地址电话">
          <input {...register("vendorAddress")} className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400" />
        </Field>
        <div className="col-span-2">
          <Field label="开户行及账号">
            <input {...register("vendorBank")} className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400" />
          </Field>
        </div>
      </Section>

      <Section title="购买方信息">
        <div className="col-span-2">
          <Field label="名称">
            <input {...register("buyerName")} className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400" />
          </Field>
        </div>
        <Field label="纳税人识别号">
          <input {...register("buyerTaxId")} className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm font-mono outline-none focus:border-orange-400" />
        </Field>
        <Field label="地址电话">
          <input {...register("buyerAddress")} className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400" />
        </Field>
        <div className="col-span-2">
          <Field label="开户行及账号">
            <input {...register("buyerBank")} className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400" />
          </Field>
        </div>
      </Section>

      <Section title="金额信息">
        <Field label="税率">
          <input {...register("taxRate")} placeholder="13%" className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400" />
        </Field>
        <Field label="合计金额（不含税）">
          <input {...register("subtotal")} type="number" step="0.01" className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400" />
        </Field>
        <Field label="合计税额">
          <input {...register("taxAmount")} type="number" step="0.01" className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400" />
        </Field>
        <Field label="价税合计">
          <input {...register("totalAmount")} type="number" step="0.01" className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm font-medium outline-none focus:border-orange-400" />
        </Field>
      </Section>

      {/* Line Items */}
      <div>
        <h3 className="mb-3 border-b border-gray-100 pb-1 text-sm font-medium text-gray-700">
          货物明细
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-2 py-2 text-left">名称</th>
                <th className="px-2 py-2 text-left">规格</th>
                <th className="px-2 py-2 text-left">单位</th>
                <th className="px-2 py-2 text-right">数量</th>
                <th className="px-2 py-2 text-right">单价</th>
                <th className="px-2 py-2 text-right">金额</th>
                <th className="px-2 py-2 text-center">税率</th>
                <th className="px-2 py-2 text-right">税额</th>
                <th className="px-2 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {fields.map((field, idx) => (
                <tr key={field.id}>
                  <td className="px-1 py-1">
                    <input {...register(`lineItems.${idx}.name`)} className="w-full rounded border border-gray-200 px-1.5 py-1 text-xs outline-none focus:border-orange-300" />
                  </td>
                  <td className="px-1 py-1">
                    <input {...register(`lineItems.${idx}.specification`)} className="w-20 rounded border border-gray-200 px-1.5 py-1 text-xs outline-none focus:border-orange-300" />
                  </td>
                  <td className="px-1 py-1">
                    <input {...register(`lineItems.${idx}.unit`)} className="w-12 rounded border border-gray-200 px-1.5 py-1 text-xs outline-none focus:border-orange-300" />
                  </td>
                  <td className="px-1 py-1">
                    <input {...register(`lineItems.${idx}.quantity`)} type="number" step="any" className="w-16 rounded border border-gray-200 px-1.5 py-1 text-right text-xs outline-none focus:border-orange-300" />
                  </td>
                  <td className="px-1 py-1">
                    <input {...register(`lineItems.${idx}.unitPrice`)} type="number" step="0.01" className="w-20 rounded border border-gray-200 px-1.5 py-1 text-right text-xs outline-none focus:border-orange-300" />
                  </td>
                  <td className="px-1 py-1">
                    <input {...register(`lineItems.${idx}.amount`)} type="number" step="0.01" className="w-20 rounded border border-gray-200 px-1.5 py-1 text-right text-xs outline-none focus:border-orange-300" />
                  </td>
                  <td className="px-1 py-1">
                    <input {...register(`lineItems.${idx}.taxRate`)} className="w-12 rounded border border-gray-200 px-1.5 py-1 text-center text-xs outline-none focus:border-orange-300" />
                  </td>
                  <td className="px-1 py-1">
                    <input {...register(`lineItems.${idx}.taxAmount`)} type="number" step="0.01" className="w-20 rounded border border-gray-200 px-1.5 py-1 text-right text-xs outline-none focus:border-orange-300" />
                  </td>
                  <td className="px-1 py-1">
                    <button
                      type="button"
                      onClick={() => remove(idx)}
                      className="text-red-400 hover:text-red-600"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          onClick={() =>
            append({
              name: "",
              specification: "",
              unit: "",
              quantity: null,
              unitPrice: null,
              amount: null,
              taxRate: "",
              taxAmount: null,
            })
          }
          className="mt-2 text-xs text-orange-500 hover:text-orange-700"
        >
          + 添加明细行
        </button>
      </div>

      <Field label="备注">
        <textarea
          {...register("remarks")}
          rows={2}
          className="w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400"
        />
      </Field>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-orange-500 px-6 py-2 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-50"
        >
          {loading ? "保存中..." : "保存发票"}
        </button>
      </div>
    </form>
  );
}
