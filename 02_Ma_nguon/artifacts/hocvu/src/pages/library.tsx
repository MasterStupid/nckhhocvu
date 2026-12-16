import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowUpRight, CalendarDays, Library, Search } from 'lucide-react';
import { PageHeader } from '@/components/app-shell';
import { EmptyPanel, ErrorPanel, SkeletonLines } from '@/components/states';
import { useCatalog, useHealth, useSystemOverview } from '@/hooks/use-public';
import { describeError, type CatalogOverviewDoc } from '@/lib/api';
import { formatDate, retrievalLabel } from '@/lib/format';
import { cn } from '@/lib/utils';

const fold = (s: string) => s.toLocaleLowerCase('vi-VN').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

export default function LibraryPage() {
  const catalog = useCatalog();
  const health = useHealth();
  const overview = useSystemOverview();
  const [q, setQ] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('ALL');

  const metaByRid = useMemo(() => {
    const map = new Map<string, CatalogOverviewDoc>();
    for (const d of overview.data?.corpus.documents || []) map.set(d.rid, d);
    return map;
  }, [overview.data]);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    for (const d of overview.data?.corpus.documents || []) if (d.category) cats.add(d.category);
    return [...cats].sort();
  }, [overview.data]);

  const items = useMemo(() => {
    const all = catalog.data || [];
    const f = fold(q.trim());
    return all.filter((d) => {
      const meta = metaByRid.get(d.rid);
      if (selectedCat !== 'ALL' && meta?.category !== selectedCat) return false;
      if (!f) return true;
      return fold(`${d.title} ${d.rid} ${d.version} ${meta?.category || ''}`).includes(f);
    });
  }, [catalog.data, metaByRid, q, selectedCat]);

  return (
    <div className="px-4 sm:px-8 lg:px-12 py-8 sm:py-12 max-w-5xl">
      <PageHeader kicker="Danh mục công khai" title="Thư viện văn bản">
        Các văn bản đang được lập chỉ mục để HocVu trích dẫn. Trang này chỉ hiển thị thông tin nhận diện và hiệu lực công khai; tệp gốc được bảo vệ trong khu quản trị.
      </PageHeader>

      <div className="grid sm:grid-cols-3 gap-px bg-border border border-border rounded-lg overflow-hidden mt-8">
        {[
          {
            k: 'Văn bản lập chỉ mục',
            v: health.isSuccess ? String(health.data.documents) : health.isError ? 'Không rõ' : '…',
            hint: overview.data ? `${overview.data.corpus.total_articles} điều · ${overview.data.corpus.total_chunks} đoạn` : undefined,
          },
          { k: 'Phương thức truy xuất', v: health.isSuccess ? retrievalLabel(health.data.retrieval) : '…' },
          { k: 'Kết quả đang hiển thị', v: catalog.isSuccess ? String(items.length) : '…' },
        ].map((s) => (
          <div key={s.k} className="bg-paper px-5 py-4">
            <p className="kicker">{s.k}</p>
            <p className="font-serif text-3xl mt-1" data-testid={`text-stat-${fold(s.k).replace(/\s+/g, '-')}`}>{s.v}</p>
            {s.hint && <p className="text-xs text-muted-foreground mt-0.5 font-mono">{s.hint}</p>}
          </div>
        ))}
      </div>

      <div className="mt-8 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
          <input type="search" className="field pl-9" placeholder="Tìm theo tên, mã văn bản, lĩnh vực hoặc phiên bản…" value={q} onChange={(e) => setQ(e.target.value)}
            aria-label="Tìm văn bản" data-testid="input-search-library" />
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo lĩnh vực">
            <button
              type="button"
              onClick={() => setSelectedCat('ALL')}
              className={cn('chip !py-1 !px-3 !text-xs', selectedCat === 'ALL' && '!border-seal !bg-seal/10 !text-seal font-medium')}
            >
              Tất cả ({catalog.data?.length ?? 0})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={cn('chip !py-1 !px-3 !text-xs', selectedCat === cat && '!border-seal !bg-seal/10 !text-seal font-medium')}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        {catalog.isLoading && <SkeletonLines rows={5} />}
        {catalog.isError && <ErrorPanel message={describeError(catalog.error)} onRetry={() => catalog.refetch()} retrying={catalog.isFetching} />}
        {catalog.isSuccess && catalog.data.length === 0 && (
          <EmptyPanel title="Chưa có văn bản nào" icon={<Library className="w-5 h-5" />}>Quản trị viên cần tải lên hoặc lập chỉ mục văn bản trước khi tra cứu.</EmptyPanel>
        )}
        {catalog.isSuccess && catalog.data.length > 0 && items.length === 0 && (
          <EmptyPanel title="Không có văn bản khớp">Thử từ khóa hoặc lĩnh vực khác, ví dụ “học bổng” hoặc “đào tạo”.</EmptyPanel>
        )}
        <ol className="divide-y divide-border border-y border-border">
          {items.map((d, i) => {
            const meta = metaByRid.get(d.rid);
            return (
              <motion.li key={d.rid} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.03 }}
                className="group grid grid-cols-[2.5rem_1fr_auto] gap-3 items-center py-4">
                <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(3, '0')}</span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-serif text-lg leading-snug">{d.title}</p>
                    {(d.is_mock ?? meta?.is_mock ?? (meta ? meta.kind === 'demo' : false)) && (
                      <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[.64rem] font-mono uppercase tracking-wider bg-ochre/15 text-ochre font-semibold">
                        [MOCK] Mô phỏng
                      </span>
                    )}
                    {meta && (
                      <span className={cn(
                        'inline-flex items-center rounded px-1.5 py-0.5 text-[.64rem] font-mono uppercase tracking-wider',
                        meta.active ? 'bg-jade/12 text-jade' : 'bg-ochre/15 text-ochre',
                      )}>
                        {meta.active ? 'Đang hiệu lực' : 'Bản cũ'}
                      </span>
                    )}
                    {meta?.category && (
                      <span className="rounded bg-muted px-1.5 py-0.5 text-[.66rem] text-muted-foreground">{meta.category}</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground font-mono mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>{d.rid}{d.version ? ` · Bản ${d.version}` : ''}</span>
                    {meta && <span>· {meta.article_count} điều · {meta.chunk_count} đoạn</span>}
                    {meta?.valid_from && (
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" aria-hidden="true" />
                        Từ {formatDate(meta.valid_from)}{meta.valid_until ? ` đến ${formatDate(meta.valid_until)}` : ''}
                      </span>
                    )}
                  </p>
                </div>
                <Link href={`/?q=${encodeURIComponent(`Văn bản "${d.title}" (mã ${d.rid}) quy định những gì?`)}`}
                  className="btn btn-ghost btn-sm opacity-75 group-hover:opacity-100" data-testid={`link-ask-${d.rid}`}>
                  <span className="hidden sm:inline">Hỏi về văn bản</span> <ArrowUpRight />
                </Link>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
