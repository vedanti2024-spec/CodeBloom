import { db } from '../db.ts';

export interface CourseUnlockStatus {
  courseId: string;
  slug: string;
  title: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  totalLessons: number;
  completedLessons: number;
  progressPct: number;
  isUnlocked: boolean;
  lockReason: string | null;
  finalAssessment: {
    id: string;
    title: string;
    passPercentage: number;
    xpReward: number;
    timeLimitSeconds: number | null;
    questionCount: number;
    isReady: boolean;
    passed: boolean;
  } | null;
}

export function getUserCourseUnlockStates(userId: string, role: 'student' | 'admin' = 'student'): CourseUnlockStatus[] {
  const courses = db
    .prepare('SELECT id, slug, title, level, order_index FROM courses WHERE is_published = 1 ORDER BY order_index ASC')
    .all() as Array<{
    id: string;
    slug: string;
    title: string;
    level: 'beginner' | 'intermediate' | 'advanced';
    order_index: number;
  }>;

  const completedLessonIds = new Set(
    (
      db
        .prepare("SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND status = 'completed'")
        .all(userId) as Array<{ lesson_id: string }>
    ).map((r) => r.lesson_id)
  );

  const passedQuizIds = new Set(
    (
      db.prepare('SELECT DISTINCT quiz_id FROM quiz_attempts WHERE user_id = ? AND passed = 1').all(userId) as Array<{
        quiz_id: string;
      }>
    ).map((r) => r.quiz_id)
  );

  const results: CourseUnlockStatus[] = [];

  for (const course of courses) {
    const lessons = db
      .prepare('SELECT id FROM lessons WHERE course_id = ? AND is_published = 1')
      .all(course.id) as Array<{ id: string }>;
    const completedCount = lessons.filter((l) => completedLessonIds.has(l.id)).length;
    const totalCount = lessons.length;
    const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const finalQuiz = db
      .prepare(
        'SELECT id, title, pass_percentage, xp_reward, time_limit_seconds FROM quizzes WHERE course_id = ? AND lesson_id IS NULL AND library_course_id IS NULL LIMIT 1'
      )
      .get(course.id) as
      | {
          id: string;
          title: string;
          pass_percentage: number;
          xp_reward: number;
          time_limit_seconds: number | null;
        }
      | undefined;

    const questionCount = finalQuiz
      ? (db.prepare('SELECT COUNT(*) as c FROM quiz_questions WHERE quiz_id = ?').get(finalQuiz.id) as { c: number }).c
      : 0;

    const assessmentPassed = finalQuiz ? passedQuizIds.has(finalQuiz.id) : completedCount === totalCount;
    const allLessonsDone = totalCount > 0 && completedCount >= totalCount;

    let isUnlocked = true;
    let lockReason: string | null = null;

    if (role !== 'admin') {
      if (course.level === 'intermediate') {
        const beg = results.find((r) => r.level === 'beginner');
        const begDone = beg ? beg.completedLessons >= beg.totalLessons && (beg.finalAssessment?.passed ?? true) : false;
        if (!begDone) {
          isUnlocked = false;
          lockReason = `Complete all ${beg?.totalLessons ?? 20} Beginner lessons and pass the Beginner Final Assessment to unlock Intermediate Python.`;
        }
      } else if (course.level === 'advanced') {
        const inter = results.find((r) => r.level === 'intermediate');
        const interDone =
          inter && inter.isUnlocked
            ? inter.completedLessons >= inter.totalLessons && (inter.finalAssessment?.passed ?? true)
            : false;
        if (!interDone) {
          isUnlocked = false;
          lockReason = `Complete all ${inter?.totalLessons ?? 20} Intermediate lessons and pass the Intermediate Final Assessment to unlock Advanced Python.`;
        }
      }
    }

    results.push({
      courseId: course.id,
      slug: course.slug,
      title: course.title,
      level: course.level,
      totalLessons: totalCount,
      completedLessons: completedCount,
      progressPct,
      isUnlocked,
      lockReason,
      finalAssessment: finalQuiz
        ? {
            id: finalQuiz.id,
            title: finalQuiz.title,
            passPercentage: finalQuiz.pass_percentage,
            xpReward: finalQuiz.xp_reward,
            timeLimitSeconds: finalQuiz.time_limit_seconds,
            questionCount,
            isReady: isUnlocked && (allLessonsDone || role === 'admin'),
            passed: assessmentPassed,
          }
        : null,
    });
  }

  return results;
}

export function getLibraryUnlockState(
  userId: string,
  role: 'student' | 'admin',
  library: {
    required_level?: string;
    prerequisite_lesson_slugs?: string;
  }
): {
  isUnlocked: boolean;
  missingLevel: string | null;
  missingLessons: Array<{ slug: string; title: string }>;
} {
  if (role === 'admin') {
    return { isUnlocked: true, missingLevel: null, missingLessons: [] };
  }

  const courseStates = getUserCourseUnlockStates(userId, role);
  const reqLevel = (library.required_level || 'beginner') as 'beginner' | 'intermediate' | 'advanced';
  const levelState = courseStates.find((c) => c.level === reqLevel);
  const missingLevel = levelState && !levelState.isUnlocked ? reqLevel : null;

  const slugs = JSON.parse(String(library.prerequisite_lesson_slugs || '[]')) as string[];
  const completedSlugs = new Set(
    (
      db
        .prepare(
          `SELECT l.slug FROM lesson_progress lp
           JOIN lessons l ON l.id = lp.lesson_id
           WHERE lp.user_id = ? AND lp.status = 'completed'`
        )
        .all(userId) as Array<{ slug: string }>
    ).map((r) => r.slug)
  );

  const missingLessons: Array<{ slug: string; title: string }> = [];
  for (const s of slugs) {
    if (!completedSlugs.has(s)) {
      const row = db.prepare('SELECT slug, title FROM lessons WHERE slug = ?').get(s) as
        | { slug: string; title: string }
        | undefined;
      if (row) missingLessons.push(row);
    }
  }

  return {
    isUnlocked: !missingLevel && missingLessons.length === 0,
    missingLevel,
    missingLessons,
  };
}
