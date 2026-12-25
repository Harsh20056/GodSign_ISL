import { LETTERS } from '../data/letters.js';

// The certificate needs every letter A-Z passed in Practice,
// and every message video of the learner's department watched in Learning.
const TOTAL_LESSONS = LETTERS.length;

/** Adds items to a list of { kind, itemId } without repeating any. */
export const mergeItems = (items, newItems) => {
  const byKey = new Map([...items, ...newItems].map((item) => [`${item.kind}:${item.itemId}`, item]));
  return [...byKey.values()];
};

/**
 * items: everything the learner has finished.
 * messageIds: the messages this learner's department has to watch.
 */
export const summarizeProgress = (items, messageIds = []) => {
  const getIds = (kind) => items.filter((item) => item.kind === kind).map((item) => item.itemId);
  const completedIds = getIds('letter').map(Number).filter((id) => id >= 1 && id <= TOTAL_LESSONS);
  const watched = getIds('message');
  const watchedIds = messageIds.filter((id) => watched.includes(id));
  const done = completedIds.length + watchedIds.length;
  const total = TOTAL_LESSONS + messageIds.length;

  return {
    completedIds,
    completedCount: completedIds.length,
    totalLessons: TOTAL_LESSONS,
    watchedIds,
    totalMessages: messageIds.length,
    percentage: Math.floor((done / total) * 100),
    isCourseComplete: done === total,
  };
};
