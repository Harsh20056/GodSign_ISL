const TOTAL_LESSONS = 5; // Adjust total lessons count as needed

export const markLessonComplete = (lessonId) => {
  const completed = JSON.parse(localStorage.getItem('completedLessons') || '[]');
  if (!completed.includes(lessonId)) {
    completed.push(lessonId);
    localStorage.setItem('completedLessons', JSON.stringify(completed));
  }
};

export const getProgress = () => {
  const completed = JSON.parse(localStorage.getItem('completedLessons') || '[]');
  const percentage = Math.round((completed.length / TOTAL_LESSONS) * 100);
  return {
    completedCount: completed.length,
    totalLessons: TOTAL_LESSONS,
    percentage: Math.min(percentage, 100),
    isCourseComplete: completed.length >= TOTAL_LESSONS
  };
};