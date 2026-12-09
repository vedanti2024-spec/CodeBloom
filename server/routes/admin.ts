import { Router } from 'express';
import { db, uuid } from '../db.ts';
import { requireAdmin, requireAuth, type AuthRequest } from '../services/auth.ts';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

function writeAuditLog(adminId: string | undefined, action: string, targetType: string, targetId: string, details = '') {
  db.prepare(
    'INSERT INTO admin_audit_logs (id, admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(uuid(), adminId || null, action, targetType, targetId, details.slice(0, 400));
}

adminRouter.get('/overview', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const like = `%${q}%`;

  const students = (db.prepare("SELECT COUNT(*) as c FROM profiles WHERE role = 'student'").get() as { c: number }).c;
  const lessons = (db.prepare('SELECT COUNT(*) as c FROM lessons').get() as { c: number }).c;
  const completions = (db.prepare("SELECT COUNT(*) as c FROM lesson_progress WHERE status = 'completed'").get() as { c: number }).c;
  const codeRuns = (db.prepare('SELECT COUNT(*) as c FROM code_execution_history').get() as { c: number }).c;
  const certificates = (db.prepare('SELECT COUNT(*) as c FROM certificates').get() as { c: number }).c;
  const challenges = (db.prepare('SELECT COUNT(*) as c FROM coding_challenges').get() as { c: number }).c;
  const projectsCount = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  const pendingReports = (
    db.prepare("SELECT COUNT(*) as c FROM community_reports WHERE status = 'pending'").get() as { c: number }
  ).c;

  const recentUsers = db
    .prepare(
      `SELECT p.id, p.username, p.full_name, p.email, p.role, p.preferred_language,
              COALESCE(p.is_active, 1) as is_active, COALESCE(p.must_rotate_password, 0) as must_rotate_password,
              p.created_at,
              COALESCE(ux.total_xp, 0) as total_xp,
              (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = p.id AND lp.status = 'completed') as lessons_done,
              (SELECT COUNT(*) FROM project_submissions ps WHERE ps.user_id = p.id AND ps.verified = 1) as projects_verified
       FROM profiles p LEFT JOIN user_xp ux ON ux.user_id = p.id
       WHERE LOWER(p.username) LIKE ? OR LOWER(p.email) LIKE ? OR LOWER(p.full_name) LIKE ?
       ORDER BY p.created_at DESC LIMIT 30`
    )
    .all(like, like, like)
    .map((u: Record<string, unknown>) => ({
      ...u,
      is_active: Boolean(u.is_active),
      must_rotate_password: Boolean(u.must_rotate_password),
    }));

  const assessments = db
    .prepare(
      `SELECT q.id, q.title, q.pass_percentage,
              (SELECT COUNT(*) FROM quiz_questions qq WHERE qq.quiz_id = q.id) as question_count
       FROM quizzes q
       WHERE q.lesson_id IS NULL AND q.library_course_id IS NULL
       ORDER BY q.created_at ASC`
    )
    .all();

  const auditLogs = db
    .prepare(
      `SELECT al.id, al.action, al.target_type, al.target_id, al.details, al.created_at,
              p.username as admin_username
       FROM admin_audit_logs al
       LEFT JOIN profiles p ON p.id = al.admin_id
       ORDER BY al.created_at DESC LIMIT 25`
    )
    .all();

  const recentActivity = db
    .prepare(
      `SELECT p.username, 'Completed Lesson' as action, l.title as target, lp.completed_at as timestamp
       FROM lesson_progress lp
       JOIN profiles p ON p.id = lp.user_id
       JOIN lessons l ON l.id = lp.lesson_id
       WHERE lp.status = 'completed'
       ORDER BY lp.completed_at DESC LIMIT 12`
    )
    .all();

  const reports = db
    .prepare(
      `SELECT cr.*, p.username as reporter_username,
              cp.title as post_title, cp.content as post_content,
              cc.content as comment_content
       FROM community_reports cr
       JOIN profiles p ON p.id = cr.reporter_id
       LEFT JOIN community_posts cp ON cr.target_type = 'post' AND cp.id = cr.target_id
       LEFT JOIN community_comments cc ON cr.target_type = 'comment' AND cc.id = cr.target_id
       ORDER BY CASE WHEN cr.status = 'pending' THEN 0 ELSE 1 END, cr.created_at DESC
       LIMIT 30`
    )
    .all();

  const announcements = db
    .prepare('SELECT * FROM announcements ORDER BY created_at DESC LIMIT 20')
    .all()
    .map((a: Record<string, unknown>) => ({ ...a, is_active: Boolean(a.is_active) }));

  res.json({
    stats: {
      students,
      lessons,
      completions,
      codeRuns,
      certificates,
      challenges,
      projectsCount,
      pendingReports,
    },
    recentUsers,
    recentActivity,
    reports,
    announcements,
    assessments,
    auditLogs,
  });
});

