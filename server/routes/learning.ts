import { Router } from 'express';
import { db, uuid } from '../db.ts';
import { requireAuth, type AuthRequest } from '../services/auth.ts';
import {
  addNotification,
  awardXp,
  checkAndIssueCourseCertificate,
  checkAndIssueLibrariesCertificate,
  computeLevel,
  evaluateAndUnlockAchievements,
  getLibrariesCertificateEligibility,
  recordDailyActivity,
  updateTopicAnalytics,
} from '../services/gamification.ts';
import { getLibraryUnlockState, getUserCourseUnlockStates } from '../services/unlockService.ts';

export const learningRouter = Router();

learningRouter.get('/dashboard', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const role = req.user!.role;

  const xpRow = (db.prepare('SELECT * FROM user_xp WHERE user_id = ?').get(userId) as {
    total_xp: number;
    current_level: number;
    level_title: string;
  }) ?? { total_xp: 0, current_level: 1, level_title: 'Seedling Coder' };

  const levelMeta = computeLevel(xpRow.total_xp);

  const streakRow = (db.prepare('SELECT * FROM learning_streaks WHERE user_id = ?').get(userId) as {
    current_streak: number;
    longest_streak: number;
    last_activity_date: string | null;
  }) ?? { current_streak: 0, longest_streak: 0, last_activity_date: null };

  const totalLessons = (db.prepare('SELECT COUNT(*) as c FROM lessons WHERE is_published = 1').get() as { c: number }).c;
  const completedLessons = (
    db.prepare("SELECT COUNT(*) as c FROM lesson_progress WHERE user_id = ? AND status = 'completed'").get(userId) as { c: number }
  ).c;

  const overallProgressPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const earnedBadgesCount = (
    db.prepare('SELECT COUNT(*) as c FROM user_achievements WHERE user_id = ?').get(userId) as { c: number }
  ).c;

  const unlockStates = getUserCourseUnlockStates(userId, role);
  const unlockMap = new Map(unlockStates.map((u) => [u.courseId, u]));

  const courses = db.prepare('SELECT * FROM courses WHERE is_published = 1 ORDER BY order_index ASC').all() as Array<{
    id: string;
    slug: string;
    title: string;
    title_hi: string;
    description: string;
    level: string;
    estimated_hours: number;
  }>;

  const completedSet = new Set(
    (
      db.prepare("SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND status = 'completed'").all(userId) as Array<{
        lesson_id: string;
      }>
    ).map((r) => r.lesson_id)
  );

  // Build Learning Path milestones dynamically from modules across courses (respecting level lock)
  const modules = db
    .prepare(
      `SELECT m.id, m.slug, m.title, c.id as course_id, c.slug as course_slug, c.level, m.order_index as mod_order, c.order_index as course_order
       FROM modules m JOIN courses c ON c.id = m.course_id
       WHERE c.is_published = 1
       ORDER BY c.order_index ASC, m.order_index ASC`
    )
    .all() as Array<{
    id: string;
    slug: string;
    title: string;
    course_id: string;
    course_slug: string;
    level: string;
  }>;

  const learningPath = modules.slice(0, 5).map((m, idx, arr) => {
    const courseUnlocked = unlockMap.get(m.course_id)?.isUnlocked ?? false;
    const modLessons = db
      .prepare('SELECT id, slug, title FROM lessons WHERE module_id = ? AND is_published = 1 ORDER BY order_index ASC')
      .all(m.id) as Array<{ id: string; slug: string; title: string }>;
    const done = modLessons.filter((l) => completedSet.has(l.id)).length;
    const prevDone =
      idx === 0 ||
      (() => {
        const prev = arr[idx - 1];
        const prevLs = db.prepare('SELECT id FROM lessons WHERE module_id = ?').all(prev.id) as Array<{ id: string }>;
        return prevLs.length > 0 && prevLs.every((l) => completedSet.has(l.id));
      })();

    let status: 'completed' | 'in_progress' | 'locked' = 'locked';
    if (!courseUnlocked) {
      status = 'locked';
    } else if (modLessons.length > 0 && done === modLessons.length) {
      status = 'completed';
    } else if (done > 0 || prevDone) {
      status = 'in_progress';
    }

    const nextLesson = modLessons.find((l) => !completedSet.has(l.id)) || modLessons[0];
    return {
      id: m.id,
      slug: m.slug,
      title: m.title,
      courseSlug: m.course_slug,
      totalLessons: modLessons.length,
      completedLessons: done,
      status,
      targetLessonSlug: status !== 'locked' ? nextLesson?.slug || null : null,
    };
  });

  // Determine Continue Learning target (first incomplete lesson inside unlocked courses)
  const orderedLessons = db
    .prepare(
      `SELECT l.id, l.slug, l.title, c.id as course_id, c.slug as course_slug, c.title as course_title
       FROM lessons l JOIN courses c ON c.id = l.course_id
       WHERE l.is_published = 1
       ORDER BY c.order_index ASC, l.order_index ASC`
    )
    .all() as Array<{ id: string; slug: string; title: string; course_id: string; course_slug: string; course_title: string }>;

  const unlockedLessons = orderedLessons.filter((l) => unlockMap.get(l.course_id)?.isUnlocked);
  const continueLesson = unlockedLessons.find((l) => !completedSet.has(l.id)) || unlockedLessons[0] || null;

  let completedCoursesCount = 0;
  const popularCourses = courses.map((c) => {
    const state = unlockMap.get(c.id);
    const total = state?.totalLessons ?? 0;
    const done = state?.completedLessons ?? 0;
    const pct = state?.progressPct ?? 0;
    const passedAssessment = state?.finalAssessment?.passed ?? true;
    if (total > 0 && done === total && passedAssessment) completedCoursesCount++;
    return {
      ...c,
      totalLessons: total,
      completedLessons: done,
      progressPct: pct,
      isUnlocked: state?.isUnlocked ?? false,
      lockReason: state?.lockReason ?? null,
    };
  });

  const dailyChallenge =
    (db.prepare('SELECT id, slug, title, difficulty, estimated_minutes, xp_reward FROM coding_challenges WHERE is_daily = 1 LIMIT 1').get() as
      | Record<string, unknown>
      | undefined) ||
    (db.prepare('SELECT id, slug, title, difficulty, estimated_minutes, xp_reward FROM coding_challenges LIMIT 1').get() as
      | Record<string, unknown>
      | undefined);

  const achievements = db
    .prepare(
      `SELECT a.id, a.slug, a.title, a.description, a.icon, a.color, a.xp_bonus, ua.unlocked_at
       FROM achievements a
       LEFT JOIN user_achievements ua ON ua.achievement_id = a.id AND ua.user_id = ?
       ORDER BY ua.unlocked_at DESC NULLS LAST, a.criteria_value ASC`
    )
    .all(userId);

  const recentActivities = db
    .prepare(
      `SELECT 'lesson' as kind, l.title as title, lp.updated_at as timestamp
       FROM lesson_progress lp JOIN lessons l ON l.id = lp.lesson_id
       WHERE lp.user_id = ?
       UNION ALL
       SELECT 'challenge' as kind, ch.title as title, cs.created_at as timestamp
       FROM challenge_submissions cs JOIN coding_challenges ch ON ch.id = cs.challenge_id
       WHERE cs.user_id = ? AND cs.passed = 1
       UNION ALL
       SELECT 'bug' as kind, b.title as title, bs.created_at as timestamp
       FROM bug_detective_submissions bs JOIN bug_detective_tasks b ON b.id = bs.task_id
       WHERE bs.user_id = ? AND bs.passed = 1
       ORDER BY timestamp DESC LIMIT 6`
    )
    .all(userId, userId, userId);

  const unreadNotificationsCount = (
    db.prepare('SELECT COUNT(*) as c FROM notifications WHERE user_id = ? AND is_read = 0').get(userId) as { c: number }
  ).c;

  const projectsDone = (
    db.prepare("SELECT COUNT(*) as c FROM project_submissions WHERE user_id = ? AND status = 'completed' AND verified = 1").get(userId) as {
      c: number;
    }
  ).c;
  const codingQuestionsSolved =
    (
      db.prepare('SELECT COUNT(DISTINCT challenge_id) as c FROM challenge_submissions WHERE user_id = ? AND passed = 1').get(userId) as {
        c: number;
      }
    ).c +
    (
      db.prepare('SELECT COUNT(DISTINCT quiz_id) as c FROM quiz_attempts WHERE user_id = ? AND passed = 1').get(userId) as {
        c: number;
      }
    ).c;

  const studyRow = db.prepare('SELECT total_study_seconds FROM profiles WHERE id = ?').get(userId) as
    | { total_study_seconds?: number }
    | undefined;
  const learningTimeHours = Number((((studyRow?.total_study_seconds || 0) as number) / 3600).toFixed(1));

  const libCount = (db.prepare('SELECT COUNT(*) as c FROM library_courses').get() as { c: number }).c;
  const libAttempts = (
    db
      .prepare(
        `SELECT COUNT(DISTINCT q.library_course_id) as c FROM quiz_attempts qa
         JOIN quizzes q ON q.id = qa.quiz_id
         WHERE qa.user_id = ? AND qa.passed = 1 AND q.library_course_id IS NOT NULL`
      )
      .get(userId) as { c: number }
  ).c;

  const courseProgress = {
    beginner: popularCourses.find((c) => c.level === 'beginner')?.progressPct ?? 0,
    intermediate: popularCourses.find((c) => c.level === 'intermediate')?.progressPct ?? 0,
    advanced: popularCourses.find((c) => c.level === 'advanced')?.progressPct ?? 0,
    libraries: libCount > 0 ? Math.round((libAttempts / libCount) * 100) : 0,
  };

  const activeAnnouncements = db
    .prepare('SELECT id, title, content, level, created_at FROM announcements WHERE is_active = 1 ORDER BY created_at DESC LIMIT 3')
    .all();

  const beginnerProjectsVerified = (
    db
      .prepare(
        `SELECT COUNT(*) as c FROM project_submissions ps
         JOIN projects p ON p.id = ps.project_id
         WHERE ps.user_id = ? AND p.level = 'beginner' AND ps.verified = 1 AND ps.status = 'completed'`
      )
      .get(userId) as { c: number }
  ).c;

  const friendsCount = (
    db
      .prepare("SELECT COUNT(*) as c FROM friend_requests WHERE (sender_id = ? OR receiver_id = ?) AND status = 'accepted'")
      .get(userId, userId) as { c: number }
  ).c;
  const pendingFriendRequests = (
    db.prepare("SELECT COUNT(*) as c FROM friend_requests WHERE receiver_id = ? AND status = 'pending'").get(userId) as {
      c: number;
    }
  ).c;

  res.json({
    stats: {
      totalXp: xpRow.total_xp,
      currentLevel: levelMeta.level,
      levelTitle: levelMeta.title,
      nextLevelXp: levelMeta.nextLevelXp,
      earnedBadges: earnedBadgesCount,
      overallProgressPct,
      completedLessons,
      totalLessons,
      completedCourses: completedCoursesCount,
      currentStreak: streakRow.current_streak,
      longestStreak: streakRow.longest_streak,
      projectsDone,
      codingQuestionsSolved,
      learningTimeHours,
      beginnerProjectsVerified,
      friendsCount,
      pendingFriendRequests,
    },
    courseProgress,
    activeAnnouncements,
    continueLesson,
    learningPath,
    popularCourses,
    dailyChallenge,
    achievements,
    recentActivities,
    unreadNotificationsCount,
  });
});

