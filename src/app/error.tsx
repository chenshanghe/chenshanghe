"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <p className="text-gray-500 mb-4">出错了：{error.message}</p>
      <button
        onClick={reset}
        className="rounded-md bg-orange-500 px-4 py-2 text-sm text-white hover:bg-orange-600"
      >
        重试
      </button>
    </div>
  );
}