adminRouter.patch('/students/:id/status', (req: AuthRequest, res) => {
  const targetId = String(req.params.id);
  const { isActive } = req.body as { isActive?: boolean };
  if (targetId === req.user!.id) {
    res.status(400).json({ error: 'You cannot deactivate your own admin account.' });
    return;
  }
  const target = db.prepare('SELECT id, username, role FROM profiles WHERE id = ?').get(targetId) as
    | { id: string; username: string; role: string }
    | undefined;
  if (!target) {
    res.status(404).json({ error: 'User account not found.' });
    return;
  }
  const nextVal = isActive ? 1 : 0;
  db.prepare("UPDATE profiles SET is_active = ?, updated_at = datetime('now') WHERE id = ?").run(nextVal, targetId);
  writeAuditLog(req.user!.id, isActive ? 'RESTORE_ACCOUNT' : 'DEACTIVATE_ACCOUNT', 'profile', targetId, `@${target.username}`);
  res.json({ ok: true, isActive: Boolean(nextVal) });
});

adminRouter.get('/students/:id', (req, res) => {
  const userId = String(req.params.id);
  const student = db
    .prepare(
      `SELECT p.id, p.username, p.full_name, p.email, p.role, p.active_mascot, p.total_study_seconds, p.created_at,
              COALESCE(ux.total_xp, 0) as total_xp, COALESCE(ux.current_level, 1) as current_level,
              COALESCE(ls.current_streak, 0) as current_streak
       FROM profiles p
       LEFT JOIN user_xp ux ON ux.user_id = p.id
       LEFT JOIN learning_streaks ls ON ls.user_id = p.id
       WHERE p.id = ?`
    )
    .get(userId);
  if (!student) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }
  const completedLessons = db
    .prepare(
      `SELECT l.title, c.level, lp.completed_at
       FROM lesson_progress lp
       JOIN lessons l ON l.id = lp.lesson_id
       JOIN courses c ON c.id = l.course_id
       WHERE lp.user_id = ? AND lp.status = 'completed'
       ORDER BY lp.completed_at DESC`
    )
    .all(userId);
  const projectSubmissions = db
    .prepare(
      `SELECT p.title, p.level, ps.status, ps.verified, ps.updated_at
       FROM project_submissions ps JOIN projects p ON p.id = ps.project_id
       WHERE ps.user_id = ?`
    )
    .all(userId);
  res.json({ student, completedLessons, projectSubmissions });
});

adminRouter.post('/announcements', (req: AuthRequest, res) => {
  const { title, content, level } = req.body as { title?: string; content?: string; level?: string };
  if (!title || !title.trim() || !content || !content.trim()) {
    res.status(400).json({ error: 'Announcement title and content are required.' });
    return;
  }
  const validLevel = level === 'feature' || level === 'challenge' || level === 'maintenance' ? level : 'info';
  const id = uuid();
  db.prepare(`
    INSERT INTO announcements (id, title, content, level, created_by) VALUES (?, ?, ?, ?, ?)
  `).run(id, title.trim(), content.trim(), validLevel, req.user!.id);
  writeAuditLog(req.user!.id, 'CREATE_ANNOUNCEMENT', 'announcement', id, title.trim());
  res.status(201).json({ announcement: db.prepare('SELECT * FROM announcements WHERE id = ?').get(id) });
});

adminRouter.delete('/announcements/:id', (req: AuthRequest, res) => {
  const id = String(req.params.id);
  db.prepare('DELETE FROM announcements WHERE id = ?').run(id);
  writeAuditLog(req.user!.id, 'DELETE_ANNOUNCEMENT', 'announcement', id);
  res.json({ ok: true });
});

adminRouter.patch('/announcements/:id', (req, res) => {
  const { isActive } = req.body as { isActive?: boolean };
  db.prepare('UPDATE announcements SET is_active = ? WHERE id = ?').run(isActive ? 1 : 0, String(req.params.id));
  res.json({ ok: true });
});

adminRouter.delete('/announcements/:id', (req, res) => {
  db.prepare('DELETE FROM announcements WHERE id = ?').run(String(req.params.id));
  res.json({ ok: true });
});

