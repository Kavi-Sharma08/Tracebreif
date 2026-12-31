import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyApprovedProposals,
  buildAnswerProposals,
} from '../src/features/answer-link/lib/applyClientAnswers';
import {
  loadAnswerLinkState,
  saveAnswerLinkState,
} from '../src/features/answer-link/lib/persistence';
import {
  buildShareUrl,
  decodeQuestionSetFromHash,
  encodeQuestionSet,
} from '../src/features/answer-link/lib/questionSetCodec';
import {
  decodeReplyCode,
  encodeReplyCode,
} from '../src/features/answer-link/lib/replyCodeCodec';
import {
  MAX_ENCODED_LINK_PAYLOAD,
  MAX_REPLY_CODE_LENGTH,
  QUESTION_SET_SCHEMA_VERSION,
  REPLY_CODE_SCHEMA_VERSION,
  type QuestionSetPayload,
  type StoredQuestionSetRecord,
} from '../src/features/answer-link/types';
import { buildProjectBrief } from '../src/features/brief/lib/buildProjectBrief';
import { buildEvidenceLedger } from '../src/features/evidence-ledger/lib/buildEvidenceLedger';
import { generateQuestionsWorkspace } from '../src/features/questions/lib/prioritizeQuestions';
import { buildReviewProject } from '../src/features/review/lib/buildReviewPoints';
import { compressData } from '../src/lib/compression';

const BAKERY_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

const SAMPLE_SET: QuestionSetPayload = {
  v: QUESTION_SET_SCHEMA_VERSION,
  setId: 'qset_bakery1',
  projectTitle: 'Bakery Website',
  questions: [
    {
      id: 'q_pages',
      text: 'Which pages should the website include?',
      options: ['Home, About, Products, Contact', 'Home, Products, Contact'],
      category: 'Deliverables',
    },
    {
      id: 'q_pay',
      text: 'How should customers pay for their cake orders?',
      options: ['Online payment', 'Cash on pickup'],
      category: 'Payments',
    },
    {
      id: 'q_deadline',
      text: 'What is the required deadline?',
      options: ['Within 2 weeks', 'Within 1 month'],
      category: 'Timeline',
    },
  ],
};

describe('questionSetCodec', () => {
  it('round-trips a valid question set via URL fragment without private request text', () => {
    const encoded = encodeQuestionSet(SAMPLE_SET);
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    const url = buildShareUrl('https://tracebrief.app', encoded.encoded);
    expect(url).toContain('/answer#q=');
    expect(url).not.toContain('bakery');

    const hash = url.slice(url.indexOf('#'));
    const decoded = decodeQuestionSetFromHash(hash);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.payload).toEqual(SAMPLE_SET);
      expect(decoded.payload.setId).toBe('qset_bakery1');
    }
  });

  it('rejects malformed, unsupported version, missing fields, and oversized payloads', () => {
    expect(decodeQuestionSetFromHash('#q=%%%corrupted%%%').ok).toBe(false);

    const wrongVersion = compressData({ ...SAMPLE_SET, v: 99 });
    expect(decodeQuestionSetFromHash(`#q=${wrongVersion}`).ok).toBe(false);

    const missingFields = compressData({ v: 1, setId: 'qset_1' });
    expect(decodeQuestionSetFromHash(`#q=${missingFields}`).ok).toBe(false);

    const oversized = `#q=${'A'.repeat(MAX_ENCODED_LINK_PAYLOAD + 10)}`;
    expect(decodeQuestionSetFromHash(oversized).ok).toBe(false);
  });
});

