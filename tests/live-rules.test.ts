import { describe, expect, it } from 'vitest';
import {
  analyzeLiveRequest,
  LIVE_TOPICS,
} from '../src/features/request-analysis/liveRules';

describe('analyzeLiveRequest', () => {
  it('returns all 7 topics as missing when input is empty', () => {
    const result = analyzeLiveRequest('');
    expect(result.topics).toHaveLength(7);
    expect(result.aboveWaterCount).toBe(0);
    expect(result.missingCount).toBe(7);
    expect(result.openPointsCount).toBe(7);
    expect(result.segments).toEqual([]);
  });

  it('detects every topic heard condition accurately', () => {
    const text =
      'Customers can order cakes online and use login. Need it by 10 Feb. Pay by UPI. Match our brand guide and colours. Include home page and menu. I will send photos and prices. Done when checkout works.';
    const result = analyzeLiveRequest(text);

    for (const topic of LIVE_TOPICS) {
      const match = result.topics.find((t) => t.id === topic.id);
      expect(match?.status).toBe('heard');
    }
    expect(result.heardCount).toBe(7);
    expect(result.vagueCount).toBe(0);
    expect(result.missingCount).toBe(0);
    expect(result.openPointsCount).toBe(0);
  });

  it('detects vague conditions for deadline and style', () => {
    const result = analyzeLiveRequest(
      'I need a modern and clean website very quickly.',
    );

    const style = result.topics.find((t) => t.id === 'style');
    const deadline = result.topics.find((t) => t.id === 'deadline');
    const payment = result.topics.find((t) => t.id === 'payment');

    expect(style?.status).toBe('vague');
    expect(deadline?.status).toBe('vague');
    expect(payment?.status).toBe('missing');
    expect(result.aboveWaterCount).toBe(2);
    expect(result.openPointsCount).toBe(7);
  });

  it('matches case-insensitively', () => {
    const result = analyzeLiveRequest('PAY BY UPI AND BOOK CLASSES ONLINE.');
    expect(result.topics.find((t) => t.id === 'payment')?.status).toBe('heard');
    expect(result.topics.find((t) => t.id === 'features')?.status).toBe(
      'heard',
    );
  });

  it('applies negation and conditional caution rules to classify as vague instead of heard', () => {
    const result = analyzeLiveRequest(
      "Maybe add UPI payments later. We don't need photos yet. No login.",
    );

    expect(result.topics.find((t) => t.id === 'payment')?.status).toBe('vague');
    expect(result.topics.find((t) => t.id === 'content')?.status).toBe('vague');
    expect(result.topics.find((t) => t.id === 'features')?.status).toBe(
      'vague',
    );
    expect(result.heardCount).toBe(0);
  });

  it('masks emails and phone numbers in live markup segments while preserving text order', () => {
    const original =
      'Book classes online. Email me at kavi@example.com or call 98765 43210.';
    const result = analyzeLiveRequest(original);

    expect(result.detectedContactsCount).toBe(2);
    const contactSegments = result.segments.filter(
      (s) => s.kind === 'contact',
    );
    expect(contactSegments).toHaveLength(2);
    expect(contactSegments[0].text).toBe('[contact hidden]');
    expect(contactSegments[1].text).toBe('[contact hidden]');

    const joined = result.segments.map((s) => s.text).join('');
    expect(joined).not.toContain('kavi@example.com');
    expect(joined).not.toContain('98765 43210');
    expect(joined).toContain('Book classes online.');
  });
});
