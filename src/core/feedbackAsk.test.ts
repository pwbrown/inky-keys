import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from './config';
import { DEFAULT_FEEDBACK_ASK, courseEndAsk, isFeedbackAskId, markAsked, menuAsk, notePlayDay, type FeedbackAskState } from './feedbackAsk';

const playedDays = (n: number): FeedbackAskState => ({ ...DEFAULT_FEEDBACK_ASK, days: n, lastDay: '2026-12-11' });
const alone = { tips: true, solo: true };

describe('notePlayDay', () => {
  it('counts each new day once', () => {
    let state = notePlayDay(DEFAULT_FEEDBACK_ASK, '2026-12-11');
    state = notePlayDay(state, '2026-12-11');
    state = notePlayDay(state, '2026-12-12');
    expect(state).toEqual({ days: 2, lastDay: '2026-12-12', asked: [] });
  });
});

describe('courseEndAsk', () => {
  it('asks once, at the end of the course, alone with tips on', () => {
    expect(courseEndAsk({ ...alone, courseEnd: true }, DEFAULT_FEEDBACK_ASK)).toBe(true);
    expect(courseEndAsk({ ...alone, courseEnd: false }, DEFAULT_FEEDBACK_ASK)).toBe(false);
    expect(courseEndAsk({ tips: false, solo: true, courseEnd: true }, DEFAULT_FEEDBACK_ASK)).toBe(false);
    expect(courseEndAsk({ tips: true, solo: false, courseEnd: true }, DEFAULT_FEEDBACK_ASK)).toBe(false);
    expect(courseEndAsk({ ...alone, courseEnd: true }, markAsked(DEFAULT_FEEDBACK_ASK, 'courseEnd'))).toBe(false);
  });
});

describe('menuAsk', () => {
  const days = GAME_CONFIG.feedbackAsk.days;

  it('waits for enough different days', () => {
    expect(menuAsk({ ...alone, otherLine: false }, playedDays(days - 1))).toBe(false);
    expect(menuAsk({ ...alone, otherLine: false }, playedDays(days))).toBe(true);
  });

  it('gives way to a "Did you know?" line, tips off, a party, or an earlier answer', () => {
    expect(menuAsk({ ...alone, otherLine: true }, playedDays(days))).toBe(false);
    expect(menuAsk({ tips: false, solo: true, otherLine: false }, playedDays(days))).toBe(false);
    expect(menuAsk({ tips: true, solo: false, otherLine: false }, playedDays(days))).toBe(false);
    expect(menuAsk({ ...alone, otherLine: false }, markAsked(playedDays(days), 'week'))).toBe(false);
  });

  it('is not stopped by the course-end ask', () => {
    expect(menuAsk({ ...alone, otherLine: false }, markAsked(playedDays(days), 'courseEnd'))).toBe(true);
  });
});

describe('isFeedbackAskId', () => {
  it('knows the two asks', () => {
    expect(isFeedbackAskId('week')).toBe(true);
    expect(isFeedbackAskId('month')).toBe(false);
  });
});