learningRouter.get('/courses', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const role = req.user!.role;
  const courses = db.prepare('SELECT * FROM courses WHERE is_published = 1 ORDER BY order_index ASC').all() as Array<
    Record<string, unknown>
  >;
  const unlockStates = getUserCourseUnlockStates(userId, role);
  const unlockMap = new Map(unlockStates.map((u) => [u.courseId, u]));

  const completedIds = new Set(
    (
      db.prepare("SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND status = 'completed'").all(userId) as Array<{
        lesson_id: string;
      }>
    ).map((r) => r.lesson_id)
  );

  const enriched = courses.map((course) => {
    const courseId = String(course.id);
    const state = unlockMap.get(courseId);
    const modules = db.prepare('SELECT * FROM modules WHERE course_id = ? ORDER BY order_index ASC').all(courseId) as Array<
      Record<string, unknown>
    >;
    const lessons = db
      .prepare('SELECT id, module_id, slug, title, topic_category, order_index, duration_minutes, xp_reward FROM lessons WHERE course_id = ? AND is_published = 1 ORDER BY order_index ASC')
      .all(courseId) as Array<Record<string, unknown>>;

    const doneCount = lessons.filter((l) => completedIds.has(String(l.id))).length;
    return {
      ...course,
      totalLessons: lessons.length,
      completedLessons: doneCount,
      progressPct: lessons.length > 0 ? Math.round((doneCount / lessons.length) * 100) : 0,
      isUnlocked: state?.isUnlocked ?? false,
      lockReason: state?.lockReason ?? null,
      finalAssessment: state?.finalAssessment ?? null,
      modules: modules.map((m) => ({
        ...m,
        lessons: lessons
          .filter((l) => l.module_id === m.id)
          .map((l) => ({
            ...l,
            completed: completedIds.has(String(l.id)),
            locked: !(state?.isUnlocked ?? false),
          })),
      })),
    };
  });

  res.json({ courses: enriched });
});

