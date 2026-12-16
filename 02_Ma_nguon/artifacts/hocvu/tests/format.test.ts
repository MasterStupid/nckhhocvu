import { describe, expect, it } from 'vitest';
import { normalizeSpeechTranscript, refusalLabel, speechText } from '@/lib/format';

describe('Student-facing refusal explanations', () => {
  it.each([
    ['Insufficient grounded context', 'Nguồn hiện có'],
    ['Empty question', 'chưa nhập'],
    ['Unsafe request', 'không phù hợp'],
  ])('translates %s', (code, expected) => {
    expect(refusalLabel(code)).toContain(expected);
    expect(refusalLabel(code)).not.toContain(code);
  });

  it('does not expose unknown internal error details', () => {
    expect(refusalLabel('internal provider diagnostic')).not.toContain('diagnostic');
    expect(refusalLabel('internal provider diagnostic')).toContain('Chưa thể xác minh');
  });

  it('does not invent a reason when none was supplied', () => {
    expect(refusalLabel()).toBe('');
    expect(refusalLabel('')).toBe('');
  });
});

describe('Academic speech transcript normalization', () => {
  it('normalizes Vietnamese ASR homophones for VSTEP, MOS, VNeID, GPA, TOEIC and academic terms', () => {
    expect(normalizeSpeechTranscript('Có chứng chỉ vê ét tép và chứng chỉ mốt không')).toBe(
      'Có chứng chỉ VSTEP và chứng chỉ MOS không',
    );
    expect(normalizeSpeechTranscript('đi thi mở vi en e ai đi khi gi pi ây đạt 2.5')).toBe(
      'đi thi mở VNeID khi GPA đạt 2.5',
    );
    expect(normalizeSpeechTranscript('đăng ký học phàn và điểm rèn luyên với điểm tô ích')).toBe(
      'đăng ký học phần và điểm rèn luyện với điểm TOEIC',
    );
  });

  it('expands acronyms naturally for Vietnamese TTS read-aloud', () => {
    const spoken = speechText('Chuẩn VSTEP, MOS >= 700 và VNeID mức 2.');
    expect(spoken).toContain('vi ét tép');
    expect(spoken).toContain('mốt');
    expect(spoken).toContain('vi en e ai đi');
  });
});
