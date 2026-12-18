import { useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react';
import { AlertTriangle, ArrowUp, CalendarDays, Cloud, Cpu, Mic, MicOff, Radio, Sparkles, Square, Wand2, X } from 'lucide-react';
import { useDictation } from '@/hooks/use-voice';
import type { LlmMode, LlmModesStatus } from '@/lib/api';
import { normalizeSpeechTranscript } from '@/lib/format';
import { cn } from '@/lib/utils';

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  canSend: boolean;
  blockedReason: string | null;
  refDate: string;
  onRefDate: (v: string) => void;
  useAi: boolean;
  onUseAi: (v: boolean) => void;
  llmMode?: LlmMode;
  onLlmMode?: (m: LlmMode) => void;
  llmModes?: LlmModesStatus | null;
  openAiExplain?: boolean;
  onOpenAiExplain?: (v: boolean) => void;
  onVoiceStart?: () => void;
  /** Increment to request starting dictation (e.g. welcome CTA). */
  voiceRequest?: number;
  sttPostProcess?: boolean;
  liveActive?: boolean;
  onToggleLive?: () => void;
  llmConfigured?: boolean;
}

type MicPhase = 'idle' | 'starting' | 'listening' | 'stopping';
const MAX = 4000;
const PHASE_TEXT: Record<MicPhase, string> = {
  idle: '', starting: 'Đang mở micro…', listening: 'Đang nghe — nói câu hỏi của bạn', stopping: 'Đang chốt bản ghi…',
};