adminRouter.patch('/reports/:id', (req: AuthRequest, res) => {
  const reportId = String(req.params.id);
  const { status, reviewNote, deleteTarget } = req.body as {
    status?: 'resolved' | 'dismissed';
    reviewNote?: string;
    deleteTarget?: boolean;
  };
  const report = db.prepare('SELECT * FROM community_reports WHERE id = ?').get(reportId) as
    | { id: string; target_type: string; target_id: string }
    | undefined;
  if (!report) {
    res.status(404).json({ error: 'Report not found.' });
    return;
  }

  if (deleteTarget) {
    if (report.target_type === 'post') {
      db.prepare('DELETE FROM community_posts WHERE id = ?').run(report.target_id);
    } else if (report.target_type === 'comment') {
      db.prepare('DELETE FROM community_comments WHERE id = ?').run(report.target_id);
    }
  }

  const nextStatus = status === 'dismissed' ? 'dismissed' : 'resolved';
  db.prepare('UPDATE community_reports SET status = ?, reviewed_by = ?, review_note = ? WHERE id = ?').run(
    nextStatus,
    req.user!.id,
    reviewNote || (deleteTarget ? 'Content removed by moderator.' : 'Reviewed by moderator.'),
    reportId
  );
  res.json({ ok: true });
});

adminRouter.post('/courses', (req, res) => {
  const { title, slug, description, level, estimatedHours } = req.body as {
    title?: string;
    slug?: string;
    description?: string;
    level?: 'beginner' | 'intermediate' | 'advanced';
    estimatedHours?: number;
  };
  if (!title || !slug || !description || !level) {
    res.status(400).json({ error: 'title, slug, description, and level are required.' });
    return;
  }
  const id = uuid();
  db.prepare(`
    INSERT INTO courses (id, slug, title, description, level, estimated_hours, order_index)
    VALUES (?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM courses))
  `).run(id, slug.trim(), title.trim(), description.trim(), level, estimatedHours || 10);
  res.status(201).json({ course: db.prepare('SELECT * FROM courses WHERE id = ?').get(id) });
});

adminRouter.post('/lessons', (req: AuthRequest, res) => {
  const { courseId, moduleId, slug, title, topicCategory, explanation, realLifeExample, codeExample, expectedOutput, practicePrompt, xpReward } =
    req.body as Record<string, string | number>;
  if (!courseId || !slug || !title || !explanation || !codeExample) {
    res.status(400).json({ error: 'courseId, slug, title, explanation, and codeExample are required.' });
    return;
  }

  let targetModuleId = moduleId ? String(moduleId) : '';
  if (!targetModuleId) {
    const existingMod = db.prepare('SELECT id FROM modules WHERE course_id = ? ORDER BY order_index ASC LIMIT 1').get(String(courseId)) as
      | { id: string }
      | undefined;
    if (existingMod) {
      targetModuleId = existingMod.id;
    } else {
      targetModuleId = uuid();
      db.prepare('INSERT INTO modules (id, course_id, slug, title, order_index) VALUES (?, ?, ?, ?, 1)').run(
        targetModuleId,
        String(courseId),
        'general',
        'Core Module'
      );
    }
  }

  const id = uuid();
  db.prepare(`
    INSERT INTO lessons (
      id, module_id, course_id, slug, title, topic_category, order_index,
      xp_reward, explanation, real_life_example, code_example, expected_output, practice_prompt
    ) VALUES (?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM lessons WHERE course_id = ?), ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    targetModuleId,
    String(courseId),
    String(slug).trim(),
    String(title).trim(),
    String(topicCategory || 'basics'),
    String(courseId),
    Number(xpReward || 25),
    String(explanation),
    String(realLifeExample || 'Practical Python workflow'),
    String(codeExample),
    String(expectedOutput || ''),
    String(practicePrompt || 'Practice the concept above.')
  );
  writeAuditLog(req.user!.id, 'CREATE_LESSON', 'lesson', id, String(title).trim());
  res.status(201).json({ lesson: db.prepare('SELECT * FROM lessons WHERE id = ?').get(id) });
});

adminRouter.delete('/lessons/:id', (req: AuthRequest, res) => {
  const id = String(req.params.id);
  db.prepare('DELETE FROM lessons WHERE id = ?').run(id);
  writeAuditLog(req.user!.id, 'DELETE_LESSON', 'lesson', id);
  res.json({ ok: true });
});

adminRouter.post('/quizzes/:quizId/questions', (req: AuthRequest, res) => {
  const quizId = String(req.params.quizId);
  const { questionType, prompt, codeSnippet, options, correctOptionIndex, explanation } = req.body as {
    questionType?: 'mcq' | 'output_prediction' | 'find_error';
    prompt?: string;
    codeSnippet?: string;
    options?: string[];
    correctOptionIndex?: number;
    explanation?: string;
  };
  if (!prompt || !Array.isArray(options) || options.length < 2) {
    res.status(400).json({ error: 'Question prompt and at least 2 options are required.' });
    return;
  }
  const id = uuid();
  db.prepare(
    `INSERT INTO quiz_questions (id, quiz_id, question_type, prompt, code_snippet, options, correct_option_index, explanation, order_index)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM quiz_questions WHERE quiz_id = ?))`
  ).run(
    id,
    quizId,
    questionType || 'mcq',
    prompt.trim(),
    (codeSnippet || '').trim(),
    JSON.stringify(options),
    Number(correctOptionIndex || 0),
    (explanation || '').trim(),
    quizId
  );
  writeAuditLog(req.user!.id, 'CREATE_ASSESSMENT_QUESTION', 'quiz_question', id, prompt.trim().slice(0, 80));
  res.status(201).json({ question: db.prepare('SELECT * FROM quiz_questions WHERE id = ?').get(id) });
});

adminRouter.post('/challenges', (req, res) => {
  const { slug, title, description, difficulty, level, topicCategory, starterCode, exampleInput, exampleOutput, testCases, xpReward } =
    req.body as Record<string, unknown>;
  if (!slug || !title || !description || !difficulty) {
    res.status(400).json({ error: 'slug, title, description, and difficulty are required.' });
    return;
  }
  const id = uuid();
  db.prepare(`
    INSERT INTO coding_challenges (
      id, slug, title, description, difficulty, challenge_type, topic_category, level,
      starter_code, example_input, example_output, test_cases, xp_reward
    ) VALUES (?, ?, ?, ?, ?, 'write_code', ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(slug).trim(),
    String(title).trim(),
    String(description),
    String(difficulty),
    String(topicCategory || 'basics'),
    String(level || 'beginner'),
    String(starterCode || 'def solve(x):\n    return x\n'),
    String(exampleInput || ''),
    String(exampleOutput || ''),
    JSON.stringify(testCases || []),
    Number(xpReward || 50)
  );
  res.status(201).json({ challenge: db.prepare('SELECT * FROM coding_challenges WHERE id = ?').get(id) });
});

