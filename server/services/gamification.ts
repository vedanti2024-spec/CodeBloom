import { db, uuid } from '../db.ts';

const LEVEL_TITLES = [
  { minXp: 0, level: 1, title: 'Seedling Coder' },
  { minXp: 100, level: 2, title: 'Budding Scripter' },
  { minXp: 250, level: 3, title: 'Syntax Explorer' },
  { minXp: 450, level: 4, title: 'Logic Sprout' },
  { minXp: 650, level: 5, title: 'Growing Coder' },
  { minXp: 950, level: 6, title: 'Function Crafter' },
  { minXp: 1300, level: 7, title: 'OOP Builder' },
  { minXp: 1750, level: 8, title: 'Python Architect' },
  { minXp: 2300, level: 9, title: 'Async Navigator' },
  { minXp: 3000, level: 10, title: 'CodeBloom Master' },
];

export function computeLevel(xp: number): { level: number; title: string; nextLevelXp: number } {
  let current = LEVEL_TITLES[0];
  let nextXp = LEVEL_TITLES[1].minXp;
  for (let i = 0; i < LEVEL_TITLES.length; i++) {
    if (xp >= LEVEL_TITLES[i].minXp) {
      current = LEVEL_TITLES[i];
      nextXp = LEVEL_TITLES[i + 1]?.minXp ?? LEVEL_TITLES[i].minXp + 1000;
    }
  }
  return { level: current.level, title: current.title, nextLevelXp: nextXp };
}

export function addNotification(
  userId: string,
  title: string,
  message: string,
  type: 'info' | 'achievement' | 'streak' | 'certificate' | 'system' = 'info',
  link = ''
): void {
  db.prepare(`
    INSERT INTO notifications (id, user_id, title, message, type, link)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(uuid(), userId, title, message, type, link);
}

export function recordDailyActivity(userId: string): { currentStreak: number; longestStreak: number } {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  const row = db.prepare('SELECT * FROM learning_streaks WHERE user_id = ?').get(userId) as
    | { id: string; current_streak: number; longest_streak: number; last_activity_date: string | null }
    | undefined;

  if (!row) {
    db.prepare(
      'INSERT INTO learning_streaks (id, user_id, current_streak, longest_streak, last_activity_date) VALUES (?, ?, 1, 1, ?)'
    ).run(uuid(), userId, today);
    return { currentStreak: 1, longestStreak: 1 };
  }

  if (row.last_activity_date === today) {
    return { currentStreak: row.current_streak, longestStreak: row.longest_streak };
  }

  const nextStreak = row.last_activity_date === yesterday ? row.current_streak + 1 : 1;
  const nextLongest = Math.max(row.longest_streak, nextStreak);
  db.prepare(`
    UPDATE learning_streaks
    SET current_streak = ?, longest_streak = ?, last_activity_date = ?, updated_at = datetime('now')
    WHERE user_id = ?
  `).run(nextStreak, nextLongest, today, userId);

  if (nextStreak > 1 && nextStreak % 3 === 0) {
    addNotification(userId, `${nextStreak}-Day Streak!`, `You've practiced Python ${nextStreak} days in a row!`, 'streak', '/');
  }
  return { currentStreak: nextStreak, longestStreak: nextLongest };
}

export function awardXp(userId: string, deltaXp: number): { totalXp: number; currentLevel: number; levelTitle: string } {
  const existing = db.prepare('SELECT total_xp FROM user_xp WHERE user_id = ?').get(userId) as { total_xp: number } | undefined;
  const newXp = Math.max(0, (existing?.total_xp ?? 0) + deltaXp);
  const lvl = computeLevel(newXp);

  if (!existing) {
    db.prepare('INSERT INTO user_xp (id, user_id, total_xp, current_level, level_title) VALUES (?, ?, ?, ?, ?)').run(
      uuid(),
      userId,
      newXp,
      lvl.level,
      lvl.title
    );
  } else {
    db.prepare(`
      UPDATE user_xp
      SET total_xp = ?, current_level = ?, level_title = ?, updated_at = datetime('now')
      WHERE user_id = ?
    `).run(newXp, lvl.level, lvl.title, userId);
  }

  return { totalXp: newXp, currentLevel: lvl.level, levelTitle: lvl.title };
}

