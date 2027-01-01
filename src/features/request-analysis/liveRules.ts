export type TopicId =
  | 'features'
  | 'deadline'
  | 'payment'
  | 'style'
  | 'pages'
  | 'content'
  | 'done';

export type TopicStatus = 'heard' | 'vague' | 'missing';

export interface LiveTopicDefinition {
  id: TopicId;
  label: string;
  heardPattern: RegExp;
  vaguePattern: RegExp | null;
  suggestedQuestion: string;
}

export interface TopicMatch {
  id: TopicId;
  label: string;
  status: TopicStatus;
  suggestedQuestion: string;
}

export interface LiveMarkupSegment {
  text: string;
  kind: 'text' | 'heard' | 'vague' | 'contact';
  topicId?: TopicId;
}

export interface LiveAnalysisResult {
  topics: TopicMatch[];
  heardCount: number;
  vagueCount: number;
  missingCount: number;
  aboveWaterCount: number;
  openPointsCount: number;
  segments: LiveMarkupSegment[];
  detectedContactsCount: number;
}

export const LIVE_TOPICS: ReadonlyArray<LiveTopicDefinition> = [
  {
    id: 'features',
    label: 'Features',
    heardPattern:
      /(order|book|buy|sign ?up|track)[^.!?\n]*?online|login|booking/i,
    vaguePattern: null,
    suggestedQuestion: 'What must customers be able to do on the site?',
  },
  {
    id: 'deadline',
    label: 'Deadline',
    heardPattern: /\b(by|before) \d{1,2} ?\w+|\bin \d+ (days?|weeks?)/i,
    vaguePattern: /\b(quickly|soon|asap|urgent(ly)?|fast)\b/i,
    suggestedQuestion: 'Which date do you need it live by?',
  },
  {
    id: 'payment',
    label: 'Payment',
    heardPattern: /\b(pay(ment)?s?|upi|cards?|cash|cod)\b/i,
    vaguePattern: null,
    suggestedQuestion: 'Should customers pay online or on pickup?',
  },
  {
    id: 'style',
    label: 'Style',
    heardPattern: /\b(colou?rs?|like this site|brand guide)\b/i,
    vaguePattern: /\b(modern|nice|clean|simple|professional|beautiful)\b/i,
    suggestedQuestion: 'Can you share 2 websites whose look you like?',
  },
  {
    id: 'pages',
    label: 'Pages',
    heardPattern: /\b(\d+ pages|home page|menu|gallery|about page)\b/i,
    vaguePattern: null,
    suggestedQuestion: 'Which pages do you need?',
  },
  {
    id: 'content',
    label: 'Content',
    heardPattern: /\b(photos?|logo|prices?|text)\b/i,
    vaguePattern: null,
    suggestedQuestion: 'Who will provide text, prices and photos, and when?',
  },
  {
    id: 'done',
    label: 'Done',
    heardPattern: /\b(finished when|done when|sign.?off)\b/i,
    vaguePattern: null,
    suggestedQuestion: 'What must work for you to call it finished?',
  },
];

