import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AnswerCard } from '@/components/chat/answer-card';
import type { Answer } from '@/hooks/use-chat';
import { click, json, mockHttp, mountAdmin } from './admin-harness';

const dummySpeaker = {
  activeKey: null,
  phase: 'idle' as const,
  progress: 0,
  speak: vi.fn(),
  stop: vi.fn(),
};

describe('Demand-driven knowledge UI (Confidence Tier, Verified Date, MOCK badge & Authoring Queue)', () => {
  it('displays Tier B official source badge, verified date, review deadline, and official URL link', async () => {
    const user = userEvent.setup();
    const answer: Answer = {
      text: 'Theo Thông báo số 3650/TB-ĐHHP ngày 26/08/2026: nhận hồ sơ từ 27/08/2026 đến 15/09/2026.',
      presentation: 'answer',
      restored: false,
      intent: 'academic_rules',
      refused: false,
      refusalReason: '',
      confidence: 1.0,
      providers: { retrieval: 'tier_b_verified', llm: 'off' },
      metadata: {
        grounding_layer: 'tier_b',
        confidence_tier: 'B',
        verified_date: '2026-12-16',
        review_deadline: '2027-08-31',
        source_url: 'https://dhhp.edu.vn/post/p-75949.html',
        is_mock: false,
      },
      card: {
        verdict_segments: [{ text: 'Theo Thông báo số 3650/TB-ĐHHP ngày 26/08/2026: nhận hồ sơ từ 27/08/2026 đến 15/09/2026.', cites: [1] }],
        grounding: { level: 3, label: 'trung bình', source_count: 1 },
        confidence_tier: 'B',
        verified_date: '2026-12-16',
        review_deadline: '2027-08-31',
        source_url: 'https://dhhp.edu.vn/post/p-75949.html',
        is_mock: false,
      },
      references: [
        {
          rid: 'TB-HPU-004',
          reg_title: 'Thông báo số 3650/TB-ĐHHP ngày 26/08/2026 — Trường Đại học Hải Phòng',
          aid: 'Thông báo chính thức (Mức B)',
          art_heading: 'Mức tin cậy B · Kiểm chứng 16/12/2026 · Hạn rà soát 31/08/2027',
          clause_ids: [],
          excerpt: 'Nhận hồ sơ từ 27/08/2026 đến 15/09/2026 tại Nhà C2.',
          confidence_tier: 'B',
          verified_date: '2026-12-16',
          review_deadline: '2027-08-31',
          source_url: 'https://dhhp.edu.vn/post/p-75949.html',
          is_mock: false,
          grounding_layer: 'tier_b',
        },
      ],
    };

    render(
      <AnswerCard
        answer={answer}
        question="Đợt xét tuyển bổ sung khi nào?"
        index={1}
        turnKey="tb1"
        onFollowUp={vi.fn()}
        followUpDisabled={false}
        speaker={dummySpeaker}
        speechText={answer.text}
        onCopied={vi.fn()}
      />,
    );

    expect(screen.getByTestId('badge-confidence-tier')).toHaveTextContent('Tin cậy B · Thông báo chính thức');
    expect(screen.getByTestId('badge-verified-date')).toHaveTextContent('16/12/2026');
    expect(screen.getByTestId('badge-verified-date')).toHaveTextContent('31/08/2027');

    await user.click(screen.getByTestId('button-sources-tb1'));
    const link = screen.getByTestId('link-source-url-tb1-1');
    expect(link).toHaveAttribute('href', 'https://dhhp.edu.vn/post/p-75949.html');
  });

  it('labels Tier A [MOCK] regulation answers explicitly with [MOCK] badge', () => {
    const answer: Answer = {
      text: 'Thời gian bảo lưu tối đa là 4 học kỳ chính.',
      presentation: 'answer',
      restored: false,
      intent: 'academic_rules',
      refused: false,
      refusalReason: '',
      confidence: 0.9,
      metadata: { grounding_layer: 'tier_a', confidence_tier: 'MOCK', is_mock: true },
      card: {
        verdict_segments: [{ text: 'Thời gian bảo lưu tối đa là 4 học kỳ chính.', cites: [1] }],
        grounding: { level: 3, label: 'trung bình', source_count: 1 },
        confidence_tier: 'MOCK',
        is_mock: true,
      },
      references: [
        {
          rid: 'QD-DTDC-HPU-2026',
          reg_title: 'Quy định Đào tạo Đại cương',
          aid: 'Điều 5',
          art_heading: 'Bảo lưu kết quả học tập',
          clause_ids: ['1'],
          excerpt: 'Thời gian bảo lưu tối đa là 4 học kỳ chính.',
          confidence_tier: 'MOCK',
          is_mock: true,
          grounding_layer: 'tier_a',
        },
      ],
    };

    render(
      <AnswerCard
        answer={answer}
        question="Bảo lưu tối đa mấy học kỳ?"
        index={2}
        turnKey="mock1"
        onFollowUp={vi.fn()}
        followUpDisabled={false}
        speaker={dummySpeaker}
        speechText={answer.text}
        onCopied={vi.fn()}
      />,
    );

    expect(screen.getByTestId('badge-confidence-tier')).toHaveTextContent('[MOCK] Quy chế mô phỏng');
  });

  it('displays expired review deadline status clearly when an entry is downgraded to qua_han_ra_soat', () => {
    const expired: Answer = {
      text: 'Câu trả lời đã biên soạn đã quá hạn rà soát định kỳ.',
      presentation: 'refusal',
      restored: false,
      intent: 'academic_rules',
      refused: true,
      refusalReason: 'Expired review deadline',
      card: {},
      references: [],
    };

    render(
      <AnswerCard
        answer={expired}
        question="Điểm chuẩn Logistics năm trước?"
        index={3}
        turnKey="exp1"
        onFollowUp={vi.fn()}
        followUpDisabled={false}
        speaker={dummySpeaker}
        speechText={expired.text}
        onCopied={vi.fn()}
      />,
    );

    expect(screen.getByText('Thông tin đã quá hạn rà soát định kỳ')).toBeInTheDocument();
    expect(screen.getByText(/quá hạn rà soát định kỳ, cần cập nhật lại nguồn chính thức/)).toBeInTheDocument();
  });

  it('renders the Admin Authoring Queue sorted by frequency descending and separates provenance strictly', async () => {
    mockHttp((path) => {
      if (path.startsWith('/api/admin/authoring-queue')) {
        return json({
          ref_date: '2026-12-16',
          total_queue_items: 3,
          dhhp_real_ungrounded_questions: 2,
          dhhp_real_ungrounded_posts: 66,
          dhhp_real_mock_only_questions: 0,
          dhhp_real_mock_only_posts: 0,
          runtime_live_questions: 0,
          items: [
            {
              question_id: 'Q0290',
              category: 'Học lại, nợ môn & cải thiện điểm',
              question: 'Muốn mở lớp học lại theo nhu cầu cần bao nhiêu người?',
              provenance: 'dhhp_real',
              frequency: 35,
              runtime_hits: 0,
              status: 'chua_co_du_lieu',
              needed_document: 'Văn bản hợp nhất số 5205/VBHN-ĐHHP',
            },
            {
              question_id: 'Q0002',
              category: 'Tuyển sinh & nhập học',
              question: 'Giấy báo trúng tuyển khi nào nhận được?',
              provenance: 'dhhp_real',
              frequency: 31,
              runtime_hits: 0,
              status: 'chua_co_du_lieu',
              needed_document: 'Hướng dẫn nhập học Khóa 27 (bài đăng 75926)',
            },
            {
              question_id: 'Q0102',
              category: 'Tuyển sinh & nhập học',
              question: 'Câu hỏi từ FAQ trường khác không tính tần suất ĐHHP',
              provenance: 'other_university_real',
              frequency: 0,
              runtime_hits: 0,
              status: 'chua_co_du_lieu',
              needed_document: 'Đề án tuyển sinh ĐHHP',
            },
          ],
        });
      }
      return undefined;
    });

    const { user, login } = mountAdmin();
    await login();

    expect(await screen.findByTestId('text-queue-dhhp-ungrounded')).toHaveTextContent('2 câu · 66 bài hỏi');
    const list = screen.getByTestId('list-authoring-queue');
    expect(list).toHaveTextContent('Q0290');
    expect(list).toHaveTextContent('35 bài hỏi ĐHHP');
    expect(list).toHaveTextContent('Q0002');
    expect(list).toHaveTextContent('31 bài hỏi ĐHHP');
    // Non-HPU provenance is strictly filtered out of the default dhhp_real view
    expect(list).not.toHaveTextContent('Q0102');

    await click(user, 'button-queue-filter-other_university_real');
    expect(screen.getByTestId('queue-freq-Q0102')).toHaveTextContent('0 bài ĐHHP (không tính nhu cầu)');
  });
});
