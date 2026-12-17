# HocVu AI — Trợ lý ảo hội thoại tư vấn quy chế đào tạo cho sinh viên (NCKH 2026–2027)

**Tên đề tài:** *Xây dựng trợ lý ảo hội thoại (voice assistant) tư vấn quy chế đào tạo cho sinh viên, ứng dụng kiến trúc RAG (Retrieval-Augmented Generation) kết hợp Speech-to-Text/Text-to-Speech*  
**Cơ sở đào tạo:** Trường Đại học Hải Phòng (HPU) — Báo cáo tổng kết đợt nghiệm thu Học kỳ I năm học 2026 – 2027 (tháng 12/2026)  
**Giảng viên hướng dẫn:** TS. Lê Đăng Nguyên – ThS. Lê Thị Phương Anh (*Trung tâm Giáo dục Quốc phòng và An ninh*)  
**Nhóm sinh viên thực hiện:** Lê Văn Quản (`CNTT.K26-01`), Vũ Thị Minh Ngọc (`CNTT.K26-01`), Bùi Thị Bích Phương (`CNTT.K26-01`), Trần Đỗ Phương Vy (`CNTT.K27-02`) — *Khoa Công nghệ Thông tin*  
**Giấy phép mã nguồn phần mềm:** [MIT License](./LICENSE) · **Giấy phép bộ dữ liệu & thông báo:** [DATA_LICENSE.md](./DATA_LICENSE.md) *(tách riêng khỏi MIT)*

---

## Cấu trúc kho lưu trữ bàn giao

| Thư mục / Tệp | Nội dung bàn giao |
| --- | --- |
| [`01_Bao_cao/`](./01_Bao_cao/) | Báo cáo tổng kết đề tài NCKH sinh viên chuẩn Quy định Trường ĐH Hải Phòng:<br>• [`Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.pdf`](./01_Bao_cao/Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.pdf)<br>• [`Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.docx`](./01_Bao_cao/Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.docx)<br>• [`Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.md`](./01_Bao_cao/Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.md) (đủ mục lục, số trang thực tế và 17 hình tại [`01_Bao_cao/report_figs/`](./01_Bao_cao/report_figs/))<br>• [`report_format_sync_audit.json`](./01_Bao_cao/report_format_sync_audit.json) (bằng chứng kiểm toán đồng bộ tự động 3 định dạng DOCX/PDF/MD kèm mã băm SHA-256) |
| [`02_Ma_nguon/`](./02_Ma_nguon/) | Gói mã nguồn, dữ liệu Hai thư viện + Cầu nối, Thư viện song song 500 câu hỏi mẫu và giao diện biên dịch sẵn dùng font **`Be Vietnam Pro`** của **HocVu AI** (280 tệp):<br>• Lõi Python/FastAPI (`core/`, `server/`), **2 chế độ LLM** (`Cách 1: API` Gemini/OpenAI/OpenAI-compatible & `Cách 2: Local Qwen` qua Ollama `qwen2.5:3b` hoặc Python `transformers` `Qwen/Qwen2.5-1.5B-Instruct`), React 19 / TypeScript (`artifacts/hocvu/src/`) và gói biên dịch sẵn kèm font `Be Vietnam Pro` tự đóng gói (`artifacts/hocvu/dist/public/`)<br>• **Thư viện kiến thức song song (`/library`):** (1) *Văn bản quy định* + (2) *Thư viện 500 câu hỏi & câu trả lời mẫu* [`data/library_sample_qa_500.json`](./02_Ma_nguon/data/library_sample_qa_500.json) (`39` chính thức Tầng B, `28` `[MOCK]` Tầng A, `433` câu trả lời mẫu tham khảo/chờ cập nhật; API công khai `GET /api/knowledge/qa-library`)<br>• **Mật khẩu quản trị mặc định (`/documents`):** `hocvu@2026` (đặt `HV_API_TOKEN` trong `.env` để đổi mật khẩu riêng)<br>• **Thư viện 1 — Nhu cầu** [`data/library_1_demand.json`](./02_Ma_nguon/data/library_1_demand.json) (`500` câu chuẩn = `314 dhhp_real` [`832` bài hỏi thật ĐHHP 2019–2026] + `71 other_university_real` + `115 synthetic`, `contains_answers: false`) & **Thư viện 2 — Căn cứ** [`data/library_2_grounding.json`](./02_Ma_nguon/data/library_2_grounding.json) + **Cầu nối & Hàng chờ biên soạn** [`data/library_bridge_mapping.json`](./02_Ma_nguon/data/library_bridge_mapping.json), [`data/authoring_queue_seed.json`](./02_Ma_nguon/data/authoring_queue_seed.json)<br>• Chỉ mục dựng sẵn [`data/index/index.json`](./02_Ma_nguon/data/index/index.json) và 7 tệp JSON kết quả thực nghiệm thô (kèm Wilson 95% CI và Clause P/R/F1) tại [`data/results/`](./02_Ma_nguon/data/results/)<br>• **Kiểm thử tự động & CI/CD (`.github/workflows/ci.yml`):** **668 đạt + 17 skipped có điều kiện / 685 bài kiểm thử khai báo, 0 lỗi** (`578 đạt + 17 skipped / 595 bài Python unittest` trên 56 mô-đun + `90/90 bài Vitest` trên 10 tệp + `105/106 bài Node CJS`) |