const CAUTION_WORD_REGEX = /\b(not|no|don't|maybe|later)\b/i;

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_REGEX =
  /(?<!\w)(?:(?:\+91[\s.-]?|91[\s.-]?|0)?[6-9]\d{4}[\s.-]?\d{5}|\+\d{1,3}[\s.-]?(?:\(\d{1,4}\)[\s.-]?)?(?:\d[\s.-]?){7,12}\d|(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]\d{4})(?!\w)/g;

interface RawSpan {
  start: number;
  end: number;
  kind: 'heard' | 'vague' | 'contact';
  topicId?: TopicId;
}

function getSentenceSlice(text: string, index: number): string {
  let start = index;
  while (start > 0 && !/[.!?\n]/.test(text[start - 1])) {
    start -= 1;
  }
  let end = index;
  while (end < text.length && !/[.!?\n]/.test(text[end])) {
    end += 1;
  }
  return text.slice(start, end);
}

function findAllMatches(
  text: string,
  pattern: RegExp,
): Array<{ start: number; end: number }> {
  const global = new RegExp(
    pattern.source,
    pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`,
  );
  const results: Array<{ start: number; end: number }> = [];
  let match: RegExpExecArray | null;
  while ((match = global.exec(text)) !== null) {
    if (match[0].length === 0) {
      global.lastIndex += 1;
      continue;
    }
    results.push({
      start: match.index,
      end: match.index + match[0].length,
    });
  }
  return results;
}

function overlaps(a: { start: number; end: number }, b: { start: number; end: number }): boolean {
  return a.start < b.end && b.start < a.end;
}

/**
 * Evaluates local browser-side keyword rules on the raw client request.
 * Never calls external services and never replaces Gemini evidence extraction.
 */
export function analyzeLiveRequest(input: string): LiveAnalysisResult {
  if (!input) {
    return {
      topics: LIVE_TOPICS.map((t) => ({
        id: t.id,
        label: t.label,
        status: 'missing',
        suggestedQuestion: t.suggestedQuestion,
      })),
      heardCount: 0,
      vagueCount: 0,
      missingCount: LIVE_TOPICS.length,
      aboveWaterCount: 0,
      openPointsCount: LIVE_TOPICS.length,
      segments: [],
      detectedContactsCount: 0,
    };
  }

  // 1. Detect contact spans (emails & phones) so they are masked in live markup
  const contactSpans: RawSpan[] = [];
  for (const m of findAllMatches(input, EMAIL_REGEX)) {
    contactSpans.push({ start: m.start, end: m.end, kind: 'contact' });
  }
  for (const m of findAllMatches(input, PHONE_REGEX)) {
    if (!contactSpans.some((c) => overlaps(c, m))) {
      contactSpans.push({ start: m.start, end: m.end, kind: 'contact' });
    }
  }

  // 2. Evaluate all 7 topics and collect highlight spans
  const keywordSpans: RawSpan[] = [];
  const topics: TopicMatch[] = LIVE_TOPICS.map((topic) => {
    const heardMatches = findAllMatches(input, topic.heardPattern).filter(
      (m) => !contactSpans.some((c) => overlaps(c, m)),
    );
    const vagueMatches = topic.vaguePattern
      ? findAllMatches(input, topic.vaguePattern).filter(
          (m) => !contactSpans.some((c) => overlaps(c, m)),
        )
      : [];

    let hasConfirmedHeard = false;
    let hasVague = vagueMatches.length > 0;

    for (const hm of heardMatches) {
      const sentence = getSentenceSlice(input, hm.start);
      const isCautious = CAUTION_WORD_REGEX.test(sentence);
      if (isCautious) {
        hasVague = true;
        keywordSpans.push({
          start: hm.start,
          end: hm.end,
          kind: 'vague',
          topicId: topic.id,
        });
      } else {
        hasConfirmedHeard = true;
        keywordSpans.push({
          start: hm.start,
          end: hm.end,
          kind: 'heard',
          topicId: topic.id,
        });
      }
    }

    for (const vm of vagueMatches) {
      keywordSpans.push({
        start: vm.start,
        end: vm.end,
        kind: 'vague',
        topicId: topic.id,
      });
    }

    const status: TopicStatus = hasConfirmedHeard
      ? 'heard'
      : hasVague
        ? 'vague'
        : 'missing';

    return {
      id: topic.id,
      label: topic.label,
      status,
      suggestedQuestion: topic.suggestedQuestion,
    };
  });

  // 3. Merge non-overlapping spans for safe React element rendering
  const allSpans = [...contactSpans, ...keywordSpans].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    const priority = { contact: 0, heard: 1, vague: 2 };
    return priority[a.kind] - priority[b.kind];
  });

  const accepted: RawSpan[] = [];
  for (const span of allSpans) {
    if (!accepted.some((prev) => overlaps(prev, span))) {
      accepted.push(span);
    }
  }

  const segments: LiveMarkupSegment[] = [];
  let cursor = 0;
  for (const span of accepted) {
    if (span.start > cursor) {
      segments.push({
        text: input.slice(cursor, span.start),
        kind: 'text',
      });
    }
    segments.push({
      text:
        span.kind === 'contact'
          ? '[contact hidden]'
          : input.slice(span.start, span.end),
      kind: span.kind,
      topicId: span.topicId,
    });
    cursor = span.end;
  }
  if (cursor < input.length) {
    segments.push({
      text: input.slice(cursor),
      kind: 'text',
    });
  }

  const heardCount = topics.filter((t) => t.status === 'heard').length;
  const vagueCount = topics.filter((t) => t.status === 'vague').length;
  const missingCount = topics.filter((t) => t.status === 'missing').length;

  return {
    topics,
    heardCount,
    vagueCount,
    missingCount,
    aboveWaterCount: heardCount + vagueCount,
    openPointsCount: vagueCount + missingCount,
    segments,
    detectedContactsCount: contactSpans.length,
  };
}
