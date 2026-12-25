import { LETTERS } from '../data/letters.js';

// The certificate needs every lesson, one for each letter A-Z.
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

export const getProgress = (userIdentifier) => {
  const { key } = getUserKeyAndId(userIdentifier);
  const completedIds = readCompletedIds(key);

  return {
    completedIds,
    completedCount: completedIds.length,
    totalLessons: TOTAL_LESSONS,
    percentage: Math.floor((completedIds.length / TOTAL_LESSONS) * 100),
    isCourseComplete: completedIds.length === TOTAL_LESSONS
  };
};

export const resetProgress = (userIdentifier) => {
  const { key } = getUserKeyAndId(userIdentifier);
  localStorage.setItem(key, JSON.stringify([]));
};