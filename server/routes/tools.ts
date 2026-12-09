import { Router, type Response } from 'express';
import { db, uuid } from '../db.ts';
import { requireAuth, verifyToken, type AuthRequest } from '../services/auth.ts';
import {
  attachInteractiveStream,
  createInteractiveSession,
  executePython,
  runProjectTests,
  runTestCases,
  SandboxUnavailableError,
  sendInteractiveInput,
  stopInteractiveSession,
  tracePythonExecution,
} from '../services/pythonSandbox.ts';
import { AIConfigurationError, generateTutorReply, getTutorStatus, type TutorMode } from '../services/aiTutor.ts';
import {
  addNotification,
  awardXp,
  checkAndIssueCourseCertificate,
  checkAndIssueLibrariesCertificate,
  evaluateAndUnlockAchievements,
  getCourseCertificateEligibility,
  getLibrariesCertificateEligibility,
  recordDailyActivity,
  updateTopicAnalytics,
} from '../services/gamification.ts';
import { getUserCourseUnlockStates } from '../services/unlockService.ts';

export const toolsRouter = Router();

// ==================== CODE PLAYGROUND (INTERACTIVE LIVE INPUT + BATCH) ====================
toolsRouter.post('/playground/session/start', requireAuth, async (req: AuthRequest, res) => {
  const { code, source, stdin } = req.body as { code?: string; source?: string; stdin?: string };
  if (!code || typeof code !== 'string') {
    res.status(400).json({ error: 'Python code is required.' });
    return;
  }
  const userId = req.user!.id;
  try {
    const session = await createInteractiveSession({
      code,
      userId,
      initialStdin: typeof stdin === 'string' ? stdin : '',
      onFinish: (summary) => {
        db.prepare(`
          INSERT INTO code_execution_history (id, user_id, source, code, stdin_input, stdout, stderr, exit_code, execution_time_ms)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          uuid(),
          userId,
          source || 'playground',
          code,
          summary.stdin,
          summary.stdout,
          summary.stderr,
          summary.exitCode,
          summary.executionTimeMs
        );
        recordDailyActivity(userId);
        evaluateAndUnlockAchievements(userId);
      },
    });
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to start Python session.' });
  }
});

toolsRouter.get('/playground/session/:sessionId/stream', (req, res) => {
  const st = typeof req.query.st === 'string' ? req.query.st : '';
  const ok = attachInteractiveStream(String(req.params.sessionId), st, req, res);
  if (!ok) {
    res.status(404).json({ error: 'Interactive Python session not found or expired.' });
  }
});

toolsRouter.post('/playground/session/:sessionId/input', requireAuth, (req: AuthRequest, res) => {
  const { value } = req.body as { value?: string };
  const ok = sendInteractiveInput(String(req.params.sessionId), req.user!.id, String(value ?? ''));
  if (!ok) {
    res.status(404).json({ error: 'Active Python session not found.' });
    return;
  }
  res.json({ ok: true });
});

toolsRouter.post('/playground/session/:sessionId/stop', requireAuth, (req: AuthRequest, res) => {
  const ok = stopInteractiveSession(String(req.params.sessionId), req.user!.id);
  res.json({ ok });
});

toolsRouter.post('/playground/run', requireAuth, async (req: AuthRequest, res) => {
  const { code, stdin, source } = req.body as { code?: string; stdin?: string; source?: string };
  if (!code || typeof code !== 'string') {
    res.status(400).json({ error: 'Python code is required.' });
    return;
  }

  try {
    const result = await executePython(code, stdin || '');
    db.prepare(`
      INSERT INTO code_execution_history (id, user_id, source, code, stdin_input, stdout, stderr, exit_code, execution_time_ms)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      uuid(),
      req.user!.id,
      source || 'playground',
      code,
      stdin || '',
      result.stdout,
      result.stderr,
      result.exitCode,
      result.executionTimeMs
    );

    recordDailyActivity(req.user!.id);
    const { unlocked } = evaluateAndUnlockAchievements(req.user!.id);
    res.json({ ...result, newlyUnlockedAchievements: unlocked });
  } catch (err) {
    if (err instanceof SandboxUnavailableError) {
      res.status(err.statusCode).json({ error: err.message, sandboxUnavailable: true });
      return;
    }
    res.status(500).json({ error: 'Unexpected execution error.' });
  }
});

toolsRouter.get('/playground/saved', requireAuth, (req: AuthRequest, res) => {
  const items = db
    .prepare('SELECT * FROM saved_code WHERE user_id = ? ORDER BY updated_at DESC')
    .all(req.user!.id);
  res.json({ items });
});

toolsRouter.post('/playground/saved', requireAuth, (req: AuthRequest, res) => {
  const { id, title, code, description } = req.body as {
    id?: string;
    title?: string;
    code?: string;
    description?: string;
  };
  if (!title || !title.trim() || !code) {
    res.status(400).json({ error: 'Program title and code are required.' });
    return;
  }

  if (id) {
    const existing = db.prepare('SELECT id FROM saved_code WHERE id = ? AND user_id = ?').get(id, req.user!.id);
    if (!existing) {
      res.status(404).json({ error: 'Saved program not found.' });
      return;
    }
    db.prepare("UPDATE saved_code SET title = ?, code = ?, description = ?, updated_at = datetime('now') WHERE id = ?").run(
      title.trim(),
      code,
      description || '',
      id
    );
    const updated = db.prepare('SELECT * FROM saved_code WHERE id = ?').get(id);
    res.json({ item: updated });
    return;
  }

  const newId = uuid();
  db.prepare('INSERT INTO saved_code (id, user_id, title, code, description) VALUES (?, ?, ?, ?, ?)').run(
    newId,
    req.user!.id,
    title.trim(),
    code,
    description || ''
  );
  const created = db.prepare('SELECT * FROM saved_code WHERE id = ?').get(newId);
  res.status(201).json({ item: created });
});

toolsRouter.delete('/playground/saved/:id', requireAuth, (req: AuthRequest, res) => {
  const info = db.prepare('DELETE FROM saved_code WHERE id = ? AND user_id = ?').run(String(req.params.id), req.user!.id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Saved program not found.' });
    return;
  }
  res.json({ ok: true });
});

toolsRouter.get('/playground/history', requireAuth, (req: AuthRequest, res) => {
  const history = db
    .prepare('SELECT * FROM code_execution_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 25')
    .all(req.user!.id);
  res.json({ history });
});

// ==================== CODE VISUALIZER ====================
toolsRouter.post('/visualizer/trace', requireAuth, async (req: AuthRequest, res) => {
  const { code, stdin } = req.body as { code?: string; stdin?: string };
  if (!code || typeof code !== 'string') {
    res.status(400).json({ error: 'Python code is required.' });
    return;
  }

  try {
    const trace = await tracePythonExecution(code, stdin || '');
    recordDailyActivity(req.user!.id);
    res.json(trace);
  } catch (err) {
    if (err instanceof SandboxUnavailableError) {
      res.status(err.statusCode).json({ error: err.message, sandboxUnavailable: true });
      return;
    }
    res.status(500).json({ error: 'Failed to generate Python execution trace.' });
  }
});

// ==================== BUG DETECTIVE ====================
function computeBugDetectiveStats(userId: string) {
  const totalCount = (db.prepare('SELECT COUNT(*) as c FROM bug_detective_tasks').get() as { c: number }).c;
  const solvedCount = (
    db.prepare('SELECT COUNT(DISTINCT task_id) as c FROM bug_detective_submissions WHERE user_id = ? AND passed = 1').get(userId) as {
      c: number;
    }
  ).c;
  const history = db
    .prepare('SELECT task_id, passed FROM bug_detective_submissions WHERE user_id = ? ORDER BY created_at ASC')
    .all(userId) as Array<{ task_id: string; passed: number }>;

  let currentStreak = 0;
  let bestStreak = 0;
  for (const row of history) {
    if (row.passed) {
      currentStreak += 1;
      if (currentStreak > bestStreak) bestStreak = currentStreak;
    } else {
      currentStreak = 0;
    }
  }
  return { solvedCount, totalCount, streak: currentStreak, bestStreak };
}

toolsRouter.get('/bugs', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const tasks = db
    .prepare(
      "SELECT * FROM bug_detective_tasks ORDER BY CASE difficulty WHEN 'beginner' THEN 1 WHEN 'intermediate' THEN 2 ELSE 3 END, title ASC"
    )
    .all() as Array<Record<string, unknown>>;
  const solvedIds = new Set(
    (
      db.prepare('SELECT DISTINCT task_id FROM bug_detective_submissions WHERE user_id = ? AND passed = 1').all(userId) as Array<{
        task_id: string;
      }>
    ).map((r) => r.task_id)
  );
  const attemptCounts = Object.fromEntries(
    (
      db.prepare('SELECT task_id, COUNT(*) AS cnt FROM bug_detective_submissions WHERE user_id = ? GROUP BY task_id').all(
        userId
      ) as Array<{ task_id: string; cnt: number }>
    ).map((r) => [r.task_id, Number(r.cnt)])
  );

  res.json({
    stats: computeBugDetectiveStats(userId),
    tasks: tasks.map((t) => {
      const solved = solvedIds.has(String(t.id));
      let parsedHints: string[] = [];
      try {
        parsedHints = JSON.parse(String(t.hints || '[]'));
      } catch {
        parsedHints = [];
      }
      if (parsedHints.length === 0 && t.hint) parsedHints = [String(t.hint)];
      return {
        id: t.id,
        slug: t.slug,
        title: t.title,
        mystery_story: t.mystery_story || '',
        description: t.description,
        difficulty: t.difficulty,
        buggy_code: t.buggy_code,
        hint: t.hint,
        hints: parsedHints,
        xp_reward: t.xp_reward,
        test_cases: JSON.parse(String(t.test_cases || '[]')),
        solved,
        attemptsCount: attemptCounts[String(t.id)] || 0,
        // Keep answers hidden until solved
        error_type: solved ? t.error_type : undefined,
        bug_category: solved ? t.bug_category : undefined,
        error_line: solved ? t.error_line : undefined,
        explanation: solved ? t.explanation : undefined,
        fixed_code: solved ? t.fixed_code : undefined,
      };
    }),
  });
});

toolsRouter.post('/bugs/:id/inspect-line', requireAuth, (req: AuthRequest, res) => {
  const lineNumber = Number((req.body as { lineNumber?: number }).lineNumber);
  const task = db.prepare('SELECT error_line, buggy_code FROM bug_detective_tasks WHERE id = ?').get(String(req.params.id)) as
    | { error_line: number; buggy_code: string }
    | undefined;
  if (!task) {
    res.status(404).json({ error: 'Debugging task not found.' });
    return;
  }
  const lineCount = String(task.buggy_code || '').split('\n').length;
  if (!Number.isInteger(lineNumber) || lineNumber < 1 || lineNumber > lineCount) {
    res.status(400).json({ error: 'Select a valid line number inside the snippet.' });
    return;
  }
  const diff = Math.abs(lineNumber - Number(task.error_line));
  const isSuspectLine = diff === 0;
  res.json({
    isSuspectLine,
    lineNumber,
    feedback: isSuspectLine
      ? `Bullseye! Line ${lineNumber} is the suspicious bug line.`
      : diff === 1
        ? `Warm lead! Line ${lineNumber} is right next to the broken line — inspect closely.`
        : `Line ${lineNumber} looks healthy. Inspect other lines in the snippet.`,
  });
});

toolsRouter.post('/bugs/:id/submit', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { code, identifiedErrorType, identifiedBugCategory } = req.body as {
    code?: string;
    identifiedErrorType?: string;
    identifiedBugCategory?: string;
  };
  const task = db.prepare('SELECT * FROM bug_detective_tasks WHERE id = ?').get(String(req.params.id)) as
    | Record<string, unknown>
    | undefined;
  if (!task) {
    res.status(404).json({ error: 'Debugging task not found.' });
    return;
  }
  if (!code || !code.trim()) {
    res.status(400).json({ error: 'Please submit your fixed Python code.' });
    return;
  }
  if (!identifiedErrorType) {
    res.status(400).json({ error: 'Please select an error category before submitting your fix.' });
    return;
  }

  try {
    const testCases = JSON.parse(String(task.test_cases || '[]')) as Array<{ input: string; expected: string }>;
    const testRun = await runTestCases(code, testCases);
    const errorTypeMatches = identifiedErrorType === task.error_type;
    const expectedCategory = String(task.bug_category || '');
    const bugCategoryMatches = !identifiedBugCategory || !expectedCategory || identifiedBugCategory === expectedCategory;
    const passed = testRun.allPassed && errorTypeMatches && bugCategoryMatches;
    const score = testRun.allPassed ? (errorTypeMatches && bugCategoryMatches ? 100 : errorTypeMatches ? 85 : 70) : 0;

    const alreadySolved = db
      .prepare('SELECT id FROM bug_detective_submissions WHERE user_id = ? AND task_id = ? AND passed = 1')
      .get(userId, String(task.id));

    db.prepare(`
      INSERT INTO bug_detective_submissions (id, user_id, task_id, submitted_code, identified_error_type, passed, score, feedback)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      uuid(),
      userId,
      String(task.id),
      code,
      identifiedBugCategory || identifiedErrorType || '',
      passed ? 1 : 0,
      score,
      passed
        ? 'All test cases passed and error diagnosed accurately!'
        : testRun.stderr || (!errorTypeMatches || !bugCategoryMatches ? 'Tests or error classification did not match.' : 'Some test cases failed.')
    );

    let xpAwarded = 0;
    if (passed && !alreadySolved) {
      xpAwarded = Number(task.xp_reward);
      awardXp(userId, xpAwarded);
      updateTopicAnalytics(userId, 'debugging', { bugsFixed: 1 });
    }
    recordDailyActivity(userId);
    const { unlocked } = evaluateAndUnlockAchievements(userId);
    const revealSolution = passed || Boolean(alreadySolved);

    res.json({
      passed,
      score,
      errorTypeMatches,
      bugCategoryMatches,
      expectedErrorType: revealSolution ? task.error_type : undefined,
      expectedBugCategory: revealSolution ? task.bug_category : undefined,
      testResults: testRun.results,
      stderr: testRun.stderr,
      explanation: revealSolution ? task.explanation : undefined,
      fixedCode: revealSolution ? task.fixed_code : undefined,
      xpAwarded,
      newlyUnlockedAchievements: unlocked,
      stats: computeBugDetectiveStats(userId),
    });
  } catch (err) {
    if (err instanceof SandboxUnavailableError) {
      res.status(err.statusCode).json({ error: err.message, sandboxUnavailable: true });
      return;
    }
    res.status(500).json({ error: 'Failed to evaluate debugging submission.' });
  }
});

// ==================== CODING CHALLENGES ====================
toolsRouter.get('/challenges', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const unlockStates = getUserCourseUnlockStates(userId, req.user!.role);
  const unlockedLevels = new Set<string>(unlockStates.filter((u) => u.isUnlocked).map((u) => u.level));
  if (unlockedLevels.size === 0) unlockedLevels.add('beginner');

  const rows = db
    .prepare('SELECT * FROM coding_challenges ORDER BY CASE WHEN order_index > 0 THEN 0 ELSE 1 END ASC, order_index ASC, created_at ASC')
    .all() as Array<Record<string, unknown>>;
  const solvedIds = new Set(
    (
      db.prepare('SELECT DISTINCT challenge_id FROM challenge_submissions WHERE user_id = ? AND passed = 1').all(userId) as Array<{
        challenge_id: string;
      }>
    ).map((r) => r.challenge_id)
  );
  const attemptCounts = Object.fromEntries(
    (
      db.prepare('SELECT challenge_id, COUNT(*) AS cnt FROM challenge_submissions WHERE user_id = ? GROUP BY challenge_id').all(
        userId
      ) as Array<{ challenge_id: string; cnt: number }>
    ).map((r) => [r.challenge_id, Number(r.cnt)])
  );
  const latestSubs = db
    .prepare(
      `SELECT challenge_id, submitted_code, selected_option_index, passed, score
       FROM challenge_submissions
       WHERE user_id = ?
       ORDER BY created_at DESC`
    )
    .all(userId) as Array<{
    challenge_id: string;
    submitted_code: string;
    selected_option_index: number | null;
    passed: number;
    score: number;
  }>;
  const latestByChallenge = new Map<string, typeof latestSubs[number]>();
  for (const s of latestSubs) {
    if (!latestByChallenge.has(s.challenge_id)) latestByChallenge.set(s.challenge_id, s);
  }
  const reviewSet = new Set(
    (
      db.prepare('SELECT challenge_id FROM challenge_review_flags WHERE user_id = ? AND marked = 1').all(userId) as Array<{
        challenge_id: string;
      }>
    ).map((r) => r.challenge_id)
  );

  const visibleRows = rows.filter((c) => unlockedLevels.has(String(c.level)) || req.query.includeLocked === '1');
  const challenges = visibleRows.map((c) => {
    const id = String(c.id);
    const solved = solvedIds.has(id);
    const locked = !unlockedLevels.has(String(c.level));
    const latest = latestByChallenge.get(id);
    const hasAttempt = Boolean(latest);
    return {
      id,
      order_index: Number(c.order_index || 0),
      slug: c.slug,
      title: c.title,
      description: c.description,
      difficulty: c.difficulty,
      challenge_type: c.challenge_type,
      topic_category: c.topic_category,
      level: c.level,
      locked,
      estimated_minutes: c.estimated_minutes,
      xp_reward: c.xp_reward,
      is_daily: Boolean(c.is_daily),
      starter_code: locked ? '' : c.starter_code,
      blank_template: locked ? '' : c.blank_template || '',
      example_input: c.example_input,
      example_output: c.example_output,
      input_format: c.input_format || `Passed directly to solve(...) as shown in the example.`,
      output_format: c.output_format || `Return value matching the expected Python output.`,
      constraints: c.constraints || `Standard Python 3 execution (<= 4s timeout, pure standard library).`,
      hints: JSON.parse(String(c.hints || '[]')),
      test_cases: JSON.parse(String(c.test_cases || '[]')),
      hiddenTestCount: JSON.parse(String(c.hidden_test_cases || '[]')).length,
      options: JSON.parse(String(c.options || '[]')),
      time_limit_seconds: c.time_limit_seconds,
      solved,
      attempted: hasAttempt,
      markedForReview: reviewSet.has(id),
      latestSubmission: latest
        ? {
            submitted_code: latest.submitted_code,
            selected_option_index: latest.selected_option_index,
            passed: Boolean(latest.passed),
            score: Number(latest.score),
          }
        : null,
      attemptsCount: attemptCounts[id] || 0,
      explanation: solved || hasAttempt ? c.explanation : undefined,
      correctOptionIndex: (solved || hasAttempt) && c.challenge_type !== 'write_code' && c.challenge_type !== 'fill_blank' ? c.correct_option_index : undefined,
    };
  });

  const answeredCount = challenges.filter((c) => c.attempted).length;
  const solvedCount = challenges.filter((c) => c.solved).length;
  res.json({
    unlockedLevels: Array.from(unlockedLevels),
    assessmentSummary: {
      totalQuestions: challenges.length,
      answeredCount,
      solvedCount,
      markedForReviewCount: challenges.filter((c) => c.markedForReview).length,
      scorePercentage: challenges.length > 0 ? Math.round((solvedCount / challenges.length) * 100) : 0,
    },
    challenges,
  });
});

toolsRouter.post('/challenges/:id/review-flag', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const challengeId = String(req.params.id);
  const marked = Boolean((req.body as { marked?: boolean }).marked);
  const exists = db.prepare('SELECT id FROM coding_challenges WHERE id = ?').get(challengeId);
  if (!exists) {
    res.status(404).json({ error: 'Challenge not found.' });
    return;
  }
  if (marked) {
    db.prepare(`
      INSERT INTO challenge_review_flags (user_id, challenge_id, marked, updated_at)
      VALUES (?, ?, 1, datetime('now'))
      ON CONFLICT(user_id, challenge_id) DO UPDATE SET marked = 1, updated_at = datetime('now')
    `).run(userId, challengeId);
  } else {
    db.prepare('DELETE FROM challenge_review_flags WHERE user_id = ? AND challenge_id = ?').run(userId, challengeId);
  }
  res.json({ ok: true, marked });
});

toolsRouter.post('/challenges/:id/submit', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { code, selectedOptionIndex } = req.body as { code?: string; selectedOptionIndex?: number };
  const challenge = db.prepare('SELECT * FROM coding_challenges WHERE id = ?').get(String(req.params.id)) as
    | Record<string, unknown>
    | undefined;
  if (!challenge) {
    res.status(404).json({ error: 'Challenge not found.' });
    return;
  }

  const unlockedLevels = new Set<string>(
    getUserCourseUnlockStates(userId, req.user!.role).filter((u) => u.isUnlocked).map((u) => u.level)
  );
  if (!unlockedLevels.has(String(challenge.level))) {
    res.status(403).json({ error: `Complete earlier course tracks to unlock ${challenge.level} challenges.` });
    return;
  }

  try {
    let passed = false;
    let testResults: Array<Record<string, unknown>> = [];
    let hiddenSummary: { passed: number; total: number } | undefined;
    let stdout = '';
    let stderr = '';

    if (challenge.challenge_type === 'write_code') {
      if (!code || !code.trim()) {
        res.status(400).json({ error: 'Please write Python code before submitting.' });
        return;
      }
      const visibleTests = JSON.parse(String(challenge.test_cases || '[]')) as Array<{ input: string; expected: string }>;
      const hiddenTests = JSON.parse(String(challenge.hidden_test_cases || '[]')) as Array<{ input: string; expected: string }>;
      const allTests = [...visibleTests, ...hiddenTests];
      const run = await runTestCases(code, allTests);
      passed = run.allPassed;
      testResults = run.results.slice(0, visibleTests.length);
      if (hiddenTests.length > 0) {
        const hiddenSlice = run.results.slice(visibleTests.length);
        hiddenSummary = { passed: hiddenSlice.filter((r) => r.passed).length, total: hiddenTests.length };
      }
      stdout = run.stdout;
      stderr = run.stderr;
    } else if (challenge.challenge_type === 'fill_blank') {
      const answer = (code || '').trim();
      if (!answer) {
        res.status(400).json({ error: 'Please fill in the missing Python snippet before submitting.' });
        return;
      }
      if (answer.includes('\n') || answer.includes(';')) {
        res.status(400).json({ error: 'Fill-in-the-blank answers must be a single Python expression or operator.' });
        return;
      }
      const template = String(challenge.blank_template || 'def solve():\n    return ____');
      const filledProgram = template.replace('____', answer);
      const visibleTests = JSON.parse(String(challenge.test_cases || '[]')) as Array<{ input: string; expected: string }>;
      const run = await runTestCases(filledProgram, visibleTests);
      passed = run.allPassed;
      testResults = run.results;
      stdout = run.stdout;
      stderr = run.stderr;
    } else {
      if (selectedOptionIndex === undefined || selectedOptionIndex === null) {
        res.status(400).json({ error: 'Please select an answer option.' });
        return;
      }
      passed = Number(selectedOptionIndex) === Number(challenge.correct_option_index);
    }

    const score = passed ? 100 : 0;
    const alreadySolved = db
      .prepare('SELECT id FROM challenge_submissions WHERE user_id = ? AND challenge_id = ? AND passed = 1')
      .get(userId, String(challenge.id));

    db.prepare(`
      INSERT INTO challenge_submissions (id, user_id, challenge_id, submitted_code, selected_option_index, passed, score, test_results, stdout, stderr)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      uuid(),
      userId,
      String(challenge.id),
      code || '',
      selectedOptionIndex ?? null,
      passed ? 1 : 0,
      score,
      JSON.stringify(testResults),
      stdout,
      stderr
    );

    let xpAwarded = 0;
    if (passed && !alreadySolved) {
      xpAwarded = Number(challenge.xp_reward);
      awardXp(userId, xpAwarded);
      updateTopicAnalytics(userId, String(challenge.topic_category), { challengesSolved: 1 });
    }
    recordDailyActivity(userId);
    const { unlocked } = evaluateAndUnlockAchievements(userId);

    res.json({
      passed,
      score,
      testResults,
      hiddenSummary,
      stdout,
      stderr,
      explanation: challenge.explanation,
      correctOptionIndex:
        challenge.challenge_type === 'write_code' || challenge.challenge_type === 'fill_blank'
          ? undefined
          : challenge.correct_option_index,
      solutionHint: passed || challenge.challenge_type === 'fill_blank' ? challenge.solution_code : undefined,
      xpAwarded,
      newlyUnlockedAchievements: unlocked,
    });
  } catch (err) {
    if (err instanceof SandboxUnavailableError) {
      res.status(err.statusCode).json({ error: err.message, sandboxUnavailable: true });
      return;
    }
    res.status(500).json({ error: 'Challenge evaluation failed.' });
  }
});

// ==================== AI CODING TUTOR ====================
toolsRouter.get('/ai/status', requireAuth, (_req, res) => {
  res.json(getTutorStatus());
});

toolsRouter.get('/ai/conversations', requireAuth, (req: AuthRequest, res) => {
  const rows = db
    .prepare(
      `SELECT conversation_id, MAX(title) as title, MAX(created_at) as last_message_at, COUNT(*) as message_count
       FROM ai_chat_history
       WHERE user_id = ?
       GROUP BY conversation_id
       ORDER BY last_message_at DESC`
    )
    .all(req.user!.id);
  res.json({ conversations: rows });
});

toolsRouter.get('/ai/conversations/:conversationId', requireAuth, (req: AuthRequest, res) => {
  const messages = db
    .prepare('SELECT id, role, content, language, created_at FROM ai_chat_history WHERE user_id = ? AND conversation_id = ? ORDER BY created_at ASC')
    .all(req.user!.id, String(req.params.conversationId));
  res.json({ messages });
});

toolsRouter.delete('/ai/conversations/:conversationId', requireAuth, (req: AuthRequest, res) => {
  db.prepare('DELETE FROM ai_chat_history WHERE user_id = ? AND conversation_id = ?').run(
    req.user!.id,
    String(req.params.conversationId)
  );
  res.json({ ok: true });
});

toolsRouter.post('/ai/chat', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { conversationId, message, language, contextCode, mode } = req.body as {
    conversationId?: string;
    message?: string;
    language?: 'en' | 'hi';
    contextCode?: string;
    mode?: TutorMode;
  };

  if (!message || !message.trim()) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }

  const convId = conversationId || uuid();
  const lang = language === 'hi' ? 'hi' : 'en';

  const prior = db
    .prepare('SELECT role, content FROM ai_chat_history WHERE user_id = ? AND conversation_id = ? ORDER BY created_at ASC LIMIT 16')
    .all(userId, convId) as Array<{ role: 'user' | 'assistant'; content: string }>;

  const turns = [...prior, { role: 'user' as const, content: message.trim() }];

  try {
    const { reply, provider } = await generateTutorReply({
      messages: turns,
      language: lang,
      contextCode,
      mode,
    });

    const title = prior.length === 0 ? message.trim().slice(0, 48) : undefined;
    const convTitle =
      title ||
      ((db.prepare('SELECT title FROM ai_chat_history WHERE conversation_id = ? LIMIT 1').get(convId) as { title: string } | undefined)
        ?.title ?? 'Python Tutor Chat');

    db.prepare('INSERT INTO ai_chat_history (id, user_id, conversation_id, title, role, content, language) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
      uuid(),
      userId,
      convId,
      convTitle,
      'user',
      message.trim(),
      lang
    );
    db.prepare('INSERT INTO ai_chat_history (id, user_id, conversation_id, title, role, content, language) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
      uuid(),
      userId,
      convId,
      convTitle,
      'assistant',
      reply,
      lang
    );

    recordDailyActivity(userId);
    res.json({ conversationId: convId, reply, provider });
  } catch (err) {
    if (err instanceof AIConfigurationError) {
      res.status(err.statusCode).json({ error: err.message, aiUnconfigured: true });
      return;
    }
    res.status(500).json({ error: 'AI tutor request failed.' });
  }
});