> **Lưu ý minh bạch về cơ sở tri thức mặc định (`[MOCK] Demonstration Corpus` vs. Tầng B Nguồn chính thức công khai) và Giấy phép dữ liệu:**
> - **Tầng A (`core/corpus.py`):** Bộ 7 văn bản quy chế tích hợp sẵn là **bộ quy chế mô phỏng chuẩn hóa gắn nhãn `[MOCK]` (`is_mock: true`)** ở cả tiêu đề, trường `issuer`, API, giao diện và báo cáo, **không phải** văn bản pháp quy chính thức của Trường Đại học Hải Phòng.
> - **Tầng B (`data/library_2_grounding.json` → `tier_b_compiled_answers`):** Kho **FAQ tra cứu có kiểm chứng** biên soạn đối chiếu trực tiếp với thông báo, đề án tuyển sinh, hướng dẫn học vụ công khai trên `dhhp.edu.vn`, `tuyensinh.dhhp.edu.vn`, `sv.dhhp.edu.vn`, `exam.dhhp.edu.vn` và văn bản pháp quy Bộ GD&ĐT (liệt kê đầy đủ mảng `sources`/`source_urls`, `verified_date`, khoảng hiệu lực `[valid_from, valid_until]` theo từng thông báo — như `3650/TB-ĐHHP` tự động hạ nhãn sau `2026-09-15` — cùng `review_deadline` và `confidence_tier` A/B/C). Câu chưa xác minh được văn bản gốc giữ trạng thái `chua_co_du_lieu` kèm `needed_document` trong Hàng chờ biên soạn.
> - **Phạm vi phép đo định lượng Chương 4:** Toàn bộ số liệu định lượng trong báo cáo và `data/results/*.json` được đo ở chế độ **truy xuất BM25 + trích xuất tất định + FAQ Tầng B (`HV_SEMANTIC=0`, `HV_LLM=local`)**; cả tầng sinh bằng LLM lẫn mô hình nhúng ngữ nghĩa E5 đều ở trạng thái tắt trong thực nghiệm Học kỳ I.
> - **Phân tách giấy phép:** Mã nguồn phần mềm theo giấy phép [MIT](./LICENSE); bộ dữ liệu câu hỏi nghiên cứu và trích đoạn thông báo chính thức tuân theo điều khoản nghiên cứu học thuật phi thương mại tại [DATA_LICENSE.md](./DATA_LICENSE.md).

---

## Hướng dẫn khởi chạy nhanh (`02_Ma_nguon`)

Yêu cầu: **Python ≥ 3.12** (**khuyến nghị Python 3.12** cho Docker và chế độ Replit App Storage vì `replit-object-storage` chỉ hỗ trợ `< 3.13`; **Python 3.14.8 đã kiểm định đầy đủ** cho chế độ cục bộ SQLite/PostgreSQL với `pip install -r requirements.txt` và nạp trễ `psycopg`). Gói giao diện React 19 đã được biên dịch tĩnh kèm theo tại `02_Ma_nguon/artifacts/hocvu/dist/public` nên có thể khởi chạy máy chủ ngay mà không cần cài Node.js.

