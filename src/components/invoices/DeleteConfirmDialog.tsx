"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";

interface Props {
  invoiceNumber?: string | null;
  onConfirm: () => void;
  loading?: boolean;
}

export function DeleteConfirmDialog({ invoiceNumber, onConfirm, loading }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="text-sm text-red-500 hover:text-red-700">删除</button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-6 shadow-lg">
          <Dialog.Title className="text-base font-semibold text-gray-900">
            确认删除
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-gray-500">
            确定要删除发票
            {invoiceNumber ? <strong className="text-gray-700"> #{invoiceNumber}</strong> : ""}
            ？此操作不可撤销。
          </Dialog.Description>
          <div className="mt-5 flex justify-end gap-3">
            <Dialog.Close asChild>
              <button className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                取消
              </button>
            </Dialog.Close>
            <button
              onClick={() => {
                onConfirm();
                setOpen(false);
              }}
              disabled={loading}
              className="rounded-md bg-red-500 px-4 py-2 text-sm text-white hover:bg-red-600 disabled:opacity-50"
            >
              {loading ? "删除中..." : "确认删除"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