adminRouter.post('/projects', (req, res) => {
  const { slug, title, level, overview, starterCode, xpReward } = req.body as Record<string, unknown>;
  if (!slug || !title || !overview) {
    res.status(400).json({ error: 'slug, title, and overview are required.' });
    return;
  }
  const id = uuid();
  db.prepare(
    `INSERT INTO projects (id, slug, title, level, overview, requirements, learning_objectives, instructions, starter_code, xp_reward, estimated_minutes)
     VALUES (?, ?, ?, ?, ?, '[]', '[]', '[]', ?, ?, 35)`
  ).run(
    id,
    String(slug).trim(),
    String(title).trim(),
    String(level || 'beginner'),
    String(overview),
    String(starterCode || 'print("Project starter")\n'),
    Number(xpReward || 120)
  );
  res.status(201).json({ project: db.prepare('SELECT * FROM projects WHERE id = ?').get(id) });
});

adminRouter.post('/achievements', (req, res) => {
  const { slug, title, description, criteriaType, criteriaValue, xpBonus } = req.body as Record<string, unknown>;
  if (!slug || !title || !description || !criteriaType) {
    res.status(400).json({ error: 'slug, title, description, and criteriaType are required.' });
    return;
  }
  const id = uuid();
  db.prepare(`
    INSERT INTO achievements (id, slug, title, description, criteria_type, criteria_value, xp_bonus)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, String(slug).trim(), String(title).trim(), String(description), String(criteriaType), Number(criteriaValue || 1), Number(xpBonus || 50));
  res.status(201).json({ achievement: db.prepare('SELECT * FROM achievements WHERE id = ?').get(id) });
});

adminRouter.delete('/challenges/:id', (req: AuthRequest, res) => {
  const id = String(req.params.id);
  db.prepare('DELETE FROM coding_challenges WHERE id = ?').run(id);
  writeAuditLog(req.user!.id, 'DELETE_CHALLENGE', 'coding_challenge', id);
  res.json({ ok: true });
});

adminRouter.delete('/projects/:id', (req: AuthRequest, res) => {
  const id = String(req.params.id);
  db.prepare('DELETE FROM projects WHERE id = ?').run(id);
  writeAuditLog(req.user!.id, 'DELETE_PROJECT', 'project', id);
  res.json({ ok: true });
});