function shuffleQuestions<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

learningRouter.get('/courses/:slug/assessment', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const role = req.user!.role;
  const slugParam = String(req.params.slug);

  if (slugParam === 'python-libraries' || slugParam === 'libraries') {
    const quiz = db
      .prepare("SELECT id, title, description, pass_percentage, xp_reward, time_limit_seconds FROM quizzes WHERE title = 'Python Libraries Final Assessment' AND course_id IS NULL LIMIT 1")
      .get() as Record<string, unknown> | undefined;
    if (!quiz) {
      res.status(404).json({ error: 'Python Libraries final assessment not configured.' });
      return;
    }
    const libElig = getLibrariesCertificateEligibility(userId);
    if (role !== 'admin' && libElig.completedLessons < libElig.totalLessons) {
      res.status(403).json({
        error: `Pass at least ${libElig.totalLessons} Python Library quizzes (${libElig.completedLessons}/${libElig.totalLessons} done) before taking the Python Libraries Final Assessment.`,
        locked: true,
      });
      return;
    }
    const questions = shuffleQuestions(
      (
        db
          .prepare('SELECT id, question_type, prompt, code_snippet, options, order_index FROM quiz_questions WHERE quiz_id = ? ORDER BY order_index ASC')
          .all(String(quiz.id)) as Array<Record<string, unknown>>
      ).map((q) => ({ ...q, options: JSON.parse(String(q.options)) }))
    );
    const passed = Boolean(db.prepare('SELECT id FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? AND passed = 1 LIMIT 1').get(userId, String(quiz.id)));
    res.json({
      course: { id: 'python-libraries', slug: 'python-libraries', title: 'Python Libraries Mastery', level: 'libraries' },
      assessment: { ...quiz, questions },
      passed,
    });
    return;
  }

  const course = db.prepare('SELECT id, slug, title, level FROM courses WHERE slug = ? AND is_published = 1').get(slugParam) as
    | { id: string; slug: string; title: string; level: string }
    | undefined;
  if (!course) {
    res.status(404).json({ error: 'Course not found.' });
    return;
  }

  const unlockState = getUserCourseUnlockStates(userId, role).find((u) => u.courseId === course.id);
  if (!unlockState || !unlockState.isUnlocked) {
    res.status(403).json({
      error: unlockState?.lockReason || 'This course level is currently locked.',
      locked: true,
    });
    return;
  }

  if (!unlockState.finalAssessment) {
    res.status(404).json({ error: 'Final assessment not configured for this course.' });
    return;
  }

  if (!unlockState.finalAssessment.isReady) {
    res.status(403).json({
      error: `Complete all ${unlockState.totalLessons} lessons in ${course.title} (${unlockState.completedLessons}/${unlockState.totalLessons} completed) before taking the final assessment.`,
      locked: true,
    });
    return;
  }

  const quiz = db.prepare('SELECT id, title, description, pass_percentage, xp_reward, time_limit_seconds FROM quizzes WHERE id = ?').get(
    unlockState.finalAssessment.id
  ) as Record<string, unknown>;

  const questions = shuffleQuestions(
    (
      db
        .prepare('SELECT id, question_type, prompt, code_snippet, options, order_index FROM quiz_questions WHERE quiz_id = ? ORDER BY order_index ASC')
        .all(String(quiz.id)) as Array<Record<string, unknown>>
    ).map((q) => ({ ...q, options: JSON.parse(String(q.options)) }))
  );

  res.json({
    course,
    assessment: { ...quiz, questions },
    passed: unlockState.finalAssessment.passed,
  });
});

