import { NextRequest, NextResponse } from "next/server";
import { readUploadedFile } from "@/lib/upload";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { filePath, fileType, fileName } = body;

    if (!filePath || !fileType) {
      return NextResponse.json({ error: "缺少参数" }, { status: 400 });
    }

    const ocrUrl = process.env.OCR_SERVICE_URL ?? "http://localhost:8000";

    const buffer = await readUploadedFile(filePath);
    const blob = new Blob([new Uint8Array(buffer)], { type: fileType });
    const form = new FormData();
    form.append("file", blob, fileName ?? "invoice.jpg");

    const res = await fetch(`${ocrUrl}/ocr`, { method: "POST", body: form });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`OCR服务错误: ${err}`);
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("OCR error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "OCR识别失败" },
      { status: 500 }
    );
  }
}
