# HocVu AI — Trợ lý ảo hội thoại tư vấn quy chế đào tạo cho sinh viên (NCKH 2026–2027)

**Tên đề tài:** *Xây dựng trợ lý ảo hội thoại (voice assistant) tư vấn quy chế đào tạo cho sinh viên, ứng dụng kiến trúc RAG (Retrieval-Augmented Generation) kết hợp Speech-to-Text/Text-to-Speech*  
**Cơ sở đào tạo:** Trường Đại học Hải Phòng (HPU) — Báo cáo tổng kết đợt nghiệm thu Học kỳ I năm học 2026 – 2027 (tháng 12/2026)  
**Giảng viên hướng dẫn:** TS. Lê Đăng Nguyên – ThS. Lê Thị Phương Anh (*Trung tâm Giáo dục Quốc phòng và An ninh*)  
**Nhóm sinh viên thực hiện:** Lê Văn Quản (`CNTT.K26-01`), Vũ Thị Minh Ngọc (`CNTT.K26-01`), Bùi Thị Bích Phương (`CNTT.K26-01`), Trần Đỗ Phương Vy (`CNTT.K27-02`) — *Khoa Công nghệ Thông tin*  
**Giấy phép mã nguồn:** [MIT License](./LICENSE)

---

## Cấu trúc kho lưu trữ bàn giao

| Thư mục / Tệp | Nội dung bàn giao |
| --- | --- |
| [`01_Bao_cao/`](./01_Bao_cao/) | Báo cáo tổng kết đề tài NCKH sinh viên chuẩn Quy định Trường ĐH Hải Phòng:<br>• [`Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.pdf`](./01_Bao_cao/Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.pdf)<br>• [`Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.docx`](./01_Bao_cao/Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.docx)<br>• [`Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.md`](./01_Bao_cao/Bao_cao_Tong_ket_NCKH_HocVu_AI_2026_2027.md) (đủ mục lục, số trang thực tế và 17 hình tại [`01_Bao_cao/report_figs/`](./01_Bao_cao/report_figs/)) |
| [`02_Ma_nguon/`](./02_Ma_nguon/) | Gói mã nguồn, dữ liệu Hai thư viện + Cầu nối và giao diện biên dịch sẵn của **HocVu AI** (286 tệp, 92.170 dòng):<br>• Lõi Python/FastAPI (`core/`, `server/`), mô-đun Tri thức Hướng nhu cầu (`core/knowledge_library.py`), React 19 / TypeScript (`artifacts/hocvu/src/`) và gói biên dịch sẵn (`artifacts/hocvu/dist/public/`)<br>• **Thư viện 1 — Nhu cầu** [`data/library_1_demand.json`](./02_Ma_nguon/data/library_1_demand.json) (`500` câu chuẩn = `314 dhhp_real` [`832` bài hỏi thật ĐHHP 2019–2026] + `71 other_university_real` + `115 synthetic`, `contains_answers: false`, 0 PII)<br>• **Thư viện 2 — Căn cứ** [`data/library_2_grounding.json`](./02_Ma_nguon/data/library_2_grounding.json) (Tầng A: 7 văn bản `[MOCK]`; Tầng B: các câu trả lời biên soạn từ thông báo/văn bản chính thức công khai thật ĐHHP & Bộ GD&ĐT kèm `confidence_tier` A/B/C, `verified_date`, `review_deadline`)<br>• **Cầu nối & Hàng chờ biên soạn** [`data/library_bridge_mapping.json`](./02_Ma_nguon/data/library_bridge_mapping.json), [`data/authoring_queue_seed.json`](./02_Ma_nguon/data/authoring_queue_seed.json) và báo cáo đo độ phủ + tự chấm 100 điểm [`docs/demand_coverage_report.md`](./02_Ma_nguon/docs/demand_coverage_report.md)<br>• Chỉ mục dựng sẵn [`data/index/index.json`](./02_Ma_nguon/data/index/index.json) và 5 tệp JSON kết quả thực nghiệm thô tại [`data/results/`](./02_Ma_nguon/data/results/)<br>• **664 bài kiểm thử tự động** (`577` Python `unittest` trên 55 mô-đun + `87` bài kiểm thử Vitest trên 10 tệp) |

