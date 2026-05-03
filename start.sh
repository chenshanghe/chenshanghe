#!/bin/bash
# 启动红薯发票管家

echo "🍠 红薯发票管家"
echo ""

# Start Python OCR service in background
echo "启动 OCR 服务 (Python FastAPI)..."
cd ocr_service
pip install -r requirements.txt -q
uvicorn main:app --host 0.0.0.0 --port 8000 &
OCR_PID=$!
cd ..

echo "OCR 服务 PID: $OCR_PID"
echo ""
echo "启动 Web 服务 (Next.js)..."
npm run dev &
WEB_PID=$!

echo ""
echo "✅ 服务已启动"
echo "   Web: http://localhost:3000"
echo "   OCR: http://localhost:8000"
echo ""
echo "按 Ctrl+C 停止所有服务"

trap "kill $OCR_PID $WEB_PID 2>/dev/null; exit" INT TERM
wait
