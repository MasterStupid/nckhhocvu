# HocVu AI — Trợ lý ảo hội thoại tư vấn quy chế đào tạo cho sinh viên (NCKH 2026–2027)

**Tên đề tài:** *Xây dựng trợ lý ảo hội thoại (voice assistant) tư vấn quy chế đào tạo cho sinh viên, ứng dụng kiến trúc RAG (Retrieval-Augmented Generation) kết hợp Speech-to-Text/Text-to-Speech*  
**Đơn vị:** Trường Đại học Hải Phòng (HPU) — Năm học 2026 – 2027  
**Giảng viên hướng dẫn:** TS. Lê Đăng Nguyên – ThS. Lê Thị Phương Anh  
**Nhóm sinh viên thực hiện:** Lê Văn Quản, Vũ Thị Minh Ngọc, Bùi Thị Bích Phương, Trần Đỗ Phương Vy (`CNTT.K26-01`, `CNTT.K27-02` – Khoa Công nghệ Thông tin)

---

## Cấu trúc kho lưu trữ

| Thư mục | Nội dung bàn giao |
| --- | --- |
| [`01_Bao_cao/`](./01_Bao_cao/) | Báo cáo tổng kết đề tài NCKH hoàn chỉnh (84 trang chuẩn quy định ĐH Hải Phòng):<br>• [`Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.pdf`](./01_Bao_cao/Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.pdf)<br>• [`Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.docx`](./01_Bao_cao/Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.docx)<br>• [`Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.md`](./01_Bao_cao/Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.md) |
| [`02_Ma_nguon/`](./02_Ma_nguon/) | Toàn bộ mã nguồn hệ thống **HocVu AI** (FastAPI + Lõi Hybrid RAG hai tầng + React 19 / TypeScript + Live Voice STT/TTS + Tesseract OCR cục bộ + 654 bài kiểm thử tự động & bộ dữ liệu thực chứng 500 bài hỏi thật `sinhvien.dhhp`). |

---

## Hướng dẫn khởi chạy nhanh (`02_Ma_nguon`)

Yêu cầu: **Python 3.10+** (gói giao diện sản xuất React 19 đã được biên dịch sẵn tại `02_Ma_nguon/artifacts/hocvu/dist/public`, chạy ngay không cần Node.js).

```powershell
cd 02_Ma_nguon
pip install -r requirements.txt

# Cách 1: Khởi chạy một chạm trên Windows (tự cấu hình UTF-8, phát hiện cache E5-Small và mở trình duyệt)
.\run.bat

# Cách 2: Khởi chạy trực tiếp qua công cụ quản lý
python manage.py serve --host 127.0.0.1 --port 8000 --open
```

Truy cập ứng dụng tại `http://127.0.0.1:8000` (khuyến nghị mở bằng Google Chrome hoặc Microsoft Edge để sử dụng nhận dạng giọng nói `vi-VN` và chế độ **Hội thoại Live**).

### Tùy chọn bật LLM mở cục bộ qua Ollama
```powershell
$env:HV_LLM = "ollama"
$env:OLLAMA_MODEL = "qwen2.5:3b"
python manage.py serve --host 127.0.0.1 --port 8000
```

---

## Tái lập thực nghiệm & Kiểm thử tự động

```powershell
cd 02_Ma_nguon

# 1. Thực nghiệm 4 nhóm chuẩn A–D, khảo sát độ nhạy ngưỡng và phân bố độ trễ 5 vòng
python run_exp.py --rounds 5 --out exp_result.json

# 2. Thực nghiệm trên 217 câu hỏi chuẩn (500 bài đăng thật) từ cộng đồng sinhvien.dhhp
python scripts/evaluate_fanpage_probe.py --out fanpage_probe_result.json

# 3. Kiểm định phân tách thời gian (Wave 4 Hold-out), nạp nóng PDF nhiều trang & đo WER giọng nói
python scripts/evaluate_blind_and_voice.py --out blind_and_voice_eval.json

# 4. Chạy 571 bài kiểm thử tự động phía Python (Backend, Lõi RAG, Bảo mật, OCR & Fanpage)
python -m unittest discover -s tests -p "test_*.py"

# 5. Chạy 83 bài kiểm thử giao diện React/TypeScript (khi có Node.js 20+ và pnpm)
pnpm.cmd --dir artifacts/hocvu test
```