> **Lưu ý minh bạch về cơ sở tri thức mặc định (`[MOCK] Demonstration Corpus` vs. Tầng B Nguồn chính thức thật):**
> - **Tầng A (`core/corpus.py`):** Bộ 7 văn bản quy chế tích hợp sẵn là **bộ quy chế mô phỏng chuẩn hóa gắn nhãn `[MOCK]` (`is_mock: true`)** ở mọi tầng dữ liệu, API, giao diện và báo cáo, **không phải** văn bản pháp quy chính thức của Trường Đại học Hải Phòng.
> - **Tầng B (`data/library_2_grounding.json` → `tier_b_compiled_answers`):** Các câu trả lời tần suất cao được biên soạn **100% từ thông báo, đề án tuyển sinh, hướng dẫn học vụ công khai thật** trên `dhhp.edu.vn`, `tuyensinh.dhhp.edu.vn`, `sv.dhhp.edu.vn`, `exam.dhhp.edu.vn` và văn bản pháp quy Bộ GD&ĐT (có `source_url`, `verified_date`, `review_deadline` và `confidence_tier` A/B/C). Câu chưa có nguồn chính thức được giữ trạng thái `chua_co_du_lieu` kèm `needed_document` trong Hàng chờ biên soạn, tuyệt đối không bịa dữ liệu.

---

## Hướng dẫn khởi chạy nhanh (`02_Ma_nguon`)

Yêu cầu: **Python ≥ 3.12** (đã kiểm định trên Python 3.14.8; gói giao diện React 19 đã được biên dịch tĩnh kèm theo tại `02_Ma_nguon/artifacts/hocvu/dist/public` nên có thể khởi chạy máy chủ ngay mà không cần cài Node.js).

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

### Tùy chọn bật LLM mở cục bộ qua Ollama
```powershell
$env:HV_LLM = "ollama"
$env:OLLAMA_MODEL = "qwen2.5:3b"
python manage.py serve --host 127.0.0.1 --port 8000
```

---

## Tái lập toàn bộ số liệu Chương 4 & Kiểm thử tự động

```powershell
cd 02_Ma_nguon
$env:HV_SEMANTIC = "0"

# 0. Tái tạo Hai thư viện + Cầu nối & Đo độ phủ Trước/Sau trên 314 câu dhhp_real (832 bài hỏi thật ĐHHP)
python scripts/build_knowledge_libraries.py
python scripts/evaluate_demand_library.py --out-json data/results/demand_library_eval.json --out-md docs/demand_coverage_report.md

# 1. Kiểm thử hồi quy 4 nhóm A–D, khảo sát độ nhạy ngưỡng và độ trễ ask() 5 vòng (n = 340)
python run_exp.py --rounds 5 --out data/results/exp_result.json

# 2. Đánh giá theo nhãn vàng cấp Điều (29/29) & cấp Khoản (27/29 — 93,1%) trên 217 câu (500 bài) sinhvien.dhhp
python scripts/evaluate_fanpage_probe.py --out data/results/fanpage_probe_result.json

# 3. Phân tầng hậu kiểm 01/07/2026, nạp trực tuyến PDF tổng hợp & chạy hàm TS normalizeSpeechTranscript() (Node.js ≥ 20)
python scripts/evaluate_blind_and_voice.py --out data/results/blind_and_voice_eval.json

# 4. Đo đối chứng CPU không lưu đệm vs. lưu đệm ChunkFeatures (giảm ~95% CPU, đồng nhất 80/80 câu)
python scripts/benchmark_searcher.py --compare-uncached

# 5. Chạy 577 bài kiểm thử Python unittest (55 mô-đun test_*.py)
python -m unittest discover -s tests -p "test_*.py"

# 6. Kiểm tra kiểu tĩnh TypeScript, chạy 87 bài kiểm thử Vitest và biên dịch lại giao diện (Node.js ≥ 20)
npx.cmd --prefix artifacts/hocvu tsc --noEmit
npx.cmd --prefix artifacts/hocvu vitest run
npm.cmd --prefix artifacts/hocvu run build
```