describe('replyCodeCodec & deterministic application', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('round-trips single-choice, custom, not_sure, and empty answers', () => {
    const encoded = encodeReplyCode({
      v: REPLY_CODE_SCHEMA_VERSION,
      setId: 'qset_bakery1',
      answers: {
        q_pages: { kind: 'custom', value: 'Home, Products, About, Contact' },
        q_pay: { kind: 'option', value: 'Online payment' },
        q_deadline: { kind: 'not_sure', value: 'Not sure yet' },
      },
    });
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;
    expect(encoded.code.startsWith('TB1:')).toBe(true);

    const decoded = decodeReplyCode(encoded.code, SAMPLE_SET);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.payload.answers.q_pay).toEqual({
        kind: 'option',
        value: 'Online payment',
      });
    }
  });

  it('rejects mismatched setId, unknown question IDs, invalid options, and oversized codes', () => {
    const mismatched = encodeReplyCode({
      v: 1,
      setId: 'qset_other',
      answers: { q_pay: { kind: 'option', value: 'Online payment' } },
    });
    expect(mismatched.ok).toBe(true);
    if (mismatched.ok) {
      expect(decodeReplyCode(mismatched.code, SAMPLE_SET).ok).toBe(false);
    }

    const unknownQ = encodeReplyCode({
      v: 1,
      setId: 'qset_bakery1',
      answers: { q_unknown: { kind: 'custom', value: 'Hello' } },
    });
    if (unknownQ.ok) {
      expect(decodeReplyCode(unknownQ.code, SAMPLE_SET).ok).toBe(false);
    }

    const invalidOption = encodeReplyCode({
      v: 1,
      setId: 'qset_bakery1',
      answers: { q_pay: { kind: 'option', value: 'Crypto only' } },
    });
    if (invalidOption.ok) {
      expect(decodeReplyCode(invalidOption.code, SAMPLE_SET).ok).toBe(false);
    }

    expect(
      decodeReplyCode('TB1:' + 'A'.repeat(MAX_REPLY_CODE_LENGTH + 5), SAMPLE_SET)
        .ok,
    ).toBe(false);
  });

  it('applies approved answers deterministically, preserves original quotes, keeps Not sure unresolved, and updates Brief/Ledger/Questions', () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      {
        type: 'deliverable',
        decision: 'Website for my bakery',
        quote: 'website for my bakery',
      },
      {
        type: 'feature',
        decision: 'Customers can order cakes online',
        quote: 'order cakes online',
      },
      {
        type: 'responsibility',
        decision: 'Client will send photos',
        quote: "I'll send the photos",
      },
      {
        type: 'date',
        decision: 'Quickly',
        quote: 'quickly',
      },
    ]);

    const questionsWs = generateQuestionsWorkspace(project);
    const payQ = questionsWs.questions.find((q) => q.category === 'Payments');
    const pagesQ = questionsWs.questions.find(
      (q) => q.category === 'Deliverables',
    );
    const deadlineQ = questionsWs.questions.find(
      (q) => q.category === 'Timeline',
    );
    expect(payQ && pagesQ && deadlineQ).toBeTruthy();

    const storedSet: StoredQuestionSetRecord = {
      setId: 'qset_bakery_acc',
      projectTitle: 'Bakery Website',
      shareUrl: 'http://localhost:5173/answer#q=test',
      createdAt: new Date().toISOString(),
      questions: [payQ!, pagesQ!, deadlineQ!].map((q) => ({
        id: q.id,
        text: q.text,
        options: q.options,
        category: q.category,
        sourcePointId: q.sourcePointId,
        decision: q.decision,
      })),
    };

    const reply = {
      v: REPLY_CODE_SCHEMA_VERSION,
      setId: storedSet.setId,
      answers: {
        [payQ!.id]: { kind: 'option' as const, value: 'Online payment' },
        [pagesQ!.id]: {
          kind: 'custom' as const,
          value: 'Home, Products, About, Contact',
        },
        [deadlineQ!.id]: { kind: 'not_sure' as const, value: 'Not sure yet' },
      },
    };

    const proposals = buildAnswerProposals(storedSet, reply, project).map((p) => {
      if (p.questionId === payQ!.id) {
        return { ...p, resolution: 'approved' as const };
      }
      if (p.questionId === pagesQ!.id) {
        // Reject pages proposal to verify rejected answers change nothing
        return { ...p, resolution: 'rejected' as const };
      }
      return p;
    });

    const { nextProject, appliedCount } = applyApprovedProposals(
      project,
      proposals,
    );

    expect(appliedCount).toBe(1);
    expect(nextProject.request).toBe(BAKERY_REQUEST);

    const updatedPay = nextProject.points.find(
      (p) => p.id === payQ!.sourcePointId,
    );
    expect(updatedPay?.status).toBe('Confirmed');
    expect(updatedPay?.source).toBe('client');
    expect(updatedPay?.decision).toContain('Online payment');

    const untouchedPages = nextProject.points.find(
      (p) => p.id === pagesQ!.sourcePointId,
    );
    expect(untouchedPages?.status).toBe('Missing');

    const untouchedDeadline = nextProject.points.find(
      (p) => p.id === deadlineQ!.sourcePointId,
    );
    expect(untouchedDeadline?.status).toBe('Unclear');
    expect(untouchedDeadline?.quote).toBe('quickly');

    // Verify Brief, Evidence Ledger, and Five Questions reflect the approved update
    const updatedBrief = buildProjectBrief(nextProject);
    expect(updatedBrief.confirmedItems.map((i) => i.text).join(' ')).toContain(
      'Online payment',
    );

    const updatedLedger = buildEvidenceLedger(nextProject, updatedBrief);
    expect(
      updatedLedger.entries.some((e) => e.statement.includes('Online payment')),
    ).toBe(true);

    const updatedQuestions = generateQuestionsWorkspace(nextProject);
    expect(
      updatedQuestions.questions.some((q) => q.category === 'Payments'),
    ).toBe(false);
  });

  it('handles corrupted answer-link storage safely', () => {
    window.localStorage.setItem('tracebrief.answerLink.v1', '{broken');
    expect(loadAnswerLinkState()).toEqual({
      questionSets: [],
      importedReplies: [],
    });

    expect(
      saveAnswerLinkState({
        questionSets: [],
        importedReplies: [
          {
            code: 'TB1:abc',
            setId: 'qset_1',
            importedAt: new Date().toISOString(),
            appliedCount: 1,
          },
        ],
      }),
    ).toBe(true);
    expect(loadAnswerLinkState().importedReplies).toHaveLength(1);
  });
});
