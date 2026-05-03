import Link from "next/link";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-6xl mb-4">🍠</div>
      <p className="text-gray-500 mb-4">还没有发票，上传第一张吧</p>
      <Link
        href="/invoices/new"
        className="rounded-md bg-orange-500 px-4 py-2 text-sm text-white hover:bg-orange-600"
      >
        上传发票
      </Link>
    </div>
  );
}