// ==================== LEARNING DNA ANALYTICS ====================
toolsRouter.post('/analytics/time', requireAuth, (req: AuthRequest, res) => {
  const { pagePath, topicCategory, seconds } = req.body as {
    pagePath?: string;
    topicCategory?: string;
    seconds?: number;
  };
  const boundedSeconds = Math.max(5, Math.min(300, Math.round(Number(seconds) || 30)));
  db.prepare('INSERT INTO learning_sessions (id, user_id, page_path, topic_category, duration_seconds) VALUES (?, ?, ?, ?, ?)').run(
    uuid(),
    req.user!.id,
    String(pagePath || '/').slice(0, 120),
    String(topicCategory || 'general').slice(0, 40),
    boundedSeconds
  );
  db.prepare('UPDATE profiles SET total_study_seconds = COALESCE(total_study_seconds, 0) + ? WHERE id = ?').run(
    boundedSeconds,
    req.user!.id
  );
  res.json({ ok: true, addedSeconds: boundedSeconds });
});

function buildDnaPayload(userId: string) {
  const topicRows = db
    .prepare('SELECT * FROM learning_analytics WHERE user_id = ? ORDER BY mastery_score DESC')
    .all(userId) as Array<{
    topic_category: string;
    lessons_completed: number;
    quizzes_attempted: number;
    quiz_accuracy: number;
    challenges_solved: number;
    bugs_fixed: number;
    mastery_score: number;
  }>;

  const quizAgg = db
    .prepare('SELECT COUNT(*) as attempts, AVG(percentage) as avg_acc FROM quiz_attempts WHERE user_id = ?')
    .get(userId) as { attempts: number; avg_acc: number | null };

  const recentAttempts = db
    .prepare(
      `SELECT qa.percentage, qa.time_taken_seconds, qa.created_at, q.title
       FROM quiz_attempts qa
       JOIN quizzes q ON q.id = qa.quiz_id
       WHERE qa.user_id = ?
       ORDER BY qa.created_at ASC`
    )
    .all(userId) as Array<{ percentage: number; time_taken_seconds: number; created_at: string; title: string }>;

  let accuracyDelta = 0;
  if (recentAttempts.length >= 2) {
    const mid = Math.floor(recentAttempts.length / 2);
    const earlier = recentAttempts.slice(0, mid);
    const later = recentAttempts.slice(mid);
    const earlierAvg = earlier.reduce((s, r) => s + Number(r.percentage), 0) / earlier.length;
    const laterAvg = later.reduce((s, r) => s + Number(r.percentage), 0) / later.length;
    accuracyDelta = Math.round((laterAvg - earlierAvg) * 10) / 10;
  }

  const challengeAgg = db
    .prepare('SELECT COUNT(*) as total, SUM(CASE WHEN passed = 1 THEN 1 ELSE 0 END) as passed FROM challenge_submissions WHERE user_id = ?')
    .get(userId) as { total: number; passed: number | null };

  const bugsFixed = (
    db.prepare('SELECT COUNT(DISTINCT task_id) as c FROM bug_detective_submissions WHERE user_id = ? AND passed = 1').get(userId) as {
      c: number;
    }
  ).c;
  const projectsCompleted = (
    db.prepare("SELECT COUNT(*) as c FROM project_submissions WHERE user_id = ? AND verified = 1").get(userId) as { c: number }
  ).c;
  const studyProfile = db.prepare('SELECT total_study_seconds FROM profiles WHERE id = ?').get(userId) as
    | { total_study_seconds?: number }
    | undefined;

  const totalLessons = (db.prepare('SELECT COUNT(*) as c FROM lessons WHERE is_published = 1').get() as { c: number }).c;
  const completedLessons = (
    db.prepare("SELECT COUNT(*) as c FROM lesson_progress WHERE user_id = ? AND status = 'completed'").get(userId) as { c: number }
  ).c;
  const streak = db.prepare('SELECT current_streak, longest_streak FROM learning_streaks WHERE user_id = ?').get(userId) as
    | { current_streak: number; longest_streak: number }
    | undefined;

  const activeDaysRow = db
    .prepare("SELECT COUNT(DISTINCT date(created_at)) as c FROM learning_sessions WHERE user_id = ?")
    .get(userId) as { c: number };
  const activeDays = Math.max(activeDaysRow.c, streak?.longest_streak ?? 0, completedLessons > 0 ? 1 : 0);
  const lessonsPerActiveDay = activeDays > 0 ? Math.round((completedLessons / activeDays) * 10) / 10 : 0;

  const sessionDayRows = db
    .prepare(
      `SELECT date(created_at) as day, SUM(duration_seconds) as secs, COUNT(*) as sessions
       FROM learning_sessions
       WHERE user_id = ? AND created_at >= datetime('now', '-6 days')
       GROUP BY date(created_at)`
    )
    .all(userId) as Array<{ day: string; secs: number; sessions: number }>;
  const sessionDayMap = new Map(sessionDayRows.map((r) => [r.day, r]));

  const lessonDayRows = db
    .prepare(
      `SELECT date(completed_at) as day, COUNT(*) as lessons
       FROM lesson_progress
       WHERE user_id = ? AND status = 'completed' AND completed_at IS NOT NULL AND completed_at >= datetime('now', '-6 days')
       GROUP BY date(completed_at)`
    )
    .all(userId) as Array<{ day: string; lessons: number }>;
  const lessonDayMap = new Map(lessonDayRows.map((r) => [r.day, Number(r.lessons)]));

  const weeklyTrend: Array<{ day: string; label: string; minutes: number; lessonsCompleted: number }> = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(Date.now() - i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const sess = sessionDayMap.get(iso);
    weeklyTrend.push({
      day: iso,
      label,
      minutes: sess ? Math.round(Number(sess.secs) / 60) : 0,
      lessonsCompleted: lessonDayMap.get(iso) || 0,
    });
  }

  // Real topic breakdown joined with published lessons & challenges
  const lessonTotalsByTopic = db
    .prepare('SELECT topic_category, COUNT(*) as total FROM lessons WHERE is_published = 1 GROUP BY topic_category')
    .all() as Array<{ topic_category: string; total: number }>;
  const completedByTopic = db
    .prepare(
      `SELECT l.topic_category, COUNT(*) as done
       FROM lesson_progress lp
       JOIN lessons l ON l.id = lp.lesson_id
       WHERE lp.user_id = ? AND lp.status = 'completed'
       GROUP BY l.topic_category`
    )
    .all(userId) as Array<{ topic_category: string; done: number }>;

  const completedMap = new Map(completedByTopic.map((r) => [r.topic_category, Number(r.done)]));
  const totalMap = new Map(lessonTotalsByTopic.map((r) => [r.topic_category, Number(r.total)]));
  const analyticsMap = new Map(topicRows.map((r) => [r.topic_category, r]));

  const allTopicKeys = Array.from(
    new Set([
      ...topicRows.map((t) => t.topic_category),
      ...lessonTotalsByTopic.map((l) => l.topic_category).slice(0, 6),
    ])
  );

  const topicDetails = allTopicKeys.map((cat) => {
    const stat = analyticsMap.get(cat);
    const totalInCat = totalMap.get(cat) || 0;
    const doneInCat = Math.max(completedMap.get(cat) || 0, stat?.lessons_completed || 0);
    const completionPct = totalInCat > 0 ? Math.min(100, Math.round((doneInCat / totalInCat) * 100)) : 0;

    const matchingLessons = db
      .prepare(
        `SELECT l.slug, l.title,
                CASE WHEN lp.status = 'completed' THEN 1 ELSE 0 END as is_completed
         FROM lessons l
         LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
         WHERE l.is_published = 1 AND l.topic_category = ?
         ORDER BY is_completed ASC, l.order_index ASC
         LIMIT 3`
      )
      .all(userId, cat) as Array<{ slug: string; title: string; is_completed: number }>;

    const matchingChallenges = db
      .prepare(
        `SELECT c.slug, c.title, c.difficulty, c.challenge_type
         FROM coding_challenges c
         WHERE c.topic_category = ?
         ORDER BY c.order_index ASC
         LIMIT 3`
      )
      .all(cat) as Array<{ slug: string; title: string; difficulty: string; challenge_type: string }>;

    return {
      topic_category: cat,
      mastery_score: Math.round(stat?.mastery_score || 0),
      quiz_accuracy: Math.round((stat?.quiz_accuracy || 0) * 10) / 10,
      quizzes_attempted: stat?.quizzes_attempted || 0,
      challenges_solved: stat?.challenges_solved || 0,
      bugs_fixed: stat?.bugs_fixed || 0,
      lessons_completed: doneInCat,
      total_lessons: totalInCat,
      completion_pct: completionPct,
      recommendedLessons: matchingLessons.map((l) => ({
        slug: l.slug,
        title: l.title,
        completed: Boolean(l.is_completed),
      })),
      recommendedChallenges: matchingChallenges,
    };
  });

  const strongTopics = topicRows.filter((t) => t.mastery_score >= 60).map((t) => t.topic_category);
  const weakTopics = topicRows.filter((t) => t.mastery_score < 60).map((t) => t.topic_category);
  // Also surface unstarted core topics if student has few weak topics
  const actionableWeak =
    weakTopics.length > 0
      ? weakTopics
      : topicDetails
          .filter((t) => t.mastery_score < 60)
          .slice(0, 3)
          .map((t) => t.topic_category);

  let recommendation = 'Start completing Beginner Python lessons and targeted practice sessions so Learning DNA can analyze your strengths and gaps.';
  if (topicRows.length > 0) {
    if (strongTopics.length > 0 && weakTopics.length > 0) {
      recommendation = `You are strong in ${strongTopics.slice(0, 2).join(' and ')}, but you need more practice with ${weakTopics.slice(0, 2).join(' and ')}.`;
    } else if (strongTopics.length > 0) {
      recommendation = `Great consistency! You show strong mastery in ${strongTopics.slice(0, 3).join(', ')}. Ready to tackle Intermediate or Advanced challenges.`;
    } else {
      recommendation = `Keep practicing ${weakTopics.slice(0, 2).join(' and ')} with targeted practice sessions and Bug Detective mysteries to build mastery.`;
    }
  }

  const recommendations: Array<{
    id: string;
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'growth';
    topicCategory: string;
    primaryAction: { label: string; kind: 'practice' | 'lesson' | 'challenge' | 'bugs'; target?: string };
    secondaryAction?: { label: string; kind: 'lesson' | 'challenge' | 'bugs'; target?: string };
  }> = [];

  for (const wt of actionableWeak.slice(0, 2)) {
    const det = topicDetails.find((d) => d.topic_category === wt);
    const nextLesson = det?.recommendedLessons.find((l) => !l.completed) || det?.recommendedLessons[0];
    recommendations.push({
      id: `weak-${wt}`,
      title: `Strengthen ${wt.replace(/_/g, ' ')}`,
      description: det
        ? `Current mastery: ${det.mastery_score}% • Completion: ${det.completion_pct}% • Quiz accuracy: ${det.quiz_accuracy}%. Practice targeted questions to boost this skill.`
        : `Build hands-on mastery in ${wt.replace(/_/g, ' ')} through targeted exercises.`,
      priority: 'high',
      topicCategory: wt,
      primaryAction: { label: 'Start Practice Session', kind: 'practice', target: wt },
      secondaryAction: nextLesson
        ? { label: `Open Lesson: ${nextLesson.title}`, kind: 'lesson', target: nextLesson.slug }
        : det?.recommendedChallenges[0]
          ? { label: `Try Challenge`, kind: 'challenge', target: det.recommendedChallenges[0].slug }
          : undefined,
    });
  }

  if (bugsFixed < 4) {
    recommendations.push({
      id: 'rec-debugging',
      title: 'Sharpen Code Debugging Accuracy',
      description: `You have solved ${bugsFixed} Bug Detective mysteries. Diagnosing SyntaxError, RuntimeError, and Logical bugs improves problem-solving speed.`,
      priority: 'medium',
      topicCategory: 'debugging',
      primaryAction: { label: 'Investigate Bug Mysteries', kind: 'bugs' },
    });
  }

  if (strongTopics.length > 0) {
    const topStrong = strongTopics[0];
    const det = topicDetails.find((d) => d.topic_category === topStrong);
    recommendations.push({
      id: `grow-${topStrong}`,
      title: `Level Up ${topStrong.replace(/_/g, ' ')}`,
      description: `Strongest area at ${det?.mastery_score ?? 70}% mastery. Challenge yourself with mixed Coding Challenges to lock in fluency.`,
      priority: 'growth',
      topicCategory: topStrong,
      primaryAction: { label: 'Practice Coding Challenges', kind: 'challenge' },
    });
  }

  return {
    topics: topicRows,
    topicDetails,
    weeklyTrend,
    accuracyHistory: recentAttempts.slice(-8).map((a, i) => ({
      attempt: `#${i + 1}`,
      title: a.title,
      percentage: Math.round(Number(a.percentage) * 10) / 10,
      date: a.created_at,
    })),
    summary: {
      quizAttempts: quizAgg.attempts,
      quizAccuracy: quizAgg.avg_acc ? Math.round(quizAgg.avg_acc * 10) / 10 : 0,
      accuracyDelta,
      challengeSubmissions: challengeAgg.total,
      challengesPassed: challengeAgg.passed ?? 0,
      bugsFixed,
      projectsCompleted,
      totalStudySeconds: Number(studyProfile?.total_study_seconds || 0),
      completedLessons,
      totalLessons,
      activeDays,
      lessonsPerActiveDay,
      currentStreak: streak?.current_streak ?? 0,
      longestStreak: streak?.longest_streak ?? 0,
    },
    strongTopics,
    weakTopics,
    recommendation,
    recommendations,
  };
}

