"""Đánh giá thực nghiệm HocVu AI trên 217 câu hỏi chuẩn (500 bài hỏi thật) từ group sinhvien.dhhp.

Cách chạy:
    python scripts/evaluate_fanpage_probe.py --out fanpage_probe.json
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import statistics
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

OUT_OF_SCOPE_CATEGORIES = {
    "Tuyển sinh & nhập học",
    "Học phí",
    "Giấy tờ, hành chính & tài khoản sinh viên",
    "Ký túc xá & đời sống",
    "Quân sự (GDQP-AN)",
}


def run_probe(*, semantic: bool = False, ref_date: str = "2026-10-20") -> dict:
    data_dir = Path(tempfile.mkdtemp(prefix="hocvu-fanpage-"))
    os.environ.update({
        "HV_DATA_DIR": str(data_dir),
        "HV_STORAGE_BACKEND": "local",
        "HV_LLM": "local",
        "HV_SEMANTIC": "1" if semantic else "0",
    })
    try:
        from core.corpus import build_corpus
        from core.engine import HocVuEngine
        from core.searcher import HybridSearcher
        from core.settings import AppConfig
        from core.splitter import split_regulation

        dataset_path = ROOT / "data" / "fanpage_sinhvien_dhhp.json"
        dataset = json.loads(dataset_path.read_text(encoding="utf-8"))
        items = dataset["items"]

        config = AppConfig(semantic_enabled=semantic)
        corpus = build_corpus(seed=config.seed)
        chunks = [
            chunk
            for reg in corpus
            for chunk in split_regulation(reg, config.max_chunk_chars, config.overlap_sents)
        ]
        searcher = HybridSearcher(config)
        searcher.build(chunks)
        engine = HocVuEngine(config, searcher)

        answered_items = []
        by_category: dict[str, dict] = {}
        latencies_ms: list[float] = []

        for item in items:
            cat = item["category"]
            freq = int(item["frequency"])
            bucket = by_category.setdefault(cat, {
                "category": cat,
                "in_academic_scope_domain": cat not in OUT_OF_SCOPE_CATEGORIES,
                "questions_total": 0,
                "posts_total": 0,
                "questions_answered": 0,
                "posts_answered": 0,
                "questions_refused": 0,
                "posts_refused": 0,
            })
            bucket["questions_total"] += 1
            bucket["posts_total"] += freq

            t0 = time.perf_counter()
            resp = engine.ask(
                item["canonical_question"],
                session_id=f"fp-{item['id']}",
                ref_date=ref_date,
                use_context=False,
                record_session=False,
            )
            elapsed_ms = (time.perf_counter() - t0) * 1000
            latencies_ms.append(elapsed_ms)

            if not resp.refused and resp.references:
                bucket["questions_answered"] += 1
                bucket["posts_answered"] += freq
                answered_items.append({
                    "id": item["id"],
                    "category": cat,
                    "in_academic_scope_domain": cat not in OUT_OF_SCOPE_CATEGORIES,
                    "frequency": freq,
                    "question": item["canonical_question"],
                    "confidence": round(float(resp.confidence), 4),
                    "citations": [
                        {"rid": r.rid, "aid": r.aid, "heading": r.art_heading, "clauses": list(r.clause_ids)}
                        for r in resp.references
                    ],
                    "answer": resp.answer,
                })
            else:
                bucket["questions_refused"] += 1
                bucket["posts_refused"] += freq

        total_q = sum(b["questions_total"] for b in by_category.values())
        total_p = sum(b["posts_total"] for b in by_category.values())
        ans_q = sum(b["questions_answered"] for b in by_category.values())
        ans_p = sum(b["posts_answered"] for b in by_category.values())

        acad_buckets = [b for b in by_category.values() if b["in_academic_scope_domain"]]
        oos_buckets = [b for b in by_category.values() if not b["in_academic_scope_domain"]]

        acad_q_total = sum(b["questions_total"] for b in acad_buckets)
        acad_p_total = sum(b["posts_total"] for b in acad_buckets)
        acad_q_ans = sum(b["questions_answered"] for b in acad_buckets)
        acad_p_ans = sum(b["posts_answered"] for b in acad_buckets)

        oos_q_total = sum(b["questions_total"] for b in oos_buckets)
        oos_p_total = sum(b["posts_total"] for b in oos_buckets)
        oos_q_ans = sum(b["questions_answered"] for b in oos_buckets)
        oos_p_ans = sum(b["posts_answered"] for b in oos_buckets)

        ordered_cats = sorted(by_category.values(), key=lambda x: x["posts_total"], reverse=True)
        return {
            "source": dataset["source"],
            "period": dataset["period"],
            "ref_date": ref_date,
            "provider": searcher.provider,
            "corpus_documents": len(corpus),
            "corpus_chunks": len(chunks),
            "overall": {
                "questions_total": total_q,
                "posts_total": total_p,
                "questions_answered": ans_q,
                "posts_answered": ans_p,
                "question_coverage_rate": round(ans_q / max(1, total_q), 4),
                "post_coverage_rate": round(ans_p / max(1, total_p), 4),
                "avg_latency_ms": round(statistics.fmean(latencies_ms), 3),
                "median_latency_ms": round(statistics.median(latencies_ms), 3),
            },
            "enrolled_academic_domain": {
                "questions_total": acad_q_total,
                "posts_total": acad_p_total,
                "questions_answered": acad_q_ans,
                "posts_answered": acad_p_ans,
                "question_coverage_rate": round(acad_q_ans / max(1, acad_q_total), 4),
                "post_coverage_rate": round(acad_p_ans / max(1, acad_p_total), 4),
            },
            "out_of_scope_domain": {
                "questions_total": oos_q_total,
                "posts_total": oos_p_total,
                "questions_answered_false_positives": oos_q_ans,
                "posts_answered_false_positives": oos_p_ans,
                "safe_refusal_question_rate": round((oos_q_total - oos_q_ans) / max(1, oos_q_total), 4),
                "safe_refusal_post_rate": round((oos_p_total - oos_p_ans) / max(1, oos_p_total), 4),
            },
            "by_category": ordered_cats,
            "answered_items": answered_items,
        }
    finally:
        shutil.rmtree(data_dir, ignore_errors=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--semantic", action="store_true")
    parser.add_argument("--out", type=str, default="")
    args = parser.parse_args()

    result = run_probe(semantic=args.semantic)
    print(
        f"Corpus: {result['corpus_documents']} docs / {result['corpus_chunks']} chunks | "
        f"Overall answered: {result['overall']['questions_answered']}/{result['overall']['questions_total']} questions "
        f"({result['overall']['posts_answered']}/{result['overall']['posts_total']} posts) | "
        f"Enrolled academic domain: {result['enrolled_academic_domain']['questions_answered']}/"
        f"{result['enrolled_academic_domain']['questions_total']} questions "
        f"({result['enrolled_academic_domain']['posts_answered']}/{result['enrolled_academic_domain']['posts_total']} posts) | "
        f"Out-of-scope domain false positives: {result['out_of_scope_domain']['questions_answered_false_positives']}"
    )
    if args.out:
        out_path = Path(args.out)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
