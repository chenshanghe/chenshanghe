"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { InvoiceUploader } from "@/components/invoices/InvoiceUploader";
import { OcrResultForm } from "@/components/invoices/OcrResultForm";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { OcrResult } from "@/types/invoice";

type Step = "upload" | "recognizing" | "review";

export default function NewInvoicePage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [uploadInfo, setUploadInfo] = useState<{
    filePath: string;
    fileName: string;
    fileType: string;
  } | null>(null);
  const [ocrResult, setOcrResult] = useState<OcrResult | null>(null);
  const [saving, setSaving] = useState(false);

  const handleFile = useCallback((f: File) => {
    setFile(f);
  }, []);

  async function handleRecognize() {
    if (!file) return;
    setStep("recognizing");

    try {
      // Step 1: upload file
      const form = new FormData();
      form.append("file", file);
      const uploadRes = await fetch("/api/upload", { method: "POST", body: form });
      if (!uploadRes.ok) throw new Error("上传失败");
      const uploadData = await uploadRes.json();
      setUploadInfo(uploadData);

      // Step 2: OCR
      const ocrRes = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filePath: uploadData.filePath,
          fileType: uploadData.fileType,
          fileName: uploadData.fileName,
        }),
      });
      if (!ocrRes.ok) {
        const err = await ocrRes.json();
        throw new Error(err.error ?? "识别失败");
      }
      const ocrData = await ocrRes.json();
      setOcrResult(ocrData);
      setStep("review");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "识别失败，请重试");
      setStep("upload");
    }
  }

  async function handleSave(formData: Record<string, unknown>) {
    if (!uploadInfo) return;
    setSaving(true);
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          fileName: uploadInfo.fileName,
          filePath: uploadInfo.filePath,
          fileType: uploadInfo.fileType,
          ocrRawResponse: ocrResult?.rawText
            ? JSON.stringify({ rawText: ocrResult.rawText })
            : null,
        }),
      });
      if (!res.ok) throw new Error("保存失败");
      toast.success("发票已保存");
      router.push("/invoices");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">上传发票</h1>

      {step === "upload" && (
        <div className="mx-auto max-w-xl space-y-4">
          <InvoiceUploader onFile={handleFile} file={file} />
          {file && (
            <div className="flex justify-end">
              <button
                onClick={handleRecognize}
                className="rounded-md bg-orange-500 px-6 py-2 text-sm font-medium text-white hover:bg-orange-600"
              >
                开始识别
              </button>
            </div>
          )}
        </div>
      )}

      {step === "recognizing" && (
        <LoadingSpinner text="正在识别发票，请稍候..." />
      )}

      {step === "review" && ocrResult && uploadInfo && (
        <div className="grid grid-cols-5 gap-6">
          {/* Left: image preview */}
          <div className="col-span-2">
            <p className="mb-2 text-xs text-gray-400">原始发票</p>
            {uploadInfo.fileType === "application/pdf" ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                <span className="text-4xl">📄</span>
                <p className="mt-2 text-xs text-gray-500">{uploadInfo.fileName}</p>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/api/files/${uploadInfo.filePath.replace("uploads/", "")}`}
                alt="发票预览"
                className="w-full rounded-lg border border-gray-200 object-contain"
              />
            )}
            <button
              onClick={() => { setStep("upload"); setFile(null); setOcrResult(null); }}
              className="mt-2 text-xs text-gray-400 hover:text-gray-600"
            >
              重新上传
            </button>
          </div>

          {/* Right: form */}
          <div className="col-span-3">
            <OcrResultForm
              ocr={ocrResult}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onSubmit={handleSave as any}
              loading={saving}
            />
          </div>
        </div>
      )}
    </div>
  );
}