toolsRouter.get('/analytics/dna', requireAuth, (req: AuthRequest, res) => {
  res.json(buildDnaPayload(req.user!.id));
});

toolsRouter.post('/analytics/dna/practice/start', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const topicCategory = String((req.body as { topicCategory?: string }).topicCategory || 'basics').trim() || 'basics';

  const existingStat = db
    .prepare('SELECT mastery_score FROM learning_analytics WHERE user_id = ? AND topic_category = ?')
    .get(userId, topicCategory) as { mastery_score?: number } | undefined;

  // 1. Fetch real quiz_questions linked to lessons matching this topic_category
  const topicLessonQuestions = db
    .prepare(
      `SELECT qq.id, qq.prompt, qq.code_snippet, qq.options, l.topic_category
       FROM quiz_questions qq
       JOIN quizzes q ON q.id = qq.quiz_id
       JOIN lessons l ON l.id = q.lesson_id
       WHERE l.topic_category = ?
       ORDER BY RANDOM()
       LIMIT 4`
    )
    .all(topicCategory) as Array<{
    id: string;
    prompt: string;
    code_snippet: string;
    options: string;
    topic_category: string;
  }>;

  const pickedIds = new Set<string>();
  const questions: Array<{
    id: string;
    source: 'quiz_question' | 'challenge';
    prompt: string;
    codeSnippet: string;
    options: string[];
    topicCategory: string;
  }> = [];

  for (const row of topicLessonQuestions) {
    pickedIds.add(`qq:${row.id}`);
    questions.push({
      id: row.id,
      source: 'quiz_question',
      prompt: row.prompt,
      codeSnippet: row.code_snippet || '',
      options: JSON.parse(String(row.options || '[]')),
      topicCategory: row.topic_category,
    });
  }

  // 2. Supplement with matching non-write_code challenges for this topic
  if (questions.length < 5) {
    const chQuestions = db
      .prepare(
        `SELECT id, description, options, topic_category
         FROM coding_challenges
         WHERE topic_category = ? AND challenge_type IN ('mcq', 'output_prediction', 'find_error')
         ORDER BY RANDOM()
         LIMIT ?`
      )
      .all(topicCategory, 5 - questions.length) as Array<{
      id: string;
      description: string;
      options: string;
      topic_category: string;
    }>;

    for (const ch of chQuestions) {
      if (pickedIds.has(`ch:${ch.id}`)) continue;
      pickedIds.add(`ch:${ch.id}`);
      questions.push({
        id: ch.id,
        source: 'challenge',
        prompt: ch.description,
        codeSnippet: '',
        options: JSON.parse(String(ch.options || '[]')),
        topicCategory: ch.topic_category,
      });
    }
  }

  // 3. If a topic still has fewer than 3 questions, supplement with beginner quiz_questions
  if (questions.length < 3) {
    const fallbackQs = db
      .prepare(
        `SELECT qq.id, qq.prompt, qq.code_snippet, qq.options, COALESCE(l.topic_category, 'basics') as topic_category
         FROM quiz_questions qq
         JOIN quizzes q ON q.id = qq.quiz_id
         LEFT JOIN lessons l ON l.id = q.lesson_id
         ORDER BY RANDOM()
         LIMIT 6`
      )
      .all() as Array<{
      id: string;
      prompt: string;
      code_snippet: string;
      options: string;
      topic_category: string;
    }>;

    for (const row of fallbackQs) {
      if (questions.length >= 4) break;
      if (pickedIds.has(`qq:${row.id}`)) continue;
      pickedIds.add(`qq:${row.id}`);
      questions.push({
        id: row.id,
        source: 'quiz_question',
        prompt: row.prompt,
        codeSnippet: row.code_snippet || '',
        options: JSON.parse(String(row.options || '[]')),
        topicCategory: row.topic_category,
      });
    }
  }

  res.json({
    sessionTitle: `Targeted Practice: ${topicCategory.replace(/_/g, ' ')}`,
    topicCategory,
    priorMastery: Math.round(existingStat?.mastery_score || 0),
    questions,
  });
});