```powershell
cd 02_Ma_nguon
pip install -r requirements.txt

# Cách 1: Khởi chạy trên Windows (tự cấu hình UTF-8, phát hiện cache E5-Small nếu có)
.\run.bat

# Cách 2: Khởi chạy trực tiếp ở chế độ BM25 cục bộ gọn nhẹ
$env:HV_SEMANTIC = "0"
python manage.py serve --host 127.0.0.1 --port 8000 --open
```

Truy cập `http://127.0.0.1:8000` (khuyến nghị Google Chrome hoặc Microsoft Edge khi sử dụng nhận dạng giọng nói trực tuyến Web Speech API `vi-VN`).

### Cấu hình 2 chế độ LLM (Cách 1: API · Cách 2: Local Qwen) & Mật khẩu quản trị mặc định
- **Mật khẩu quản trị `/documents` mặc định:** `hocvu@2026` (đổi qua `HV_API_TOKEN` trong `.env`).
- **Kiểm tra trạng thái 2 chế độ LLM:** `python manage.py llm-status`

```powershell
# Cách 1 — API (Gemini / OpenAI / hoặc cổng OpenAI-compatible /chat/completions)
$env:HV_LLM = "api"
$env:GEMINI_API_KEY = "your_api_key"
python manage.py serve --host 127.0.0.1 --port 8000

# Cách 2 — Local Qwen (ưu tiên Ollama qwen2.5:3b nếu chạy, hoặc Python transformers Qwen/Qwen2.5-1.5B-Instruct)
python manage.py download-qwen
$env:HV_LLM = "local_qwen"
python manage.py serve --host 127.0.0.1 --port 8000
```

---

## Tái lập toàn bộ số liệu Chương 4 & Kiểm thử tự động

```powershell
cd 02_Ma_nguon
$env:HV_SEMANTIC = "0"

# 0. Tái tạo Hai thư viện + Cầu nối, Đánh giá khái quát hóa Paraphrase/Hold-out (105 câu mới) & Đo độ phủ trên 314 câu chuẩn dhhp_real
python scripts/build_knowledge_libraries.py
python scripts/evaluate_generalization_holdout.py --out data/results/generalization_holdout_eval.json
python scripts/evaluate_demand_library.py --out-json data/results/demand_library_eval.json --out-md docs/demand_coverage_report.md

# 1. Kiểm thử hồi quy 4 nhóm A–D, khảo sát độ nhạy ngưỡng và độ trễ ask() 5 vòng (n = 340)
python run_exp.py --rounds 5 --out data/results/exp_result.json

# 2. Đánh giá nhãn vàng cấp Điều (28/29, F1=98,4%), cấp Khoản (26/29 tập con; 21/29 tập chính xác, F1=84,8%) & Wilson 95% CI
python scripts/evaluate_fanpage_probe.py --out data/results/fanpage_probe_result.json

# 3. Phân tầng hậu kiểm 01/07/2026, nạp trực tuyến PDF tổng hợp & chạy hàm TS normalizeSpeechTranscript() (Node.js ≥ 20)
python scripts/evaluate_blind_and_voice.py --out data/results/blind_and_voice_eval.json

# 4. Đo đối chứng CPU truy xuất – kiểm chứng trên 73 đoạn không lưu đệm vs. lưu đệm ChunkFeatures (đồng nhất 80/80 câu)
python scripts/benchmark_searcher.py --compare-uncached

# 5. Kiểm toán đồng bộ tự động 3 định dạng báo cáo DOCX – PDF – Markdown (chạy sạch trên clone không có file - Copy.docx)
python scripts/verify_report_sync.py --report-dir ../01_Bao_cao

# 6. Chạy 595 bài kiểm thử Python unittest (578 đạt + 17 skipped có điều kiện khi không cấu hình PostgreSQL/Tesseract ngoài, 0 lỗi)
python -m unittest discover -s tests -p "test_*.py"

# 7. Kiểm tra kiểu tĩnh TypeScript, chạy 90/90 bài kiểm thử Vitest và biên dịch lại giao diện (Node.js ≥ 20)
npm.cmd --prefix artifacts/hocvu run typecheck
npm.cmd --prefix artifacts/hocvu run test
npm.cmd --prefix artifacts/hocvu run build
```
