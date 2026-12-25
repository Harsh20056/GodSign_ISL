import { LETTERS } from '../data/letters.js';

// The certificate needs every letter A-Z passed in Practice,
// and every message video of the learner's department watched in Learning.
const TOTAL_LESSONS = LETTERS.length;

// Helper to determine the storage key scoped to the specific user account
const getUserKeyAndId = (userIdentifier) => {
  let id = userIdentifier;

  if (!id) {
    try {
      // Attempt to auto-detect active user email/id/department from Supabase auth storage
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('sb-') || key.includes('auth-token'))) {
          const val = localStorage.getItem(key);
          if (val) {
            const parsed = JSON.parse(val);
            if (parsed?.user?.email) {
              id = parsed.user.email;
              break;
            } else if (parsed?.user?.id) {
              id = parsed.user.id;
              break;
            }
          }
        }
      }
    } catch (e) {
      // fallback error handling
    }
  }

  const sanitizedId = (id || 'police@godsign.gov.in').toString().toLowerCase().trim();
  return {
    key: `completedLessons_${sanitizedId}`,
    watchedKey: `watchedMessages_${sanitizedId}`,
    sanitizedId
  };
};

const readCompletedIds = (key) => {
  const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
  return [...new Set(saved)].filter((lessonId) => lessonId >= 1 && lessonId <= TOTAL_LESSONS);
};

export const markLessonComplete = (lessonId, userIdentifier) => {
  const { key } = getUserKeyAndId(userIdentifier);
  localStorage.setItem(key, JSON.stringify([...new Set([...readCompletedIds(key), lessonId])]));
};

const readWatchedIds = (key) => JSON.parse(localStorage.getItem(key) ?? '[]');

export const markMessageWatched = (messageId, userIdentifier) => {
  const { watchedKey } = getUserKeyAndId(userIdentifier);
  localStorage.setItem(watchedKey, JSON.stringify([...new Set([...readWatchedIds(watchedKey), messageId])]));
};

/** messageIds are the messages this learner's department has to watch. */
export const getProgress = (userIdentifier, messageIds = []) => {
  const { key, watchedKey } = getUserKeyAndId(userIdentifier);
  const completedIds = readCompletedIds(key);
  const saved = readWatchedIds(watchedKey);
  const watchedIds = messageIds.filter((id) => saved.includes(id));
  const done = completedIds.length + watchedIds.length;
  const total = TOTAL_LESSONS + messageIds.length;

  return {
    completedIds,
    completedCount: completedIds.length,
    totalLessons: TOTAL_LESSONS,
    watchedIds,
    totalMessages: messageIds.length,
    percentage: Math.floor((done / total) * 100),
    isCourseComplete: done === total
  };
};

export const resetProgress = (userIdentifier) => {
  const { key, watchedKey } = getUserKeyAndId(userIdentifier);
  localStorage.setItem(key, JSON.stringify([]));
  localStorage.setItem(watchedKey, JSON.stringify([]));
};