toolsRouter.post('/analytics/dna/practice/submit', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { topicCategory, answers, timeTakenSeconds } = req.body as {
    topicCategory?: string;
    answers?: Array<{ id: string; source: 'quiz_question' | 'challenge'; selectedOptionIndex: number }>;
    timeTakenSeconds?: number;
  };

  if (!topicCategory || !Array.isArray(answers) || answers.length === 0) {
    res.status(400).json({ error: 'Practice answers and topicCategory are required.' });
    return;
  }

  const priorRow = db
    .prepare('SELECT mastery_score FROM learning_analytics WHERE user_id = ? AND topic_category = ?')
    .get(userId, topicCategory) as { mastery_score?: number } | undefined;
  const priorMastery = Math.round(priorRow?.mastery_score || 0);

  let score = 0;
  const breakdown: Array<{
    id: string;
    prompt: string;
    isCorrect: boolean;
    correctOptionIndex: number;
    explanation: string;
  }> = [];

  for (const ans of answers) {
    if (ans.source === 'challenge') {
      const ch = db
        .prepare('SELECT description, correct_option_index, explanation FROM coding_challenges WHERE id = ?')
        .get(ans.id) as { description: string; correct_option_index: number | null; explanation: string } | undefined;
      if (!ch || ch.correct_option_index === null) continue;
      const isCorrect = Number(ans.selectedOptionIndex) === Number(ch.correct_option_index);
      if (isCorrect) score += 1;
      breakdown.push({
        id: ans.id,
        prompt: ch.description,
        isCorrect,
        correctOptionIndex: Number(ch.correct_option_index),
        explanation: ch.explanation,
      });
    } else {
      const qq = db
        .prepare('SELECT prompt, correct_option_index, explanation FROM quiz_questions WHERE id = ?')
        .get(ans.id) as { prompt: string; correct_option_index: number; explanation: string } | undefined;
      if (!qq) continue;
      const isCorrect = Number(ans.selectedOptionIndex) === Number(qq.correct_option_index);
      if (isCorrect) score += 1;
      breakdown.push({
        id: ans.id,
        prompt: qq.prompt,
        isCorrect,
        correctOptionIndex: Number(qq.correct_option_index),
        explanation: qq.explanation,
      });
    }
  }

  const totalQuestions = breakdown.length;
  if (totalQuestions === 0) {
    res.status(400).json({ error: 'No valid practice questions submitted.' });
    return;
  }

  const percentage = Math.round((score / totalQuestions) * 100);
  updateTopicAnalytics(userId, topicCategory, {
    quizAccuracy: percentage,
    challengesSolved: score > 0 ? 1 : 0,
  });

  const boundedSecs = Math.max(10, Math.min(900, Math.round(Number(timeTakenSeconds) || 45)));
  db.prepare('INSERT INTO learning_sessions (id, user_id, page_path, topic_category, duration_seconds) VALUES (?, ?, ?, ?, ?)').run(
    uuid(),
    userId,
    '/learning-dna',
    topicCategory.slice(0, 40),
    boundedSecs
  );
  db.prepare('UPDATE profiles SET total_study_seconds = COALESCE(total_study_seconds, 0) + ? WHERE id = ?').run(
    boundedSecs,
    userId
  );

  const xpAwarded = score * 10;
  if (xpAwarded > 0) {
    awardXp(userId, xpAwarded);
  }
  recordDailyActivity(userId);
  evaluateAndUnlockAchievements(userId);

  const updatedRow = db
    .prepare('SELECT mastery_score FROM learning_analytics WHERE user_id = ? AND topic_category = ?')
    .get(userId, topicCategory) as { mastery_score?: number } | undefined;
  const updatedMastery = Math.round(updatedRow?.mastery_score || 0);

  res.json({
    score,
    totalQuestions,
    percentage,
    priorMastery,
    updatedMastery,
    masteryDelta: updatedMastery - priorMastery,
    xpAwarded,
    breakdown,
  });
});

