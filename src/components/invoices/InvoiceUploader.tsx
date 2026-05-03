"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { cn } from "@/lib/utils";

interface Props {
  onFile: (file: File) => void;
  file?: File | null;
}

export function InvoiceUploader({ onFile, file }: Props) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted[0]) onFile(accepted[0]);
    },
    [onFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 text-center transition-colors",
        isDragActive
          ? "border-orange-400 bg-orange-50"
          : "border-gray-300 hover:border-orange-400 hover:bg-orange-50"
      )}
    >
      <input {...getInputProps()} />
      {file ? (
        <div className="space-y-1">
          <p className="text-sm font-medium text-gray-800">{file.name}</p>
          <p className="text-xs text-gray-500">
            {(file.size / 1024).toFixed(0)} KB · 点击或拖拽重新选择
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-4xl">🍠</div>
          <p className="text-sm text-gray-600">
            {isDragActive ? "松开以上传" : "拖拽发票到这里，或点击选择文件"}
          </p>
          <p className="text-xs text-gray-400">支持 JPG、PNG、PDF，最大 20MB</p>
        </div>
      )}
    </div>
  );
}