learningRouter.post('/assessments/:id/tab-event', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const quizId = String(req.params.id);
  const { eventType } = (req.body || {}) as { eventType?: string };
  const safeType = eventType === 'window_blur' ? 'window_blur' : 'visibility_hidden';
  db.prepare('INSERT INTO assessment_tab_events (id, user_id, quiz_id, event_type) VALUES (?, ?, ?, ?)').run(
    uuid(),
    userId,
    quizId,
    safeType
  );
  const count = (
    db.prepare('SELECT COUNT(*) as c FROM assessment_tab_events WHERE user_id = ? AND quiz_id = ?').get(userId, quizId) as {
      c: number;
    }
  ).c;
  res.json({ ok: true, count });
});

learningRouter.get('/lessons/:slug', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const role = req.user!.role;
  const lesson = db.prepare('SELECT * FROM lessons WHERE slug = ? AND is_published = 1').get(String(req.params.slug)) as
    | Record<string, unknown>
    | undefined;
  if (!lesson) {
    res.status(404).json({ error: 'Lesson not found.' });
    return;
  }

  const course = db.prepare('SELECT id, slug, title, level FROM courses WHERE id = ?').get(String(lesson.course_id)) as {
    id: string;
    slug: string;
    title: string;
    level: string;
  };

  // Backend sequential level unlock enforcement
  const unlockState = getUserCourseUnlockStates(userId, role).find((u) => u.courseId === course.id);
  if (!unlockState || !unlockState.isUnlocked) {
    res.status(403).json({
      error: unlockState?.lockReason || `Complete the prerequisite level before accessing ${course.title}.`,
      locked: true,
      requiredLevel: course.level === 'advanced' ? 'intermediate' : 'beginner',
      courseTitle: course.title,
    });
    return;
  }

  const progress = db
    .prepare('SELECT status, practice_code, completed_at FROM lesson_progress WHERE user_id = ? AND lesson_id = ?')
    .get(userId, String(lesson.id)) as { status: string; practice_code: string; completed_at: string | null } | undefined;

  const quiz = db.prepare('SELECT id, title, description, pass_percentage, xp_reward FROM quizzes WHERE lesson_id = ?').get(String(lesson.id)) as
    | Record<string, unknown>
    | undefined;
  const questions = quiz
    ? (
        db
          .prepare('SELECT id, question_type, prompt, code_snippet, options, order_index FROM quiz_questions WHERE quiz_id = ? ORDER BY order_index ASC')
          .all(String(quiz.id)) as Array<Record<string, unknown>>
      ).map((q) => ({ ...q, options: JSON.parse(String(q.options)) }))
    : [];

  const siblings = db
    .prepare('SELECT slug, title FROM lessons WHERE course_id = ? AND is_published = 1 ORDER BY order_index ASC')
    .all(String(lesson.course_id)) as Array<{ slug: string; title: string }>;
  const idx = siblings.findIndex((s) => s.slug === lesson.slug);
  const bookmarked = Boolean(
    db.prepare('SELECT id FROM lesson_bookmarks WHERE user_id = ? AND lesson_id = ?').get(userId, String(lesson.id))
  );

  let richContent: Record<string, unknown> = {};
  try {
    richContent = JSON.parse(String(lesson.rich_content || '{}'));
  } catch {
    richContent = {};
  }

  res.json({
    lesson: {
      ...lesson,
      step_by_step: JSON.parse(String(lesson.step_by_step || '[]')),
      rich_content: richContent,
    },
    course,
    progress: progress ?? { status: 'not_started', practice_code: lesson.practice_starter_code, completed_at: null },
    bookmarked,
    quiz: quiz ? { ...quiz, questions } : null,
    prevLesson: idx > 0 ? siblings[idx - 1] : null,
    nextLesson: idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null,
  });
});