// ==================== PROJECTS ====================
toolsRouter.get('/projects', requireAuth, (req: AuthRequest, res) => {
  const projects = db
    .prepare(
      "SELECT * FROM projects ORDER BY CASE level WHEN 'beginner' THEN 1 WHEN 'intermediate' THEN 2 WHEN 'advanced' THEN 3 ELSE 4 END, title ASC"
    )
    .all() as Array<Record<string, unknown>>;

  const subs = db
    .prepare('SELECT * FROM project_submissions WHERE user_id = ?')
    .all(req.user!.id) as Array<Record<string, unknown>>;
  const subMap = new Map(subs.map((s) => [String(s.project_id), s]));

  const levelProgress: Record<string, { verified: number; total: number; required: number }> = {
    beginner: { verified: 0, total: 0, required: 5 },
    intermediate: { verified: 0, total: 0, required: 5 },
    advanced: { verified: 0, total: 0, required: 5 },
    libraries: { verified: 0, total: 0, required: 5 },
  };
  for (const p of projects) {
    const lvl = String(p.level);
    if (!levelProgress[lvl]) levelProgress[lvl] = { verified: 0, total: 0, required: 5 };
    levelProgress[lvl].total += 1;
    const sub = subMap.get(String(p.id));
    if (sub && Number(sub.verified) === 1 && sub.status === 'completed') {
      levelProgress[lvl].verified += 1;
    }
  }

  res.json({
    projects: projects.map((p) => {
      const sub = subMap.get(String(p.id));
      const rawTests = JSON.parse(String(p.test_cases || '[]')) as Array<{ label?: string }>;
      const reqs = JSON.parse(String(p.requirements || '[]')) as string[];
      const objs = JSON.parse(String(p.learning_objectives || '[]')) as string[];
      const instrs = JSON.parse(String(p.instructions || '[]')) as string[];
      const criteria = JSON.parse(String(p.evaluation_criteria || '[]')) as string[];
      const testLabels = rawTests.map((t, i) => t.label || `Test Case ${i + 1}`);
      const levelStr = String(p.level || 'beginner');
      const topicText = objs.length > 0 ? objs.join(', ') : 'Python Core';

      const milestones = [
        {
          title: 'Milestone 1: Review Spec & Starter Blueprint',
          detail: instrs[0] || `Inspect starter signatures and map expected inputs for ${p.title}.`,
        },
        {
          title: 'Milestone 2: Implement Core Logic & Data Structures',
          detail: instrs[1] || reqs[0] || `Build the primary functions using ${topicText}.`,
        },
        {
          title: 'Milestone 3: Handle Edge Cases & Input Validation',
          detail: instrs[2] || reqs[1] || 'Guard against invalid inputs, empty collections, and boundary values.',
        },
        {
          title: 'Milestone 4: Verify Behavior & Pass Automated Tests',
          detail: `Run sample cases and pass all ${testLabels.length || 1} automated verification check(s).`,
        },
      ];

      return {
        ...p,
        requirements: reqs,
        learning_objectives: objs,
        instructions: instrs,
        hints: JSON.parse(String(p.hints || '[]')),
        evaluation_criteria: criteria,
        test_case_labels: testLabels,
        real_world_purpose: `Used in real ${levelStr === 'libraries' ? 'data & engineering pipelines' : `${levelStr} software workflows`} to build reliable tools applying ${topicText}.`,
        problem_statement: `${String(p.overview)} Your implementation must satisfy ${reqs.length} core requirement(s) and pass ${testLabels.length || 1} automated verification test(s) without relying on hardcoded outputs.`,
        milestones,
        submission: sub
          ? {
              ...sub,
              verified: Boolean(sub.verified),
              test_results: JSON.parse(String(sub.test_results || '[]')),
            }
          : null,
      };
    }),
    levelProgress,
  });
});

toolsRouter.post('/projects/:id/submit', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { code, notes, requestAiFeedback } = req.body as {
    code?: string;
    notes?: string;
    requestAiFeedback?: boolean;
  };
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
  if (!project) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  if (!code || code.trim().length < 20) {
    res.status(400).json({ error: 'Please implement your Python project solution before submitting.' });
    return;
  }

  const starterCode = String(project.starter_code || '').trim();
  const isStarterUnmodified = starterCode.length > 0 && code.trim() === starterCode;

  const projectTests = JSON.parse(String(project.test_cases || '[]')) as Array<{ label: string; assertCode: string }>;
  let testRun: { allPassed: boolean; stdout: string; stderr: string; results: Array<{ label: string; passed: boolean; error?: string }> };
  try {
    testRun = await runProjectTests(code, projectTests);
  } catch (err) {
    if (err instanceof SandboxUnavailableError) {
      res.status(err.statusCode).json({ error: err.message, sandboxUnavailable: true });
      return;
    }
    res.status(500).json({ error: 'Python execution verification failed.' });
    return;
  }

  const verified = testRun.allPassed && !isStarterUnmodified;
  let aiFeedback = '';
  let aiStatusNote = '';
  if (verified && requestAiFeedback) {
    try {
      const fb = await generateTutorReply({
        language: 'en',
        mode: 'project',
        contextCode: code,
        messages: [
          {
            role: 'user',
            content: `Review my Python project submission for "${project.title}" (${project.overview}). Give 3 concise strengths/improvements.`,
          },
        ],
      });
      aiFeedback = fb.reply;
    } catch (err) {
      if (err instanceof AIConfigurationError) {
        aiStatusNote = err.message;
      }
    }
  }

  const existing = db
    .prepare('SELECT id, status, verified, attempts_count FROM project_submissions WHERE user_id = ? AND project_id = ?')
    .get(userId, String(project.id)) as { id: string; status: string; verified: number; attempts_count?: number } | undefined;

  const firstVerified = verified && (!existing || existing.verified !== 1);
  const status = verified ? 'completed' : 'in_progress';
  const passedCount = testRun.results.filter((r) => r.passed).length;
  const score = testRun.results.length > 0 ? Math.round((passedCount / testRun.results.length) * 100) : verified ? 100 : 0;
  const stderrText = isStarterUnmodified
    ? 'Starter template has not been implemented yet. Fill in the # TODO sections before submitting.'
    : testRun.stderr;

  if (!existing) {
    db.prepare(`
      INSERT INTO project_submissions (id, user_id, project_id, submitted_code, notes, status, verified, test_results, stdout, stderr, ai_feedback, score, attempts_count, submitted_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
    `).run(
      uuid(),
      userId,
      String(project.id),
      code,
      notes || '',
      status,
      verified ? 1 : 0,
      JSON.stringify(testRun.results),
      testRun.stdout,
      stderrText,
      aiFeedback,
      score
    );
  } else {
    db.prepare(`
      UPDATE project_submissions
      SET submitted_code = ?, notes = ?, status = ?, verified = ?, test_results = ?, stdout = ?, stderr = ?,
          ai_feedback = COALESCE(NULLIF(?, ''), ai_feedback), score = ?,
          attempts_count = COALESCE(attempts_count, 0) + 1,
          submitted_at = datetime('now'),
          updated_at = datetime('now')
      WHERE id = ?
    `).run(
      code,
      notes || '',
      status,
      verified ? 1 : 0,
      JSON.stringify(testRun.results),
      testRun.stdout,
      stderrText,
      aiFeedback,
      score,
      existing.id
    );
  }

  let xpAwarded = 0;
  let certificateIssued: { issued: boolean; certificateCode?: string } = { issued: false };
  if (firstVerified) {
    xpAwarded = Number(project.xp_reward);
    awardXp(userId, xpAwarded);
    updateTopicAnalytics(userId, 'projects', { challengesSolved: 1 });
  }
  if (verified) {
    if (String(project.level) === 'libraries') {
      certificateIssued = checkAndIssueLibrariesCertificate(userId);
    } else {
      const courseRow = db.prepare('SELECT id FROM courses WHERE level = ? LIMIT 1').get(String(project.level)) as
        | { id: string }
        | undefined;
      if (courseRow) {
        certificateIssued = checkAndIssueCourseCertificate(userId, courseRow.id);
      }
    }
  }
  recordDailyActivity(userId);
  const { unlocked } = evaluateAndUnlockAchievements(userId);
  const submission = db.prepare('SELECT * FROM project_submissions WHERE user_id = ? AND project_id = ?').get(userId, String(project.id)) as Record<string, unknown>;

  res.json({
    verified,
    stdout: testRun.stdout,
    stderr: stderrText,
    testResults: testRun.results,
    submission: {
      ...submission,
      verified: Boolean(submission.verified),
      test_results: JSON.parse(String(submission.test_results || '[]')),
    },
    xpAwarded,
    aiStatusNote,
    certificateIssued,
    newlyUnlockedAchievements: unlocked,
  });
});

// ==================== MASCOTS, ACHIEVEMENTS, CERTIFICATES, NOTIFICATIONS ====================
toolsRouter.get('/mascots', requireAuth, (req: AuthRequest, res) => {
  evaluateAndUnlockAchievements(req.user!.id);
  const mascots = db
    .prepare(
      `SELECT m.*, um.unlocked_at
       FROM mascots m
       LEFT JOIN user_mascots um ON um.mascot_id = m.id AND um.user_id = ?
       ORDER BY m.order_index ASC`
    )
    .all(req.user!.id) as Array<Record<string, unknown>>;
  const profile = db.prepare('SELECT active_mascot FROM profiles WHERE id = ?').get(req.user!.id) as
    | { active_mascot?: string }
    | undefined;
  res.json({
    activeMascot: profile?.active_mascot || 'default',
    mascots: mascots.map((m) => ({ ...m, unlocked: Boolean(m.unlocked_at) || m.slug === 'default' })),
  });
});

toolsRouter.post('/mascots/select', requireAuth, (req: AuthRequest, res) => {
  const { slug } = req.body as { slug?: string };
  if (!slug) {
    res.status(400).json({ error: 'Mascot slug is required.' });
    return;
  }
  const mascot = db.prepare('SELECT id, slug, name FROM mascots WHERE slug = ?').get(slug) as
    | { id: string; slug: string; name: string }
    | undefined;
  if (!mascot) {
    res.status(404).json({ error: 'Mascot not found.' });
    return;
  }
  if (mascot.slug !== 'default') {
    const owned = db
      .prepare('SELECT id FROM user_mascots WHERE user_id = ? AND mascot_id = ?')
      .get(req.user!.id, mascot.id);
    if (!owned) {
      res.status(403).json({ error: `Unlock "${mascot.name}" first before equipping it.` });
      return;
    }
  }
  db.prepare("UPDATE profiles SET active_mascot = ?, updated_at = datetime('now') WHERE id = ?").run(
    mascot.slug,
    req.user!.id
  );
  res.json({ ok: true, activeMascot: mascot.slug, name: mascot.name });
});

toolsRouter.get('/achievements', requireAuth, (req: AuthRequest, res) => {
  const list = db
    .prepare(
      `SELECT a.*, ua.unlocked_at
       FROM achievements a
       LEFT JOIN user_achievements ua ON ua.achievement_id = a.id AND ua.user_id = ?
       ORDER BY a.criteria_value ASC`
    )
    .all(req.user!.id);
  res.json({ achievements: list });
});

toolsRouter.get('/certificates', requireAuth, (req: AuthRequest, res) => {
  const certs = db
    .prepare('SELECT * FROM certificates WHERE user_id = ? ORDER BY issued_at DESC')
    .all(req.user!.id);
  const courses = db.prepare('SELECT id FROM courses ORDER BY order_index ASC').all() as Array<{ id: string }>;
  const eligibility = [
    ...courses.map((c) => getCourseCertificateEligibility(req.user!.id, c.id)).filter(Boolean),
    getLibrariesCertificateEligibility(req.user!.id),
  ];
  res.json({ certificates: certs, eligibility });
});

toolsRouter.get('/certificates/verify/:code', (req, res) => {
  const cert = db
    .prepare('SELECT certificate_code, recipient_name, course_title, level, completion_percentage, issued_at FROM certificates WHERE certificate_code = ?')
    .get(String(req.params.code));
  if (!cert) {
    res.status(404).json({ valid: false, error: 'Certificate ID not found.' });
    return;
  }
  res.json({ valid: true, certificate: cert });
});

toolsRouter.get('/notifications', requireAuth, (req: AuthRequest, res) => {
  const notifications = db
    .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(req.user!.id);
  res.json({
    notifications: notifications.map((n: Record<string, unknown>) => ({ ...n, is_read: Boolean(n.is_read) })),
  });
});

toolsRouter.patch('/notifications/:id/read', requireAuth, (req: AuthRequest, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(String(req.params.id), req.user!.id);
  res.json({ ok: true });
});

toolsRouter.post('/notifications/read-all', requireAuth, (req: AuthRequest, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user!.id);
  res.json({ ok: true });
});