export function updateTopicAnalytics(
  userId: string,
  topicCategory: string,
  deltas: { lessonsCompleted?: number; quizAccuracy?: number; challengesSolved?: number; bugsFixed?: number }
): void {
  const existing = db
    .prepare('SELECT * FROM learning_analytics WHERE user_id = ? AND topic_category = ?')
    .get(userId, topicCategory) as
    | {
        lessons_completed: number;
        quizzes_attempted: number;
        quiz_accuracy: number;
        challenges_solved: number;
        bugs_fixed: number;
      }
    | undefined;

  const lessonsCompleted = (existing?.lessons_completed ?? 0) + (deltas.lessonsCompleted ?? 0);
  const quizzesAttempted = (existing?.quizzes_attempted ?? 0) + (deltas.quizAccuracy !== undefined ? 1 : 0);
  const prevTotalAcc = (existing?.quiz_accuracy ?? 0) * (existing?.quizzes_attempted ?? 0);
  const quizAccuracy =
    deltas.quizAccuracy !== undefined
      ? Math.round(((prevTotalAcc + deltas.quizAccuracy) / quizzesAttempted) * 100) / 100
      : existing?.quiz_accuracy ?? 0;
  const challengesSolved = (existing?.challenges_solved ?? 0) + (deltas.challengesSolved ?? 0);
  const bugsFixed = (existing?.bugs_fixed ?? 0) + (deltas.bugsFixed ?? 0);

  const masteryScore = Math.min(
    100,
    Math.round(
      lessonsCompleted * 15 + (quizzesAttempted > 0 ? quizAccuracy * 0.4 : 0) + challengesSolved * 15 + bugsFixed * 15
    )
  );

  if (!existing) {
    db.prepare(`
      INSERT INTO learning_analytics (id, user_id, topic_category, lessons_completed, quizzes_attempted, quiz_accuracy, challenges_solved, bugs_fixed, mastery_score)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(uuid(), userId, topicCategory, lessonsCompleted, quizzesAttempted, quizAccuracy, challengesSolved, bugsFixed, masteryScore);
  } else {
    db.prepare(`
      UPDATE learning_analytics
      SET lessons_completed = ?, quizzes_attempted = ?, quiz_accuracy = ?, challenges_solved = ?, bugs_fixed = ?, mastery_score = ?, updated_at = datetime('now')
      WHERE user_id = ? AND topic_category = ?
    `).run(lessonsCompleted, quizzesAttempted, quizAccuracy, challengesSolved, bugsFixed, masteryScore, userId, topicCategory);
  }
}

export function evaluateAndUnlockAchievements(userId: string): { unlocked: { slug: string; title: string }[] } {
  const streakRow = db.prepare('SELECT current_streak, longest_streak FROM learning_streaks WHERE user_id = ?').get(userId) as
    | { current_streak: number; longest_streak: number }
    | undefined;
  const stats = {
    lessons_completed: (db.prepare("SELECT COUNT(*) as c FROM lesson_progress WHERE user_id = ? AND status = 'completed'").get(userId) as { c: number }).c,
    bugs_fixed: (db.prepare('SELECT COUNT(DISTINCT task_id) as c FROM bug_detective_submissions WHERE user_id = ? AND passed = 1').get(userId) as { c: number }).c,
    challenges_solved: (db.prepare('SELECT COUNT(DISTINCT challenge_id) as c FROM challenge_submissions WHERE user_id = ? AND passed = 1').get(userId) as { c: number }).c,
    code_runs: (db.prepare('SELECT COUNT(*) as c FROM code_execution_history WHERE user_id = ?').get(userId) as { c: number }).c,
    projects_completed: (db.prepare("SELECT COUNT(*) as c FROM project_submissions WHERE user_id = ? AND status = 'completed' AND verified = 1").get(userId) as { c: number }).c,
    assessments_passed: (
      db
        .prepare(
          `SELECT COUNT(DISTINCT qa.quiz_id) as c FROM quiz_attempts qa
           JOIN quizzes q ON q.id = qa.quiz_id
           WHERE qa.user_id = ? AND qa.passed = 1 AND q.lesson_id IS NULL AND q.library_course_id IS NULL`
        )
        .get(userId) as { c: number }
    ).c,
    libraries_completed: (
      db
        .prepare(
          `SELECT COUNT(DISTINCT qa.quiz_id) as c FROM quiz_attempts qa
           JOIN quizzes q ON q.id = qa.quiz_id
           WHERE qa.user_id = ? AND qa.passed = 1 AND q.library_course_id IS NOT NULL`
        )
        .get(userId) as { c: number }
    ).c,
    friends_count: (
      db
        .prepare("SELECT COUNT(*) as c FROM friend_requests WHERE (sender_id = ? OR receiver_id = ?) AND status = 'accepted'")
        .get(userId, userId) as { c: number }
    ).c,
    total_xp: ((db.prepare('SELECT total_xp FROM user_xp WHERE user_id = ?').get(userId) as { total_xp: number } | undefined)?.total_xp ?? 0),
    current_streak: streakRow?.current_streak ?? 0,
    longest_streak: streakRow?.longest_streak ?? 0,
  };

  const allAchievements = db.prepare('SELECT * FROM achievements').all() as Array<{
    id: string;
    slug: string;
    title: string;
    criteria_type: keyof typeof stats;
    criteria_value: number;
    xp_bonus: number;
    reward_mascot_slug?: string | null;
  }>;

  const already = new Set(
    (db.prepare('SELECT achievement_id FROM user_achievements WHERE user_id = ?').all(userId) as Array<{ achievement_id: string }>).map(
      (r) => r.achievement_id
    )
  );

  const newlyUnlocked: { slug: string; title: string }[] = [];

  for (const ach of allAchievements) {
    if (already.has(ach.id)) continue;
    const val = stats[ach.criteria_type] ?? 0;
    if (val >= ach.criteria_value) {
      db.prepare('INSERT INTO user_achievements (id, user_id, achievement_id) VALUES (?, ?, ?)').run(uuid(), userId, ach.id);
      if (ach.xp_bonus > 0) {
        awardXp(userId, ach.xp_bonus);
      }
      if (ach.reward_mascot_slug) {
        const m = db.prepare('SELECT id, name FROM mascots WHERE slug = ?').get(ach.reward_mascot_slug) as
          | { id: string; name: string }
          | undefined;
        if (m) {
          db.prepare('INSERT OR IGNORE INTO user_mascots (id, user_id, mascot_id) VALUES (?, ?, ?)').run(uuid(), userId, m.id);
        }
      }
      addNotification(
        userId,
        `Badge Unlocked: ${ach.title}`,
        `Congratulations! You earned "${ach.title}" (+${ach.xp_bonus} XP).`,
        'achievement',
        '/achievements'
      );
      newlyUnlocked.push({ slug: ach.slug, title: ach.title });
    }
  }

  // Also check mascot XP / activity unlocks cleanly
  const allMascots = db.prepare('SELECT id, slug, name, xp_required FROM mascots').all() as Array<{
    id: string;
    slug: string;
    name: string;
    xp_required: number;
  }>;
  for (const m of allMascots) {
    const certCount = (db.prepare('SELECT COUNT(*) as c FROM certificates WHERE user_id = ?').get(userId) as { c: number }).c;
    const unlockedByRule =
      m.slug === 'default' ||
      stats.total_xp >= m.xp_required ||
      (m.slug === 'coder' && stats.challenges_solved >= 2) ||
      (m.slug === 'scientist' && stats.lessons_completed >= 8) ||
      (m.slug === 'explorer' && stats.projects_completed >= 2) ||
      (m.slug === 'master' && (certCount >= 1 || stats.total_xp >= 1200));
    if (unlockedByRule) {
      const ins = db.prepare('INSERT OR IGNORE INTO user_mascots (id, user_id, mascot_id) VALUES (?, ?, ?)').run(
        uuid(),
        userId,
        m.id
      );
      if (ins.changes > 0 && m.slug !== 'default') {
        addNotification(
          userId,
          `New Mascot Unlocked: ${m.name}!`,
          `Equip the "${m.name}" companion outfit in Achievements -> Mascot Collection!`,
          'achievement',
          '/achievements'
        );
      }
    }
  }

  return { unlocked: newlyUnlocked };
}

export function getCourseCertificateEligibility(userId: string, courseId: string) {
  const course = db.prepare('SELECT id, title, level FROM courses WHERE id = ?').get(courseId) as
    | { id: string; title: string; level: string }
    | undefined;
  if (!course) return null;

  const totalLessons = (db.prepare('SELECT COUNT(*) as c FROM lessons WHERE course_id = ? AND is_published = 1').get(courseId) as { c: number }).c;
  const completedLessons = (
    db.prepare("SELECT COUNT(*) as c FROM lesson_progress WHERE user_id = ? AND course_id = ? AND status = 'completed'").get(userId, courseId) as {
      c: number;
    }
  ).c;

  const finalQuiz = db
    .prepare('SELECT id FROM quizzes WHERE course_id = ? AND lesson_id IS NULL AND library_course_id IS NULL LIMIT 1')
    .get(courseId) as { id: string } | undefined;
  const assessmentPassed = finalQuiz
    ? Boolean(db.prepare('SELECT id FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? AND passed = 1 LIMIT 1').get(userId, finalQuiz.id))
    : true;

  const verifiedProjects = (
    db
      .prepare(
        `SELECT COUNT(*) as c FROM project_submissions ps
         JOIN projects p ON p.id = ps.project_id
         WHERE ps.user_id = ? AND p.level = ? AND ps.verified = 1 AND ps.status = 'completed'`
      )
      .get(userId, course.level) as { c: number }
  ).c;
  const requiredProjects = 5;

  const eligible =
    totalLessons > 0 &&
    completedLessons >= totalLessons &&
    assessmentPassed &&
    verifiedProjects >= requiredProjects;

  return {
    courseId: course.id,
    courseTitle: course.title,
    level: course.level,
    completedLessons,
    totalLessons,
    assessmentPassed,
    verifiedProjects,
    requiredProjects,
    eligible,
  };
}

export function checkAndIssueCourseCertificate(userId: string, courseId: string): { issued: boolean; certificateCode?: string } {
  const existing = db.prepare('SELECT certificate_code FROM certificates WHERE user_id = ? AND course_id = ?').get(userId, courseId) as
    | { certificate_code: string }
    | undefined;
  if (existing) return { issued: false, certificateCode: existing.certificate_code };

  const elig = getCourseCertificateEligibility(userId, courseId);
  if (!elig || !elig.eligible) return { issued: false };

  const profile = db.prepare('SELECT full_name, username FROM profiles WHERE id = ?').get(userId) as { full_name: string; username: string };
  const recipient = profile.full_name?.trim() || profile.username;
  const code = `CB-${elig.level.slice(0, 3).toUpperCase()}-${uuid().slice(0, 8).toUpperCase()}`;

  db.prepare(`
    INSERT INTO certificates (id, user_id, course_id, certificate_code, recipient_name, course_title, level, completion_percentage)
    VALUES (?, ?, ?, ?, ?, ?, ?, 100)
  `).run(uuid(), userId, courseId, code, recipient, elig.courseTitle, elig.level);

  addNotification(
    userId,
    `Certificate Earned: ${elig.courseTitle}`,
    `You completed 100% of ${elig.courseTitle} and verified ${elig.verifiedProjects}/10 projects! Certificate ID: ${code}`,
    'certificate',
    '/certificates'
  );

  return { issued: true, certificateCode: code };
}

export function getLibrariesCertificateEligibility(userId: string) {
  const totalLibraries = (db.prepare('SELECT COUNT(*) as c FROM library_courses').get() as { c: number }).c;
  const completedLibraries = (
    db
      .prepare(
        `SELECT COUNT(DISTINCT qa.quiz_id) as c FROM quiz_attempts qa
         JOIN quizzes q ON q.id = qa.quiz_id
         WHERE qa.user_id = ? AND qa.passed = 1 AND q.library_course_id IS NOT NULL`
      )
      .get(userId) as { c: number }
  ).c;

  const finalQuiz = db
    .prepare("SELECT id FROM quizzes WHERE title = 'Python Libraries Final Assessment' AND course_id IS NULL LIMIT 1")
    .get() as { id: string } | undefined;
  const assessmentPassed = finalQuiz
    ? Boolean(db.prepare('SELECT id FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? AND passed = 1 LIMIT 1').get(userId, finalQuiz.id))
    : false;

  const verifiedProjects = (
    db
      .prepare(
        `SELECT COUNT(*) as c FROM project_submissions ps
         JOIN projects p ON p.id = ps.project_id
         WHERE ps.user_id = ? AND p.level = 'libraries' AND ps.verified = 1 AND ps.status = 'completed'`
      )
      .get(userId) as { c: number }
  ).c;

  const requiredLibraries = Math.min(5, totalLibraries);
  const requiredProjects = 5;
  const eligible =
    completedLibraries >= requiredLibraries && assessmentPassed && verifiedProjects >= requiredProjects;

  return {
    courseId: 'python-libraries',
    courseTitle: 'Python Libraries Mastery',
    level: 'libraries',
    completedLessons: completedLibraries,
    totalLessons: requiredLibraries,
    assessmentPassed,
    verifiedProjects,
    requiredProjects,
    eligible,
  };
}

export function checkAndIssueLibrariesCertificate(userId: string): { issued: boolean; certificateCode?: string } {
  const existing = db
    .prepare("SELECT certificate_code FROM certificates WHERE user_id = ? AND level = 'libraries' AND course_id IS NULL")
    .get(userId) as { certificate_code: string } | undefined;
  if (existing) return { issued: false, certificateCode: existing.certificate_code };

  const elig = getLibrariesCertificateEligibility(userId);
  if (!elig.eligible) return { issued: false };

  const profile = db.prepare('SELECT full_name, username FROM profiles WHERE id = ?').get(userId) as { full_name: string; username: string };
  const recipient = profile.full_name?.trim() || profile.username;
  const code = `CB-LIB-${uuid().slice(0, 8).toUpperCase()}`;

  db.prepare(`
    INSERT INTO certificates (id, user_id, course_id, certificate_code, recipient_name, course_title, level, completion_percentage)
    VALUES (?, ?, NULL, ?, ?, ?, 'libraries', 100)
  `).run(uuid(), userId, code, recipient, elig.courseTitle);

  addNotification(
    userId,
    `Certificate Earned: ${elig.courseTitle}`,
    `You mastered Python Libraries and verified ${elig.verifiedProjects}/10 library projects! Certificate ID: ${code}`,
    'certificate',
    '/certificates'
  );

  return { issued: true, certificateCode: code };
}