learningRouter.post('/lessons/:id/bookmark', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const lessonId = String(req.params.id);
  const existing = db
    .prepare('SELECT id FROM lesson_bookmarks WHERE user_id = ? AND lesson_id = ?')
    .get(userId, lessonId) as { id: string } | undefined;
  if (existing) {
    db.prepare('DELETE FROM lesson_bookmarks WHERE id = ?').run(existing.id);
    res.json({ bookmarked: false });
    return;
  }
  db.prepare('INSERT INTO lesson_bookmarks (id, user_id, lesson_id) VALUES (?, ?, ?)').run(uuid(), userId, lessonId);
  res.json({ bookmarked: true });
});

learningRouter.get('/lessons/bookmarks', requireAuth, (req: AuthRequest, res) => {
  const bookmarks = db
    .prepare(
      `SELECT l.id, l.slug, l.title, l.topic_category, c.level, lb.created_at
       FROM lesson_bookmarks lb
       JOIN lessons l ON l.id = lb.lesson_id
       JOIN courses c ON c.id = l.course_id
       WHERE lb.user_id = ?
       ORDER BY lb.created_at DESC`
    )
    .all(req.user!.id);
  res.json({ bookmarks });
});

learningRouter.post('/lessons/:id/complete', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const role = req.user!.role;
  const lessonId = String(req.params.id);
  const { practiceCode } = (req.body || {}) as { practiceCode?: string };

  const lesson = db.prepare('SELECT id, course_id, topic_category, xp_reward, title FROM lessons WHERE id = ?').get(lessonId) as
    | { id: string; course_id: string; topic_category: string; xp_reward: number; title: string }
    | undefined;
  if (!lesson) {
    res.status(404).json({ error: 'Lesson not found.' });
    return;
  }

  // Enforce sequential level unlock before allowing completion
  const unlockState = getUserCourseUnlockStates(userId, role).find((u) => u.courseId === lesson.course_id);
  if (!unlockState || !unlockState.isUnlocked) {
    res.status(403).json({
      error: unlockState?.lockReason || 'This lesson belongs to a locked course level.',
      locked: true,
    });
    return;
  }

  const existing = db
    .prepare('SELECT id, status FROM lesson_progress WHERE user_id = ? AND lesson_id = ?')
    .get(userId, lessonId) as { id: string; status: string } | undefined;

  const firstCompletion = !existing || existing.status !== 'completed';

  if (!existing) {
    db.prepare(`
      INSERT INTO lesson_progress (id, user_id, lesson_id, course_id, status, practice_code, completed_at)
      VALUES (?, ?, ?, ?, 'completed', ?, datetime('now'))
    `).run(uuid(), userId, lessonId, lesson.course_id, practiceCode || '');
  } else {
    db.prepare(`
      UPDATE lesson_progress
      SET status = 'completed', practice_code = COALESCE(?, practice_code), completed_at = COALESCE(completed_at, datetime('now')), updated_at = datetime('now')
      WHERE id = ?
    `).run(practiceCode ?? null, existing.id);
  }

  let xpAwarded = 0;
  if (firstCompletion) {
    xpAwarded = lesson.xp_reward;
    awardXp(userId, xpAwarded);
    updateTopicAnalytics(userId, lesson.topic_category, { lessonsCompleted: 1 });
  }

  const streak = recordDailyActivity(userId);
  const { unlocked } = evaluateAndUnlockAchievements(userId);
  const cert = checkAndIssueCourseCertificate(userId, lesson.course_id);
  const xpState = db.prepare('SELECT * FROM user_xp WHERE user_id = ?').get(userId);

  res.json({
    completed: true,
    firstCompletion,
    xpAwarded,
    xpState,
    streak,
    newlyUnlockedAchievements: unlocked,
    certificateIssued: cert,
  });
});