// ==================== COMMUNITY FEED (AUTHENTICATED PYTHON LEARNERS) ====================
toolsRouter.get('/community', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const leaderboard = db
    .prepare(
      `SELECT p.id, p.username, p.full_name, p.avatar_frame, p.active_mascot, ux.total_xp, ux.current_level, ux.level_title,
              COALESCE(ls.current_streak, 0) as current_streak,
              p.show_streak_public
       FROM profiles p
       JOIN user_xp ux ON ux.user_id = p.id
       LEFT JOIN learning_streaks ls ON ls.user_id = p.id
       WHERE p.role = 'student' AND COALESCE(p.privacy_public, 1) = 1
       ORDER BY ux.total_xp DESC LIMIT 15`
    )
    .all() as Array<Record<string, unknown>>;

  const recentWins = db
    .prepare(
      `SELECT p.username, a.title as achievement_title, ua.unlocked_at
       FROM user_achievements ua
       JOIN profiles p ON p.id = ua.user_id
       JOIN achievements a ON a.id = ua.achievement_id
       WHERE COALESCE(p.privacy_public, 1) = 1 AND COALESCE(p.show_achievements_public, 1) = 1
       ORDER BY ua.unlocked_at DESC LIMIT 10`
    )
    .all();

  const postsRaw = db
    .prepare(
      `SELECT cp.id, cp.user_id, cp.title, cp.content, cp.code_snippet, cp.likes_count, cp.created_at,
              p.username, p.full_name, p.active_mascot, p.avatar_url
       FROM community_posts cp
       JOIN profiles p ON p.id = cp.user_id
       ORDER BY cp.created_at DESC LIMIT 30`
    )
    .all() as Array<Record<string, unknown>>;

  const likedPostIds = new Set(
    (
      db.prepare('SELECT post_id FROM community_likes WHERE user_id = ?').all(userId) as Array<{ post_id: string }>
    ).map((r) => r.post_id)
  );

  const followingIds = (
    db.prepare('SELECT following_id FROM community_follows WHERE follower_id = ?').all(userId) as Array<{
      following_id: string;
    }>
  ).map((r) => r.following_id);

  const commentsStmt = db.prepare(
    `SELECT cc.id, cc.post_id, cc.user_id, cc.content, cc.created_at, p.username, p.full_name
     FROM community_comments cc
     JOIN profiles p ON p.id = cc.user_id
     WHERE cc.post_id = ?
     ORDER BY cc.created_at ASC`
  );

  const posts = postsRaw.map((post) => {
    const comments = commentsStmt.all(String(post.id));
    const countRow = db
      .prepare('SELECT COUNT(*) as c FROM community_likes WHERE post_id = ?')
      .get(String(post.id)) as { c: number };
    return {
      ...post,
      likes_count: countRow.c,
      likedByMe: likedPostIds.has(String(post.id)),
      comments,
    };
  });

  res.json({
    leaderboard: leaderboard.map((row) => ({
      ...row,
      current_streak: row.show_streak_public ? row.current_streak : null,
    })),
    recentWins,
    posts,
    followingIds,
  });
});

toolsRouter.post('/community/posts', requireAuth, (req: AuthRequest, res) => {
  const { title, content, codeSnippet } = req.body as {
    title?: string;
    content?: string;
    codeSnippet?: string;
  };
  if (!title || !title.trim() || !content || !content.trim()) {
    res.status(400).json({ error: 'Post title and message are required.' });
    return;
  }
  const id = uuid();
  db.prepare(
    'INSERT INTO community_posts (id, user_id, title, content, code_snippet) VALUES (?, ?, ?, ?, ?)'
  ).run(id, req.user!.id, title.trim().slice(0, 120), content.trim().slice(0, 2000), (codeSnippet || '').slice(0, 4000));
  recordDailyActivity(req.user!.id);
  const created = db
    .prepare(
      `SELECT cp.*, p.username, p.full_name, p.active_mascot, p.avatar_url
       FROM community_posts cp JOIN profiles p ON p.id = cp.user_id WHERE cp.id = ?`
    )
    .get(id) as Record<string, unknown>;
  res.status(201).json({ post: { ...created, likedByMe: false, comments: [] } });
});

toolsRouter.post('/community/posts/:id/like', requireAuth, (req: AuthRequest, res) => {
  const postId = String(req.params.id);
  const userId = req.user!.id;
  const existing = db
    .prepare('SELECT id FROM community_likes WHERE post_id = ? AND user_id = ?')
    .get(postId, userId) as { id: string } | undefined;

  let liked = false;
  if (existing) {
    db.prepare('DELETE FROM community_likes WHERE id = ?').run(existing.id);
  } else {
    db.prepare('INSERT INTO community_likes (id, post_id, user_id) VALUES (?, ?, ?)').run(uuid(), postId, userId);
    liked = true;
  }
  const count = (db.prepare('SELECT COUNT(*) as c FROM community_likes WHERE post_id = ?').get(postId) as { c: number }).c;
  db.prepare('UPDATE community_posts SET likes_count = ? WHERE id = ?').run(count, postId);
  res.json({ liked, likesCount: count });
});

toolsRouter.post('/community/posts/:id/comments', requireAuth, (req: AuthRequest, res) => {
  const postId = String(req.params.id);
  const { content } = req.body as { content?: string };
  if (!content || !content.trim()) {
    res.status(400).json({ error: 'Comment text cannot be empty.' });
    return;
  }
  const post = db.prepare('SELECT id, user_id, title FROM community_posts WHERE id = ?').get(postId) as
    | { id: string; user_id: string; title: string }
    | undefined;
  if (!post) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }

  const commentId = uuid();
  db.prepare('INSERT INTO community_comments (id, post_id, user_id, content) VALUES (?, ?, ?, ?)').run(
    commentId,
    postId,
    req.user!.id,
    content.trim().slice(0, 800)
  );

  if (post.user_id !== req.user!.id) {
    const targetPref = db.prepare('SELECT notify_community FROM profiles WHERE id = ?').get(post.user_id) as
      | { notify_community?: number }
      | undefined;
    if (!targetPref || targetPref.notify_community !== 0) {
      addNotification(
        post.user_id,
        'New Community Comment',
        `@${req.user!.username} commented on "${post.title}".`,
        'info',
        '/community'
      );
    }
  }

  const comment = db
    .prepare(
      `SELECT cc.*, p.username, p.full_name
       FROM community_comments cc JOIN profiles p ON p.id = cc.user_id WHERE cc.id = ?`
    )
    .get(commentId);
  res.status(201).json({ comment });
});

toolsRouter.delete('/community/posts/:id', requireAuth, (req: AuthRequest, res) => {
  const postId = String(req.params.id);
  const post = db.prepare('SELECT id, user_id FROM community_posts WHERE id = ?').get(postId) as
    | { id: string; user_id: string }
    | undefined;
  if (!post) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  if (post.user_id !== req.user!.id && req.user!.role !== 'admin') {
    res.status(403).json({ error: 'Only the post author or an administrator can delete this post.' });
    return;
  }
  db.prepare('DELETE FROM community_posts WHERE id = ?').run(postId);
  res.json({ ok: true });
});

toolsRouter.post('/community/follow/:userId', requireAuth, (req: AuthRequest, res) => {
  const targetId = String(req.params.userId);
  if (targetId === req.user!.id) {
    res.status(400).json({ error: 'You cannot follow your own profile.' });
    return;
  }
  const existing = db
    .prepare('SELECT id FROM community_follows WHERE follower_id = ? AND following_id = ?')
    .get(req.user!.id, targetId) as { id: string } | undefined;

  let following = false;
  if (existing) {
    db.prepare('DELETE FROM community_follows WHERE id = ?').run(existing.id);
  } else {
    db.prepare('INSERT INTO community_follows (id, follower_id, following_id) VALUES (?, ?, ?)').run(
      uuid(),
      req.user!.id,
      targetId
    );
    following = true;
  }
  res.json({ following });
});

toolsRouter.get('/community/users', requireAuth, (req: AuthRequest, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const like = `%${q}%`;
  const users = db
    .prepare(
      `SELECT p.id, p.username, p.full_name, p.bio, p.active_mascot, p.avatar_frame, ux.total_xp, ux.current_level, ux.level_title
       FROM profiles p
       LEFT JOIN user_xp ux ON ux.user_id = p.id
       WHERE p.role = 'student' AND COALESCE(p.privacy_public, 1) = 1
         AND (LOWER(p.username) LIKE ? OR LOWER(p.full_name) LIKE ?)
       ORDER BY COALESCE(ux.total_xp, 0) DESC LIMIT 20`
    )
    .all(like, like);
  res.json({ users });
});

toolsRouter.get('/community/users/:username', requireAuth, (req: AuthRequest, res) => {
  const username = String(req.params.username).trim().toLowerCase();
  const profile = db
    .prepare(
      `SELECT p.id, p.username, p.full_name, p.bio, p.avatar_url, p.avatar_frame, p.active_mascot,
              p.skill_level, p.privacy_public, p.show_achievements_public, p.show_streak_public,
              COALESCE(ux.total_xp, 0) as total_xp, COALESCE(ux.current_level, 1) as current_level,
              COALESCE(ux.level_title, 'Seedling Coder') as level_title,
              COALESCE(ls.current_streak, 0) as current_streak
       FROM profiles p
       LEFT JOIN user_xp ux ON ux.user_id = p.id
       LEFT JOIN learning_streaks ls ON ls.user_id = p.id
       WHERE LOWER(p.username) = ?`
    )
    .get(username) as Record<string, unknown> | undefined;

  if (!profile) {
    res.status(404).json({ error: 'Student profile not found.' });
    return;
  }

  const isSelfOrAdmin = String(profile.id) === req.user!.id || req.user!.role === 'admin';
  if (!profile.privacy_public && !isSelfOrAdmin) {
    res.json({
      privateProfile: true,
      username: profile.username,
      full_name: profile.full_name,
    });
    return;
  }

  const achievements =
    profile.show_achievements_public || isSelfOrAdmin
      ? db
          .prepare(
            `SELECT a.title, a.color, ua.unlocked_at
             FROM user_achievements ua JOIN achievements a ON a.id = ua.achievement_id
             WHERE ua.user_id = ? ORDER BY ua.unlocked_at DESC`
          )
          .all(String(profile.id))
      : [];

  const isFollowing = Boolean(
    db
      .prepare('SELECT id FROM community_follows WHERE follower_id = ? AND following_id = ?')
      .get(req.user!.id, String(profile.id))
  );

  const followersCount = (
    db.prepare('SELECT COUNT(*) as c FROM community_follows WHERE following_id = ?').get(String(profile.id)) as {
      c: number;
    }
  ).c;

  res.json({
    privateProfile: false,
    profile: {
      id: profile.id,
      username: profile.username,
      full_name: profile.full_name,
      bio: profile.bio,
      avatar_url: profile.avatar_url,
      avatar_frame: profile.avatar_frame,
      active_mascot: profile.active_mascot,
      skill_level: profile.skill_level,
      total_xp: profile.total_xp,
      current_level: profile.current_level,
      level_title: profile.level_title,
      current_streak: profile.show_streak_public || isSelfOrAdmin ? profile.current_streak : null,
      followersCount,
      isFollowing,
      achievements,
    },
  });
});

toolsRouter.post('/community/report', requireAuth, (req: AuthRequest, res) => {
  const { targetType, targetId, reason } = req.body as {
    targetType?: 'post' | 'comment';
    targetId?: string;
    reason?: string;
  };
  if ((targetType !== 'post' && targetType !== 'comment') || !targetId || !reason || !reason.trim()) {
    res.status(400).json({ error: 'targetType, targetId, and reason are required.' });
    return;
  }
  const id = uuid();
  db.prepare(
    'INSERT INTO community_reports (id, reporter_id, target_type, target_id, reason) VALUES (?, ?, ?, ?, ?)'
  ).run(id, req.user!.id, targetType, targetId, reason.trim().slice(0, 500));
  res.status(201).json({ ok: true, id, message: 'Report submitted for moderator review.' });
});

// ==================== FRIENDS SYSTEM ====================
const friendChatStreams = new Map<string, Set<Response>>();

function emitFriendChatEvent(userId: string, event: Record<string, unknown>) {
  const listeners = friendChatStreams.get(userId);
  if (!listeners || listeners.size === 0) return;
  const payload = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of listeners) {
    try {
      res.write(payload);
    } catch {
      listeners.delete(res);
    }
  }
}

function areAcceptedFriends(userId: string, otherUserId: string): boolean {
  if (!userId || !otherUserId || userId === otherUserId) return false;
  const rel = db
    .prepare(
      `SELECT fr.id FROM friend_requests fr
       JOIN profiles p1 ON p1.id = fr.sender_id
       JOIN profiles p2 ON p2.id = fr.receiver_id
       WHERE ((fr.sender_id = ? AND fr.receiver_id = ?) OR (fr.sender_id = ? AND fr.receiver_id = ?))
         AND fr.status = 'accepted'
         AND COALESCE(p1.is_active, 1) = 1
         AND COALESCE(p2.is_active, 1) = 1`
    )
    .get(userId, otherUserId, otherUserId, userId);
  return Boolean(rel);
}