export function Composer({
  value, onChange, onSubmit, canSend, blockedReason, refDate, onRefDate,
  useAi, onUseAi, llmMode, onLlmMode, llmModes, openAiExplain = false, onOpenAiExplain,
  onVoiceStart, voiceRequest = 0, sttPostProcess = false,
  liveActive = false, onToggleLive, llmConfigured,
}: Props) {
  const effectiveMode: LlmMode = llmMode ?? (useAi ? 'api' : 'off');
  const setMode = (next: LlmMode) => {
    if (onLlmMode) onLlmMode(next);
    else onUseAi(next !== 'off');
  };
  const apiInfo = llmModes?.modes?.api;
  const qwenInfo = llmModes?.modes?.local_qwen;
  const area = useRef<HTMLTextAreaElement>(null);
  const base = useRef('');
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const postRef = useRef(sttPostProcess);
  postRef.current = sttPostProcess;
  const dict = useDictation((text, isFinal) => {
    const cleaned = isFinal && postRef.current ? normalizeSpeechTranscript(text) : text;
    const prefix = base.current.trim();
    onChangeRef.current(((prefix ? `${prefix} ` : '') + cleaned).slice(0, MAX));
  });
  const phase: MicPhase = dict.phase;
  const active = phase !== 'idle';

  // Abort dictation when sending gets blocked (restore, delete, in-flight).
  const abortRef = useRef(dict.abort);
  abortRef.current = dict.abort;
  useEffect(() => { if (!canSend) abortRef.current(); }, [canSend]);

  useEffect(() => {
    const el = area.current; if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  useEffect(() => {
    const fn = (e: globalThis.KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !t.matches('input, textarea, select, [contenteditable="true"]')) {
        e.preventDefault(); area.current?.focus();
      }
    };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, []);

  const toggleMic = () => {
    if (!dict.supported) return;
    if (active) { dict.stop(); return; }
    if (!canSend) return;
    base.current = value;
    onVoiceStart?.();
    dict.start();
  };

  const toggleRef = useRef(toggleMic);
  toggleRef.current = toggleMic;
  const seenRequest = useRef(voiceRequest);
  useEffect(() => {
    if (voiceRequest === seenRequest.current) return;
    seenRequest.current = voiceRequest;
    // Do not open a mobile keyboard while the student is trying to speak.
    area.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    if (phase === 'idle') toggleRef.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceRequest]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!canSend || !value.trim()) return;
    if (active) dict.abort();
    onSubmit();
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
  };

  const micLabel = !dict.supported ? 'Trình duyệt chưa hỗ trợ nhập giọng nói'
    : active ? 'Dừng nghe' : 'Bắt đầu nói câu hỏi';

  return (
    <form onSubmit={submit} className={cn('composer paper shadow-md transition-colors', active && 'is-listening')}>
      {openAiExplain && (
        <div
          className="flex items-start gap-2.5 px-3.5 py-2.5 border-b border-ochre/35 bg-ochre/10 text-xs leading-relaxed text-foreground rounded-t-[inherit]"
          role="status"
          data-testid="banner-open-ai-disclaimer"
        >
          <AlertTriangle className="w-4 h-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
          <p className="flex-1">
            <strong className="font-semibold text-ochre">Miễn trừ trách nhiệm (AI diễn giải mở đang bật):</strong>{' '}
            Khi câu hỏi tùy biến nằm ngoài văn bản quy chế đã kiểm chứng, AI sẽ tự diễn giải để tham khảo và{' '}
            <strong>không thay thế quy chế, thông báo chính thức</strong> của Trường Đại học Hải Phòng. Hãy đối chiếu Phòng Đào tạo trước khi quyết định.
          </p>
          {onOpenAiExplain && (
            <button
              type="button"
              onClick={() => onOpenAiExplain(false)}
              className="shrink-0 rounded px-2 py-0.5 text-[.7rem] font-medium border border-ochre/40 text-ochre hover:bg-ochre/15"
              data-testid="button-dismiss-open-ai"
            >
              Tắt
            </button>
          )}
        </div>
      )}
      {active && (
        <div className="flex items-center gap-3 px-4 pt-3" role="status" aria-live="polite" data-testid="status-dictation">
          <span className="wave" aria-hidden="true" data-phase={phase}><i /><i /><i /><i /><i /></span>
          <span className="text-xs font-medium text-seal flex-1">{PHASE_TEXT[phase]}</span>
          <span className="kicker hidden sm:inline">Bản ghi có thể sửa trước khi gửi</span>
        </div>
      )}
      {(dict.error || blockedReason) && (
        <div className="flex items-center gap-2 px-4 pt-2.5 text-xs text-muted-foreground" role="status">
          <span className="w-1.5 h-1.5 rounded-full bg-ochre" aria-hidden="true" />
          <span className="flex-1">{dict.error || blockedReason}</span>
          {dict.error && <button type="button" onClick={dict.clearError} aria-label="Ẩn thông báo" className="p-0.5"><X className="w-3.5 h-3.5" /></button>}
        </div>
      )}
      <label htmlFor="composer" className="sr-only">Câu hỏi về quy chế (gõ hoặc nói)</label>
      <textarea
        id="composer" ref={area} rows={1} value={value} maxLength={MAX}
        onChange={(e) => { dict.abort(); onChange(e.target.value); }} onKeyDown={onKey}
        placeholder={active ? 'Lời bạn nói sẽ hiện ở đây…' : 'Hỏi bằng lời hoặc gõ: Điều kiện xét học bổng khuyến khích học tập?'}
        className="block w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-[.98rem] leading-relaxed outline-none placeholder:text-muted-foreground/70"
        data-testid="input-question"
      />
      <div className="flex flex-wrap items-center gap-1.5 px-2.5 pb-2.5">
        <label className="flex items-center gap-1.5 h-8 px-2 rounded-md hover:bg-foreground/5 text-xs text-muted-foreground cursor-pointer" title="Ngày hiệu lực dùng để chọn phiên bản văn bản">
          <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Hiệu lực ngày</span>
          <input type="date" value={refDate} onChange={(e) => onRefDate(e.target.value)} aria-label="Ngày hiệu lực tra cứu"
            className="bg-transparent text-foreground text-xs outline-none w-[7.4rem]" data-testid="input-ref-date" />
          {refDate && <button type="button" onClick={() => onRefDate('')} aria-label="Xóa ngày hiệu lực" className="p-0.5"><X className="w-3 h-3" /></button>}
        </label>
        <div className="inline-flex items-center rounded-md border border-border/80 bg-muted/40 p-0.5" role="group" aria-label="Chọn chế độ LLM">
          <button
            type="button"
            onClick={() => setMode(effectiveMode === 'off' ? 'api' : 'off')}
            aria-pressed={effectiveMode === 'off'}
            className={cn(
              'flex items-center gap-1 h-7 px-2 rounded text-[.72rem] transition-colors',
              effectiveMode === 'off'
                ? 'bg-paper text-foreground shadow-xs font-medium'
                : 'text-muted-foreground hover:text-foreground',
            )}
            title="Chỉ trích xuất nguyên văn từ nguồn quy chế (tắt LLM)"
            data-testid="button-toggle-ai"
          >
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>Trích xuất</span>
          </button>
          <button
            type="button"
            onClick={() => setMode(effectiveMode === 'api' ? 'off' : 'api')}
            aria-pressed={effectiveMode === 'api'}
            className={cn(
              'flex items-center gap-1 h-7 px-2 rounded text-[.72rem] transition-colors',
              effectiveMode === 'api'
                ? 'bg-seal/12 text-seal font-medium'
                : 'text-muted-foreground hover:text-foreground',
            )}
            title={
              apiInfo?.ready
                ? `Cách 1 · API (${apiInfo.provider}: ${apiInfo.model})`
                : (llmConfigured === false
                  ? 'Cách 1 · API chưa cấu hình khóa (Gemini / OpenAI / OpenAI-compatible) — nếu bật sẽ tự giữ bản trích xuất'
                  : 'Cách 1 · Diễn đạt qua API (Gemini / OpenAI)')
            }
            data-testid="button-llm-mode-api"
          >
            <Cloud className="w-3 h-3" aria-hidden="true" />
            <span>API</span>
          </button>
          <button
            type="button"
            onClick={() => setMode(effectiveMode === 'local_qwen' ? 'off' : 'local_qwen')}
            aria-pressed={effectiveMode === 'local_qwen'}
            className={cn(
              'flex items-center gap-1 h-7 px-2 rounded text-[.72rem] transition-colors',
              effectiveMode === 'local_qwen'
                ? 'bg-jade/15 text-jade font-medium'
                : 'text-muted-foreground hover:text-foreground',
            )}
            title={
              qwenInfo?.ready
                ? `Cách 2 · Local Qwen sẵn sàng (${qwenInfo.engine}: ${qwenInfo.model})`
                : `Cách 2 · Local Qwen (${qwenInfo?.model || 'Qwen/Qwen2.5-1.5B-Instruct'}) — chạy 'python manage.py download-qwen' hoặc bật Ollama`
            }
            data-testid="button-llm-mode-local_qwen"
          >
            <Cpu className="w-3 h-3" aria-hidden="true" />
            <span>Local Qwen</span>
          </button>
        </div>
        {onOpenAiExplain && (
          <button
            type="button"
            role="switch"
            aria-checked={openAiExplain}
            onClick={() => onOpenAiExplain(!openAiExplain)}
            className={cn(
              'inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border text-[.72rem] font-medium transition-colors',
              openAiExplain
                ? 'border-ochre/60 bg-ochre/14 text-ochre shadow-xs'
                : 'border-border/80 bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted/70',
            )}
            title="Cho phép AI tự diễn giải các câu hỏi tùy biến ngoài văn bản quy chế (có thông báo miễn trừ trách nhiệm)"
            data-testid="button-toggle-open-ai"
          >
            <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>AI diễn giải mở{openAiExplain ? ': Bật' : ''}</span>
          </button>
        )}
        <span className="flex-1" />
        <span className={cn('text-[.7rem] text-muted-foreground font-mono mr-1', value.length <= 3500 && 'hidden sm:inline')}
          role={value.length > 3500 ? 'status' : undefined}>{value.length > 3500 ? `${value.length}/${MAX}` : 'Enter gửi · Shift+Enter xuống dòng'}</span>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
        {onToggleLive && (
          <button
            type="button"
            onClick={() => { if (active) dict.abort(); onToggleLive(); }}
            disabled={!dict.supported || (!liveActive && !canSend)}
            aria-pressed={liveActive}
            aria-label={liveActive ? 'Tắt hội thoại giọng nói rảnh tay' : 'Bật hội thoại giọng nói rảnh tay (Live)'}
            title={!dict.supported ? 'Trình duyệt chưa hỗ trợ nhận dạng giọng nói (thử Chrome hoặc Edge)' : 'Hội thoại giọng nói liên tục: Nghe → Tra cứu → Đọc trả lời'}
            className={cn(
              'btn rounded-full gap-1.5 h-10 px-3 text-xs',
              liveActive ? 'btn-seal pulse-ring' : 'btn-outline',
            )}
            data-testid="button-live-voice"
          >
            <Radio className={cn('w-3.5 h-3.5', liveActive && 'animate-pulse')} aria-hidden="true" />
            <span>{liveActive ? 'Live đang bật' : 'Live'}</span>
          </button>
        )}
        <button type="button" onClick={toggleMic} disabled={!dict.supported || liveActive || (!active && !canSend)}
          aria-label={micLabel} aria-pressed={active} title={!dict.supported ? 'Trình duyệt chưa hỗ trợ nhận dạng giọng nói (thử Chrome hoặc Edge)' : micLabel}
          className={cn('btn rounded-full gap-1.5', active ? 'btn-seal pulse-ring px-3' : 'btn-outline btn-icon sm:w-auto sm:px-3')} data-testid="button-mic">
          {!dict.supported ? <MicOff /> : active ? <Square /> : <Mic />}
          <span className={cn('text-xs', !active && 'hidden sm:inline')}>{!dict.supported ? 'Không hỗ trợ' : active ? 'Dừng' : 'Nói'}</span>
        </button>
        <button type="submit" disabled={!canSend || !value.trim()} aria-label="Gửi câu hỏi" className="btn btn-primary btn-icon rounded-full" data-testid="button-send">
          <ArrowUp />
        </button>
        </div>
      </div>
    </form>
  );
}