learningRouter.post('/quizzes/:id/submit', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const role = req.user!.role;
  const quizId = String(req.params.id);
  const { answers, answersByQuestionId, questionOrder, timeTakenSeconds } = req.body as {
    answers?: number[];
    answersByQuestionId?: Record<string, number>;
    questionOrder?: string[];
    timeTakenSeconds?: number;
  };

  const quiz = db.prepare('SELECT * FROM quizzes WHERE id = ?').get(quizId) as
    | { id: string; title?: string; lesson_id: string | null; course_id: string | null; library_course_id: string | null; pass_percentage: number; xp_reward: number }
    | undefined;
  if (!quiz) {
    res.status(404).json({ error: 'Quiz not found.' });
    return;
  }

  const isLibrariesAssessment =
    !quiz.lesson_id && !quiz.course_id && !quiz.library_course_id && quiz.title === 'Python Libraries Final Assessment';
  if (isLibrariesAssessment && role !== 'admin') {
    const libElig = getLibrariesCertificateEligibility(userId);
    if (libElig.completedLessons < libElig.totalLessons) {
      res.status(403).json({
        error: `Complete at least ${libElig.totalLessons} Python Library quizzes before submitting the Python Libraries Final Assessment.`,
        locked: true,
      });
      return;
    }
  }

  // If this is a course final assessment, enforce course unlock & all lessons completed
  const isFinalAssessment = !quiz.lesson_id && !quiz.library_course_id && Boolean(quiz.course_id);
  if (isFinalAssessment && quiz.course_id) {
    const unlockState = getUserCourseUnlockStates(userId, role).find((u) => u.courseId === quiz.course_id);
    if (!unlockState || !unlockState.isUnlocked || !unlockState.finalAssessment?.isReady) {
      res.status(403).json({
        error: 'Complete all lessons in this course before submitting the final assessment.',
        locked: true,
      });
      return;
    }
  }

  const dbQuestions = db
    .prepare('SELECT id, correct_option_index, explanation FROM quiz_questions WHERE quiz_id = ? ORDER BY order_index ASC')
    .all(quizId) as Array<{ id: string; correct_option_index: number; explanation: string }>;

  let orderedQuestions = dbQuestions;
  let normalizedAnswers: number[] = [];

  if (answersByQuestionId && typeof answersByQuestionId === 'object') {
    if (Array.isArray(questionOrder) && questionOrder.length === dbQuestions.length) {
      const byId = new Map(dbQuestions.map((q) => [q.id, q]));
      orderedQuestions = questionOrder.map((id) => byId.get(id)).filter((q): q is (typeof dbQuestions)[number] => Boolean(q));
    }
    if (orderedQuestions.length !== dbQuestions.length) {
      orderedQuestions = dbQuestions;
    }
    normalizedAnswers = orderedQuestions.map((q) => Number(answersByQuestionId[q.id]));
    if (normalizedAnswers.some((v) => !Number.isFinite(v))) {
      res.status(400).json({ error: `Please answer all ${dbQuestions.length} question(s).` });
      return;
    }
  } else {
    if (!Array.isArray(answers) || answers.length !== dbQuestions.length) {
      res.status(400).json({ error: `Please answer all ${dbQuestions.length} question(s).` });
      return;
    }
    normalizedAnswers = answers.map((a) => Number(a));
  }

  let score = 0;
  const breakdown = orderedQuestions.map((q, idx) => {
    const selected = normalizedAnswers[idx];
    const isCorrect = selected === q.correct_option_index;
    if (isCorrect) score++;
    return {
      questionId: q.id,
      selected,
      correctIndex: q.correct_option_index,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const percentage = orderedQuestions.length > 0 ? Math.round((score / orderedQuestions.length) * 10000) / 100 : 0;
  const passed = percentage >= quiz.pass_percentage;

  const priorPass = db
    .prepare('SELECT id FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? AND passed = 1')
    .get(userId, quizId);

  db.prepare(`
    INSERT INTO quiz_attempts (id, user_id, quiz_id, answers, score, total_questions, percentage, passed, time_taken_seconds)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(uuid(), userId, quizId, JSON.stringify(normalizedAnswers), score, orderedQuestions.length, percentage, passed ? 1 : 0, timeTakenSeconds || 0);

  let xpAwarded = 0;
  if (passed && !priorPass) {
    xpAwarded = quiz.xp_reward;
    awardXp(userId, xpAwarded);
  }

  if (quiz.lesson_id) {
    const lesson = db.prepare('SELECT topic_category FROM lessons WHERE id = ?').get(quiz.lesson_id) as { topic_category: string } | undefined;
    if (lesson) {
      updateTopicAnalytics(userId, lesson.topic_category, { quizAccuracy: percentage });
    }
  } else if (quiz.library_course_id) {
    updateTopicAnalytics(userId, 'libraries', { quizAccuracy: percentage });
  } else if (quiz.course_id) {
    updateTopicAnalytics(userId, 'assessments', { quizAccuracy: percentage });
  }

  let unlockedNextLevel: string | null = null;
  let certificateIssued: { issued: boolean; certificateCode?: string } = { issued: false };

  if (passed && isFinalAssessment && quiz.course_id) {
    certificateIssued = checkAndIssueCourseCertificate(userId, quiz.course_id);
    const courseRow = db.prepare('SELECT level FROM courses WHERE id = ?').get(quiz.course_id) as { level: string } | undefined;
    if (!priorPass && courseRow?.level === 'beginner') {
      unlockedNextLevel = 'Intermediate Python';
      addNotification(userId, 'Intermediate Python Unlocked!', 'You completed Beginner Python and passed the final assessment!', 'achievement', '/courses');
    } else if (!priorPass && courseRow?.level === 'intermediate') {
      unlockedNextLevel = 'Advanced Python';
      addNotification(userId, 'Advanced Python Unlocked!', 'You completed Intermediate Python and passed the final assessment!', 'achievement', '/courses');
    }
  } else if (passed && isLibrariesAssessment) {
    certificateIssued = checkAndIssueLibrariesCertificate(userId);
  }

  recordDailyActivity(userId);
  const { unlocked } = evaluateAndUnlockAchievements(userId);

  res.json({
    score,
    totalQuestions: orderedQuestions.length,
    percentage,
    passed,
    xpAwarded,
    breakdown,
    newlyUnlockedAchievements: unlocked,
    unlockedNextLevel,
    certificateIssued,
  });
});

learningRouter.get('/libraries', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const role = req.user!.role;
  const libs = db.prepare('SELECT * FROM library_courses ORDER BY order_index ASC').all() as Array<Record<string, unknown>>;
  const enriched = libs.map((lib) => {
    const unlockState = getLibraryUnlockState(userId, role, {
      required_level: String(lib.required_level || 'beginner'),
      prerequisite_lesson_slugs: String(lib.prerequisite_lesson_slugs || '[]'),
    });
    return {
      ...lib,
      prerequisites: JSON.parse(String(lib.prerequisites || '[]')),
      important_functions: JSON.parse(String(lib.important_functions || '[]')),
      lessonsCount: (db.prepare('SELECT COUNT(*) as c FROM library_lessons WHERE library_course_id = ?').get(String(lib.id)) as { c: number }).c,
      isUnlocked: unlockState.isUnlocked,
      missingLevel: unlockState.missingLevel,
      missingLessons: unlockState.missingLessons,
    };
  });
  res.json({ libraries: enriched });
});

learningRouter.get('/libraries/:slug', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const role = req.user!.role;
  const lib = db.prepare('SELECT * FROM library_courses WHERE slug = ?').get(String(req.params.slug)) as Record<string, unknown> | undefined;
  if (!lib) {
    res.status(404).json({ error: 'Library course not found.' });
    return;
  }

  const unlockState = getLibraryUnlockState(userId, role, {
    required_level: String(lib.required_level || 'beginner'),
    prerequisite_lesson_slugs: String(lib.prerequisite_lesson_slugs || '[]'),
  });
  if (!unlockState.isUnlocked) {
    res.status(403).json({
      error: `Complete the prerequisites before unlocking ${lib.name}.`,
      locked: true,
      missingLevel: unlockState.missingLevel,
      missingLessons: unlockState.missingLessons,
    });
    return;
  }

  const lessons = db
    .prepare('SELECT * FROM library_lessons WHERE library_course_id = ? ORDER BY order_index ASC')
    .all(String(lib.id)) as Array<Record<string, unknown>>;

  const quiz = db.prepare('SELECT id, title, description, pass_percentage, xp_reward FROM quizzes WHERE library_course_id = ?').get(String(lib.id)) as
    | Record<string, unknown>
    | undefined;
  const questions = quiz
    ? (
        db
          .prepare('SELECT id, question_type, prompt, code_snippet, options, order_index FROM quiz_questions WHERE quiz_id = ? ORDER BY order_index ASC')
          .all(String(quiz.id)) as Array<Record<string, unknown>>
      ).map((q) => ({ ...q, options: JSON.parse(String(q.options)) }))
    : [];

  let richContent: Record<string, unknown> = {};
  try {
    richContent = JSON.parse(String(lib.rich_content || '{}'));
  } catch {
    richContent = {};
  }

  res.json({
    library: {
      ...lib,
      prerequisites: JSON.parse(String(lib.prerequisites || '[]')),
      important_functions: JSON.parse(String(lib.important_functions || '[]')),
      rich_content: richContent,
    },
    lessons: lessons.map((l) => ({ ...l, is_executable_in_sandbox: Boolean(l.is_executable_in_sandbox) })),
    quiz: quiz ? { ...quiz, questions } : null,
  });
});

learningRouter.get('/search', requireAuth, (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) {
    res.json({ results: [] });
    return;
  }
  const like = `%${q}%`;
  const lessons = db
    .prepare("SELECT 'lesson' as type, slug, title, topic_category as subtitle FROM lessons WHERE is_published = 1 AND (LOWER(title) LIKE ? OR LOWER(explanation) LIKE ?) LIMIT 6")
    .all(like, like);
  const libraries = db
    .prepare("SELECT 'library' as type, slug, name as title, category as subtitle FROM library_courses WHERE LOWER(name) LIKE ? OR LOWER(introduction) LIKE ? LIMIT 4")
    .all(like, like);
  const challenges = db
    .prepare("SELECT 'challenge' as type, slug, title, difficulty as subtitle FROM coding_challenges WHERE LOWER(title) LIKE ? OR LOWER(description) LIKE ? LIMIT 4")
    .all(like, like);
  const projects = db
    .prepare("SELECT 'project' as type, slug, title, level as subtitle FROM projects WHERE LOWER(title) LIKE ? OR LOWER(overview) LIKE ? LIMIT 4")
    .all(like, like);

  res.json({ results: [...lessons, ...libraries, ...challenges, ...projects] });
});