toolsRouter.get('/friends', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;

  const acceptedRows = db
    .prepare(
      `SELECT fr.id as request_id,
              CASE WHEN fr.sender_id = ? THEN fr.receiver_id ELSE fr.sender_id END as friend_id,
              fr.updated_at as friends_since
       FROM friend_requests fr
       WHERE (fr.sender_id = ? OR fr.receiver_id = ?) AND fr.status = 'accepted'`
    )
    .all(userId, userId, userId) as Array<{ request_id: string; friend_id: string; friends_since: string }>;

  const friendProfileStmt = db.prepare(
    `SELECT p.id, p.username, p.full_name, p.bio, p.avatar_url, p.active_mascot, p.avatar_frame, p.skill_level,
            p.privacy_public, p.show_streak_public, p.show_achievements_public,
            COALESCE(ux.total_xp, 0) as total_xp, COALESCE(ux.current_level, 1) as current_level,
            COALESCE(ux.level_title, 'Seedling Coder') as level_title,
            COALESCE(ls.current_streak, 0) as current_streak
     FROM profiles p
     LEFT JOIN user_xp ux ON ux.user_id = p.id
     LEFT JOIN learning_streaks ls ON ls.user_id = p.id
     WHERE p.id = ? AND COALESCE(p.is_active, 1) = 1`
  );

  const unreadStmt = db.prepare(
    'SELECT COUNT(*) as c FROM friend_messages WHERE sender_id = ? AND receiver_id = ? AND is_read = 0'
  );
  const lastMsgStmt = db.prepare(
    `SELECT content, created_at, sender_id FROM friend_messages
     WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
     ORDER BY created_at DESC, rowid DESC LIMIT 1`
  );

  const friends = acceptedRows
    .map((r) => {
      const prof = friendProfileStmt.get(r.friend_id) as Record<string, unknown> | undefined;
      if (!prof) return null;
      const unreadCount = (unreadStmt.get(r.friend_id, userId) as { c: number }).c;
      const lastMsg = lastMsgStmt.get(userId, r.friend_id, r.friend_id, userId) as
        | { content: string; created_at: string; sender_id: string }
        | undefined;
      return {
        ...prof,
        request_id: r.request_id,
        friends_since: r.friends_since,
        current_streak: prof.show_streak_public ? prof.current_streak : null,
        unreadCount,
        lastMessage: lastMsg?.content || null,
        lastMessageAt: lastMsg?.created_at || null,
        lastMessageSenderId: lastMsg?.sender_id || null,
      };
    })
    .filter(Boolean) as Array<Record<string, unknown>>;

  const friendIds = friends.map((f) => String(f.id));
  const totalUnreadMessages = friends.reduce((sum, f) => sum + Number(f.unreadCount || 0), 0);

  const incomingRequests = db
    .prepare(
      `SELECT fr.id, fr.sender_id, fr.created_at, p.username, p.full_name, p.avatar_url, p.active_mascot,
              COALESCE(ux.total_xp, 0) as total_xp, COALESCE(ux.level_title, 'Seedling Coder') as level_title
       FROM friend_requests fr
       JOIN profiles p ON p.id = fr.sender_id
       LEFT JOIN user_xp ux ON ux.user_id = p.id
       WHERE fr.receiver_id = ? AND fr.status = 'pending' AND COALESCE(p.is_active, 1) = 1
       ORDER BY fr.created_at DESC`
    )
    .all(userId);

  const outgoingRequests = db
    .prepare(
      `SELECT fr.id, fr.receiver_id, fr.created_at, p.username, p.full_name, p.avatar_url, p.active_mascot,
              COALESCE(ux.total_xp, 0) as total_xp, COALESCE(ux.level_title, 'Seedling Coder') as level_title
       FROM friend_requests fr
       JOIN profiles p ON p.id = fr.receiver_id
       LEFT JOIN user_xp ux ON ux.user_id = p.id
       WHERE fr.sender_id = ? AND fr.status = 'pending' AND COALESCE(p.is_active, 1) = 1
       ORDER BY fr.created_at DESC`
    )
    .all(userId);

  const pendingOrConnectedIds = new Set<string>([
    userId,
    ...friendIds,
    ...(incomingRequests as Array<{ sender_id: string }>).map((r) => r.sender_id),
    ...(outgoingRequests as Array<{ receiver_id: string }>).map((r) => r.receiver_id),
  ]);

  const discoverRaw = db
    .prepare(
      `SELECT p.id, p.username, p.full_name, p.avatar_url, p.active_mascot, p.avatar_frame,
              COALESCE(ux.total_xp, 0) as total_xp, COALESCE(ux.current_level, 1) as current_level,
              COALESCE(ux.level_title, 'Seedling Coder') as level_title
       FROM profiles p
       LEFT JOIN user_xp ux ON ux.user_id = p.id
       WHERE p.role = 'student' AND COALESCE(p.is_active, 1) = 1 AND COALESCE(p.privacy_public, 1) = 1
       ORDER BY COALESCE(ux.total_xp, 0) DESC LIMIT 30`
    )
    .all() as Array<{ id: string }>;
  const suggestions = discoverRaw.filter((u) => !pendingOrConnectedIds.has(u.id)).slice(0, 12);

  // Friends activity feed: STRICTLY accepted friends' milestones ONLY (never the logged-in user's own activities)
  let combinedFeed: Array<Record<string, unknown>> = [];
  if (friendIds.length > 0) {
    const placeholders = friendIds.map(() => '?').join(',');

    // 1. Badge Earned
    const badgeFeed = db
      .prepare(
        `SELECT ua.user_id, p.username, p.full_name, p.avatar_url, p.active_mascot, p.avatar_frame,
                a.title as title, a.description as description,
                'badge' as kind, 'Badge Earned' as type_label,
                ('badge:' || a.slug) as milestone_key, ua.unlocked_at as created_at
         FROM user_achievements ua
         JOIN profiles p ON p.id = ua.user_id
         JOIN achievements a ON a.id = ua.achievement_id
         WHERE ua.user_id IN (${placeholders}) AND COALESCE(p.is_active, 1) = 1
           AND COALESCE(p.show_achievements_public, 1) = 1
         ORDER BY ua.unlocked_at DESC LIMIT 20`
      )
      .all(...friendIds) as Array<Record<string, unknown>>;

    // 2. Python Level Completed (Final Level Assessments passed)
    const levelRows = db
      .prepare(
        `SELECT qa.user_id, p.username, p.full_name, p.avatar_url, p.active_mascot, p.avatar_frame,
                COALESCE(c.title, q.title) as title,
                ('Passed ' || q.title || ' with ' || CAST(ROUND(qa.percentage) AS INTEGER) || '% score') as description,
                'level' as kind, 'Python Level Completed' as type_label,
                ('level:' || q.id) as milestone_key, qa.created_at as created_at
         FROM quiz_attempts qa
         JOIN quizzes q ON q.id = qa.quiz_id
         LEFT JOIN courses c ON c.id = q.course_id
         JOIN profiles p ON p.id = qa.user_id
         WHERE qa.user_id IN (${placeholders}) AND COALESCE(p.is_active, 1) = 1
           AND qa.passed = 1 AND q.lesson_id IS NULL AND q.library_course_id IS NULL
         ORDER BY qa.created_at DESC LIMIT 20`
      )
      .all(...friendIds) as Array<Record<string, unknown>>;

    // Deduplicate multiple passing attempts on the same level per friend
    const seenLevels = new Set<string>();
    const levelFeed = levelRows.filter((r) => {
      const k = `${r.user_id}:${r.milestone_key}`;
      if (seenLevels.has(k)) return false;
      seenLevels.add(k);
      return true;
    });

    // 3. Project Completed
    const projectFeed = db
      .prepare(
        `SELECT ps.user_id, p.username, p.full_name, p.avatar_url, p.active_mascot, p.avatar_frame,
                pr.title as title, pr.overview as description,
                'project' as kind, 'Project Completed' as type_label,
                ('project:' || pr.slug) as milestone_key,
                COALESCE(ps.submitted_at, ps.updated_at) as created_at
         FROM project_submissions ps
         JOIN profiles p ON p.id = ps.user_id
         JOIN projects pr ON pr.id = ps.project_id
         WHERE ps.user_id IN (${placeholders}) AND COALESCE(p.is_active, 1) = 1
           AND ps.verified = 1 AND ps.status = 'completed'
         ORDER BY COALESCE(ps.submitted_at, ps.updated_at) DESC LIMIT 20`
      )
      .all(...friendIds) as Array<Record<string, unknown>>;

    // 4. Certificate Earned
    const certFeed = db
      .prepare(
        `SELECT cert.user_id, p.username, p.full_name, p.avatar_url, p.active_mascot, p.avatar_frame,
                cert.course_title as title,
                ('Earned verified ' || UPPER(cert.level) || ' Certificate (' || cert.certificate_code || ')') as description,
                'certificate' as kind, 'Certificate Earned' as type_label,
                ('cert:' || cert.certificate_code) as milestone_key,
                cert.issued_at as created_at
         FROM certificates cert
         JOIN profiles p ON p.id = cert.user_id
         WHERE cert.user_id IN (${placeholders}) AND COALESCE(p.is_active, 1) = 1
         ORDER BY cert.issued_at DESC LIMIT 20`
      )
      .all(...friendIds) as Array<Record<string, unknown>>;

    combinedFeed = [...badgeFeed, ...levelFeed, ...projectFeed, ...certFeed]
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      .slice(0, 30)
      .map((item) => {
        const targetUserId = String(item.user_id);
        const milestoneKey = String(item.milestone_key);
        const cnt = (
          db
            .prepare('SELECT COUNT(*) as c FROM friend_congrats WHERE to_user_id = ? AND milestone_key = ?')
            .get(targetUserId, milestoneKey) as { c: number }
        ).c;
        const cheered = Boolean(
          db
            .prepare('SELECT id FROM friend_congrats WHERE from_user_id = ? AND to_user_id = ? AND milestone_key = ?')
            .get(userId, targetUserId, milestoneKey)
        );
        return {
          ...item,
          milestone_label: String(item.title),
          congratsCount: cnt,
          congratulatedByMe: cheered,
        };
      });
  }

  res.json({
    friends,
    totalUnreadMessages,
    incomingRequests,
    outgoingRequests,
    suggestions,
    activityFeed: combinedFeed,
  });
});

toolsRouter.get('/friends/search', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const like = `%${q}%`;
  const candidates = db
    .prepare(
      `SELECT p.id, p.username, p.full_name, p.active_mascot, p.avatar_frame, p.bio,
              COALESCE(ux.total_xp, 0) as total_xp, COALESCE(ux.current_level, 1) as current_level,
              COALESCE(ux.level_title, 'Seedling Coder') as level_title
       FROM profiles p
       LEFT JOIN user_xp ux ON ux.user_id = p.id
       WHERE p.id != ? AND p.role = 'student' AND COALESCE(p.is_active, 1) = 1 AND COALESCE(p.privacy_public, 1) = 1
         AND (LOWER(p.username) LIKE ? OR LOWER(p.full_name) LIKE ?)
       ORDER BY COALESCE(ux.total_xp, 0) DESC LIMIT 25`
    )
    .all(userId, like, like) as Array<{ id: string } & Record<string, unknown>>;

  const relations = db
    .prepare('SELECT id, sender_id, receiver_id, status FROM friend_requests WHERE sender_id = ? OR receiver_id = ?')
    .all(userId, userId) as Array<{ id: string; sender_id: string; receiver_id: string; status: string }>;

  const users = candidates.map((u) => {
    const rel = relations.find((r) => r.sender_id === u.id || r.receiver_id === u.id);
    let relation = 'none';
    if (rel?.status === 'accepted') relation = 'friends';
    else if (rel?.status === 'pending' && rel.sender_id === userId) relation = 'outgoing_pending';
    else if (rel?.status === 'pending' && rel.receiver_id === userId) relation = 'incoming_pending';
    return { ...u, relation, requestId: rel?.id || null };
  });

  res.json({ users });
});

toolsRouter.post('/friends/request', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { targetUserId } = req.body as { targetUserId?: string };
  if (!targetUserId || targetUserId === userId) {
    res.status(400).json({ error: 'Valid friend target user is required.' });
    return;
  }

  const target = db
    .prepare("SELECT id, full_name, username FROM profiles WHERE id = ? AND COALESCE(is_active, 1) = 1")
    .get(targetUserId) as { id: string; full_name: string; username: string } | undefined;
  if (!target) {
    res.status(404).json({ error: 'Student profile not found.' });
    return;
  }

  const existing = db
    .prepare(
      `SELECT id, sender_id, receiver_id, status FROM friend_requests
       WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)`
    )
    .get(userId, targetUserId, targetUserId, userId) as
    | { id: string; sender_id: string; receiver_id: string; status: string }
    | undefined;

  if (existing) {
    if (existing.status === 'accepted') {
      res.json({ status: 'accepted', message: 'You are already friends!' });
      return;
    }
    if (existing.status === 'pending' && existing.sender_id === targetUserId) {
      db.prepare("UPDATE friend_requests SET status = 'accepted', updated_at = datetime('now') WHERE id = ?").run(existing.id);
      addNotification(
        targetUserId,
        'Friend Request Accepted!',
        `@${req.user!.username} accepted your friend request on CodeBloom.`,
        'info',
        '/friends'
      );
      evaluateAndUnlockAchievements(userId);
      evaluateAndUnlockAchievements(targetUserId);
      res.json({ status: 'accepted', message: 'Mutual friend request accepted!' });
      return;
    }
    if (existing.status === 'rejected') {
      db.prepare("UPDATE friend_requests SET sender_id = ?, receiver_id = ?, status = 'pending', updated_at = datetime('now') WHERE id = ?").run(
        userId,
        targetUserId,
        existing.id
      );
    } else {
      res.json({ status: 'pending', message: 'Friend request already sent.' });
      return;
    }
  } else {
    db.prepare('INSERT INTO friend_requests (id, sender_id, receiver_id, status) VALUES (?, ?, ?, ?)').run(
      uuid(),
      userId,
      targetUserId,
      'pending'
    );
  }

  const targetPref = db.prepare('SELECT notify_community FROM profiles WHERE id = ?').get(targetUserId) as
    | { notify_community?: number }
    | undefined;
  if (!targetPref || targetPref.notify_community !== 0) {
    addNotification(
      targetUserId,
      'New Friend Request',
      `@${req.user!.username} sent you a friend request!`,
      'info',
      '/friends'
    );
  }

  res.status(201).json({ status: 'pending', message: `Friend request sent to ${target.full_name || target.username}!` });
});

toolsRouter.post('/friends/requests/:requestId/respond', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const requestId = String(req.params.requestId);
  const { action } = req.body as { action?: 'accept' | 'reject' | 'cancel' };

  const row = db.prepare('SELECT * FROM friend_requests WHERE id = ?').get(requestId) as
    | { id: string; sender_id: string; receiver_id: string; status: string }
    | undefined;
  if (!row) {
    res.status(404).json({ error: 'Friend request not found.' });
    return;
  }

  if (action === 'cancel') {
    if (row.sender_id !== userId) {
      res.status(403).json({ error: 'Only the sender can cancel a pending request.' });
      return;
    }
    db.prepare('DELETE FROM friend_requests WHERE id = ?').run(requestId);
    res.json({ ok: true, status: 'cancelled' });
    return;
  }

  if (row.receiver_id !== userId) {
    res.status(403).json({ error: 'Only the recipient can accept or decline this request.' });
    return;
  }

  if (action === 'accept') {
    db.prepare("UPDATE friend_requests SET status = 'accepted', updated_at = datetime('now') WHERE id = ?").run(requestId);
    addNotification(
      row.sender_id,
      'Friend Request Accepted!',
      `@${req.user!.username} is now your CodeBloom coding friend!`,
      'info',
      '/friends'
    );
    evaluateAndUnlockAchievements(userId);
    evaluateAndUnlockAchievements(row.sender_id);
    res.json({ ok: true, status: 'accepted' });
    return;
  }

  db.prepare("UPDATE friend_requests SET status = 'rejected', updated_at = datetime('now') WHERE id = ?").run(requestId);
  res.json({ ok: true, status: 'rejected' });
});

toolsRouter.delete('/friends/:friendUserId', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const friendId = String(req.params.friendUserId);
  db.prepare(
    `DELETE FROM friend_requests
     WHERE ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)) AND status = 'accepted'`
  ).run(userId, friendId, friendId, userId);
  res.json({ ok: true });
});

toolsRouter.post('/friends/congratulate', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { targetUserId, milestoneKey, milestoneLabel } = req.body as {
    targetUserId?: string;
    milestoneKey?: string;
    milestoneLabel?: string;
  };
  if (!targetUserId || !milestoneKey) {
    res.status(400).json({ error: 'targetUserId and milestoneKey are required.' });
    return;
  }
  if (targetUserId === userId) {
    res.status(400).json({ error: 'You cannot congratulate your own milestone.' });
    return;
  }
  if (!areAcceptedFriends(userId, targetUserId)) {
    res.status(403).json({ error: 'Only accepted friends can congratulate each other.' });
    return;
  }

  const normalizedKey = milestoneKey.trim().slice(0, 120);
  const already = db
    .prepare('SELECT id FROM friend_congrats WHERE from_user_id = ? AND to_user_id = ? AND milestone_key = ?')
    .get(userId, targetUserId, normalizedKey);

  if (already) {
    const count = (
      db.prepare('SELECT COUNT(*) as c FROM friend_congrats WHERE to_user_id = ? AND milestone_key = ?').get(targetUserId, normalizedKey) as {
        c: number;
      }
    ).c;
    res.status(409).json({
      error: 'You have already congratulated your friend for this milestone.',
      alreadyCongratulated: true,
      congratsCount: count,
    });
    return;
  }

  const senderProfile = db.prepare('SELECT full_name, username FROM profiles WHERE id = ?').get(userId) as
    | { full_name?: string; username: string }
    | undefined;
  const senderLabel = senderProfile?.full_name?.trim() || `@${req.user!.username}`;

  db.prepare('INSERT INTO friend_congrats (id, from_user_id, to_user_id, milestone_key, message) VALUES (?, ?, ?, ?, ?)').run(
    uuid(),
    userId,
    targetUserId,
    normalizedKey,
    (milestoneLabel || 'Milestone').slice(0, 200)
  );
  addNotification(
    targetUserId,
    'Friend Congratulated You!',
    `${senderLabel} congratulated you on "${milestoneLabel || 'your Python milestone'}"!`,
    'achievement',
    '/friends'
  );

  const count = (
    db.prepare('SELECT COUNT(*) as c FROM friend_congrats WHERE to_user_id = ? AND milestone_key = ?').get(targetUserId, normalizedKey) as {
      c: number;
    }
  ).c;
  res.json({ ok: true, alreadyCongratulated: false, congratsCount: count });
});

// ==================== PRIVATE ONE-TO-ONE FRIENDS CHAT ====================
toolsRouter.get('/friends/chat/stream', (req, res) => {
  const authHeader = req.headers.authorization;
  const headerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const queryToken = typeof req.query.token === 'string' ? req.query.token : '';
  const token = headerToken || queryToken;
  const payload = token ? verifyToken(token) : null;
  if (!payload) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const profile = db
    .prepare('SELECT id, COALESCE(is_active, 1) as is_active FROM profiles WHERE id = ?')
    .get(payload.sub) as { id: string; is_active: number } | undefined;
  if (!profile || !profile.is_active) {
    res.status(403).json({ error: 'Account unavailable' });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);

  let set = friendChatStreams.get(profile.id);
  if (!set) {
    set = new Set<Response>();
    friendChatStreams.set(profile.id, set);
  }
  set.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch {
      clearInterval(heartbeat);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    set?.delete(res);
    if (set && set.size === 0) {
      friendChatStreams.delete(profile.id);
    }
  });
});

toolsRouter.get('/friends/chat/conversations', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const rows = db
    .prepare(
      `SELECT CASE WHEN fr.sender_id = ? THEN fr.receiver_id ELSE fr.sender_id END as friend_id
       FROM friend_requests fr
       WHERE (fr.sender_id = ? OR fr.receiver_id = ?) AND fr.status = 'accepted'`
    )
    .all(userId, userId, userId) as Array<{ friend_id: string }>;

  const friendIds = rows.map((r) => r.friend_id);
  if (friendIds.length === 0) {
    res.json({ conversations: [], totalUnread: 0 });
    return;
  }

  const profStmt = db.prepare(
    `SELECT p.id, p.username, p.full_name, p.avatar_url, p.active_mascot, p.avatar_frame,
            COALESCE(ux.current_level, 1) as current_level, COALESCE(ux.level_title, 'Seedling Coder') as level_title
     FROM profiles p
     LEFT JOIN user_xp ux ON ux.user_id = p.id
     WHERE p.id = ? AND COALESCE(p.is_active, 1) = 1`
  );
  const lastStmt = db.prepare(
    `SELECT id, sender_id, receiver_id, content, is_read, created_at FROM friend_messages
     WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
     ORDER BY created_at DESC, rowid DESC LIMIT 1`
  );
  const unreadStmt = db.prepare(
    'SELECT COUNT(*) as c FROM friend_messages WHERE sender_id = ? AND receiver_id = ? AND is_read = 0'
  );

  const conversations = friendIds
    .map((fid) => {
      const prof = profStmt.get(fid) as Record<string, unknown> | undefined;
      if (!prof) return null;
      const lastMsg = lastStmt.get(userId, fid, fid, userId) as Record<string, unknown> | undefined;
      const unreadCount = (unreadStmt.get(fid, userId) as { c: number }).c;
      return {
        friend: prof,
        lastMessage: lastMsg ? { ...lastMsg, is_read: Boolean(lastMsg.is_read) } : null,
        unreadCount,
      };
    })
    .filter(Boolean)
    .sort((a, b) => {
      const ta = String((a as { lastMessage?: { created_at?: string } }).lastMessage?.created_at || '');
      const tb = String((b as { lastMessage?: { created_at?: string } }).lastMessage?.created_at || '');
      return tb.localeCompare(ta);
    });

  const totalUnread = conversations.reduce((sum, c) => sum + Number((c as { unreadCount: number }).unreadCount || 0), 0);
  res.json({ conversations, totalUnread });
});

toolsRouter.get('/friends/chat/:friendId/messages', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const friendId = String(req.params.friendId);

  if (!areAcceptedFriends(userId, friendId)) {
    res.status(403).json({ error: 'Private chat is only available between accepted friends.' });
    return;
  }

  const readUpd = db
    .prepare("UPDATE friend_messages SET is_read = 1, read_at = datetime('now') WHERE sender_id = ? AND receiver_id = ? AND is_read = 0")
    .run(friendId, userId);

  if (readUpd.changes > 0) {
    emitFriendChatEvent(friendId, { type: 'messages_read', byUserId: userId });
  }

  const messages = db
    .prepare(
      `SELECT id, sender_id, receiver_id, content, is_read, read_at, created_at
       FROM friend_messages
       WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
       ORDER BY created_at ASC, rowid ASC LIMIT 200`
    )
    .all(userId, friendId, friendId, userId)
    .map((m: Record<string, unknown>) => ({ ...m, is_read: Boolean(m.is_read) }));

  const friendProfile = db
    .prepare(
      `SELECT p.id, p.username, p.full_name, p.avatar_url, p.active_mascot, p.avatar_frame,
              COALESCE(ux.current_level, 1) as current_level, COALESCE(ux.level_title, 'Seedling Coder') as level_title
       FROM profiles p LEFT JOIN user_xp ux ON ux.user_id = p.id WHERE p.id = ?`
    )
    .get(friendId);

  res.json({ friend: friendProfile, messages });
});

toolsRouter.post('/friends/chat/:friendId/messages', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const friendId = String(req.params.friendId);
  const { content } = (req.body || {}) as { content?: string };

  if (!areAcceptedFriends(userId, friendId)) {
    res.status(403).json({ error: 'You can only send messages to accepted friends.' });
    return;
  }
  if (!content || !content.trim()) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }

  const cleanText = content.trim().slice(0, 2000);
  const msgId = uuid();
  db.prepare(
    'INSERT INTO friend_messages (id, sender_id, receiver_id, content, is_read) VALUES (?, ?, ?, ?, 0)'
  ).run(msgId, userId, friendId, cleanText);

  const created = db
    .prepare('SELECT id, sender_id, receiver_id, content, is_read, read_at, created_at FROM friend_messages WHERE id = ?')
    .get(msgId) as Record<string, unknown>;
  const normalized = { ...created, is_read: Boolean(created.is_read) };

  emitFriendChatEvent(friendId, { type: 'new_message', message: normalized });
  emitFriendChatEvent(userId, { type: 'new_message', message: normalized });

  const senderProf = db.prepare('SELECT full_name, username FROM profiles WHERE id = ?').get(userId) as
    | { full_name?: string; username: string }
    | undefined;
  addNotification(
    friendId,
    `New Message from ${senderProf?.full_name?.trim() || `@${req.user!.username}`}`,
    cleanText.slice(0, 100),
    'info',
    '/friends?tab=messages'
  );

  res.status(201).json({ message: normalized });
});

toolsRouter.post('/friends/chat/:friendId/read', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const friendId = String(req.params.friendId);

  if (!areAcceptedFriends(userId, friendId)) {
    res.status(403).json({ error: 'Private chat is only available between accepted friends.' });
    return;
  }

  db.prepare(
    "UPDATE friend_messages SET is_read = 1, read_at = datetime('now') WHERE sender_id = ? AND receiver_id = ? AND is_read = 0"
  ).run(friendId, userId);
  emitFriendChatEvent(friendId, { type: 'messages_read', byUserId: userId });

  res.json({ ok: true });
});
