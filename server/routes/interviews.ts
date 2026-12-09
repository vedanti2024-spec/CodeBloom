import { Router } from 'express';
import { db, uuid } from '../db.ts';
import { requireAuth, type AuthRequest } from '../services/auth.ts';
import { AIConfigurationError, getTutorStatus } from '../services/aiTutor.ts';
import {
  AvatarConfigurationError,
  createAvatarStreamingSession,
  getAvatarCapabilities,
  sendAvatarIceCandidate,
  speakAvatarText,
  startAvatarStreamingSession,
  stopAvatarStreamingSession,
  type AvatarProviderName,
} from '../services/avatarProvider.ts';
import {
  generateInterviewOpening,
  generateInterviewReport,
  getCurriculumTopicsForInterview,
  processInterviewTurn,
  type InterviewDifficulty,
  type InterviewRound,
  type InterviewTurnRecord,
  type InterviewType,
} from '../services/interviewAI.ts';
import { awardXp, evaluateAndUnlockAchievements, recordDailyActivity } from '../services/gamification.ts';

export const interviewsRouter = Router();

const VALID_TYPES = new Set<InterviewType>(['technical', 'hr', 'complete', 'topic_practice']);
const VALID_DIFFICULTIES = new Set<InterviewDifficulty>(['beginner', 'intermediate', 'advanced', 'job_ready']);

// Helper to verify session ownership strictly
function getOwnedSession(sessionId: string, userId: string): Record<string, unknown> | null {
  const row = db
    .prepare('SELECT * FROM interview_sessions WHERE id = ? AND user_id = ?')
    .get(sessionId, userId) as Record<string, unknown> | undefined;
  return row || null;
}

// 1. GET /api/interviews/config — Capabilities, Real CodeBloom Courses & Curriculum Topics
interviewsRouter.get('/config', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const aiStatus = getTutorStatus();
  const avatarCapabilities = getAvatarCapabilities();

  const dbCourses = db
    .prepare('SELECT id, slug, title, description, level FROM courses WHERE is_published = 1 ORDER BY order_index ASC')
    .all() as Array<{ id: string; slug: string; title: string; description: string; level: string }>;

  const libCount = (db.prepare('SELECT COUNT(*) as c FROM library_courses').get() as { c: number }).c;

  const courses = [
    {
      slug: 'all-python',
      title: 'All Python Curriculum',
      description: 'Complete Python track across Beginner, Intermediate & Advanced concepts you have studied.',
      level: 'all',
      topics: getCurriculumTopicsForInterview(userId, 'all-python'),
    },
    ...dbCourses.map((c) => ({
      slug: c.slug,
      title: c.title,
      description: c.description,
      level: c.level,
      topics: getCurriculumTopicsForInterview(userId, c.slug),
    })),
    ...(libCount > 0
      ? [
          {
            slug: 'python-libraries',
            title: 'Python Libraries',
            description: 'Popular real-world Python ecosystem packages (NumPy, Pandas, FastAPI, Scikit-learn, etc.).',
            level: 'libraries',
            topics: getCurriculumTopicsForInterview(userId, 'python-libraries'),
          },
        ]
      : []),
  ];

  res.json({
    capabilities: {
      aiBrain: aiStatus,
      realtimeAudio: {
        configured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
        model: (process.env.GEMINI_LIVE_MODEL || 'gemini-3.8-live').trim(),
        transport: 'WebSocket Bidirectional PCM Audio (16kHz in / 24kHz out)',
        wsPath: '/api/interviews/live-ws',
      },
      videoAvatar: avatarCapabilities,
    },
    courses,
  });
});

// 2. GET /api/interviews/history — Authenticated User's Interview History & Progress Comparison
interviewsRouter.get('/history', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const rows = db
    .prepare(
      `SELECT id, interview_type, course_slug, course_title, difficulty, topic_selection_mode,
              duration_minutes, status, avatar_mode, question_count, started_at, ended_at,
              elapsed_seconds, overall_score, technical_score, conceptual_score,
              problem_solving_score, communication_score, clarity_score, fluency_indicator_score,
              correct_count, partial_count, incorrect_count, created_at
       FROM interview_sessions
       WHERE user_id = ?
       ORDER BY created_at DESC`
    )
    .all(userId) as Array<Record<string, unknown>>;

  const completed = rows
    .filter((r) => r.status !== 'in_progress' && typeof r.overall_score === 'number')
    .slice(0, 12)
    .reverse()
    .map((r, idx) => ({
      attempt: `#${idx + 1}`,
      date: r.created_at,
      courseTitle: r.course_title,
      overallScore: Number(r.overall_score || 0),
      technicalScore: Number(r.technical_score || 0),
      communicationScore: Number(r.communication_score || 0),
      problemSolvingScore: Number(r.problem_solving_score || 0),
      clarityScore: Number(r.clarity_score || 0),
    }));

  res.json({
    sessions: rows,
    comparisonTrend: completed,
  });
});

// 3. POST /api/interviews/sessions — Start New AI Live Interview Session
interviewsRouter.post('/sessions', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const body = req.body as {
    interviewType?: string;
    courseSlug?: string;
    difficulty?: string;
    topicSelectionMode?: 'all_completed' | 'single' | 'multiple';
    selectedTopics?: string[];
    durationMinutes?: number;
    liveAudioMode?: boolean;
  };

  const interviewType = (body.interviewType || 'technical') as InterviewType;
  const difficulty = (body.difficulty || 'beginner') as InterviewDifficulty;
  const courseSlug = (body.courseSlug || 'all-python').trim();
  const topicSelectionMode = body.topicSelectionMode || 'all_completed';
  const durationMinutes = [10, 15, 20, 30].includes(Number(body.durationMinutes))
    ? Number(body.durationMinutes)
    : 15;

  if (!VALID_TYPES.has(interviewType)) {
    res.status(400).json({ error: 'Invalid interview type selected.' });
    return;
  }
  if (!VALID_DIFFICULTIES.has(difficulty)) {
    res.status(400).json({ error: 'Invalid interview difficulty selected.' });
    return;
  }

  // Validate course strictly against existing CodeBloom courses
  let courseTitle = 'All Python Curriculum';
  if (courseSlug === 'python-libraries') {
    courseTitle = 'Python Libraries';
  } else if (courseSlug !== 'all-python') {
    const dbCourse = db
      .prepare('SELECT title FROM courses WHERE slug = ? AND is_published = 1')
      .get(courseSlug) as { title: string } | undefined;
    if (!dbCourse) {
      res.status(404).json({ error: 'Selected course does not exist in CodeBloom.' });
      return;
    }
    courseTitle = dbCourse.title;
  }

  // Ground selected topics strictly in actual CodeBloom curriculum
  const availableTopics = getCurriculumTopicsForInterview(userId, courseSlug);
  const completedTopics = availableTopics.filter((t) => t.completed);

  let resolvedTopics: string[] = [];
  if (interviewType === 'hr') {
    resolvedTopics = ['HR Behavioral & Career Readiness'];
  } else if (topicSelectionMode === 'all_completed') {
    // Use completed topics if any exist, otherwise fall back gracefully to the course's starting foundational topics
    const pool = completedTopics.length > 0 ? completedTopics : availableTopics.slice(0, 6);
    resolvedTopics = pool.map((t) => t.title);
  } else {
    const requestedSet = new Set((body.selectedTopics || []).map((t) => t.trim()).filter(Boolean));
    const matched = availableTopics.filter((t) => requestedSet.has(t.slug) || requestedSet.has(t.title));
    if (matched.length === 0) {
      res.status(400).json({ error: 'Please select at least one valid topic from the curriculum.' });
      return;
    }
    resolvedTopics = matched.map((t) => t.title);
  }

  const profile = db.prepare('SELECT full_name, username FROM profiles WHERE id = ?').get(userId) as
    | { full_name?: string; username?: string }
    | undefined;
  const studentName = profile?.full_name || profile?.username || 'Student';

  try {
    const avatarCaps = getAvatarCapabilities();
    const sessionId = uuid();
    const firstRound = interviewType === 'hr' ? 'hr' : interviewType === 'topic_practice' ? 'technical' : 'introduction';

    if (body.liveAudioMode) {
      db.prepare(
        `INSERT INTO interview_sessions (
          id, user_id, interview_type, course_slug, course_title, difficulty,
          selected_topics, topic_selection_mode, duration_minutes, current_round,
          status, avatar_mode, question_count
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_progress', ?, 0)`
      ).run(
        sessionId,
        userId,
        interviewType,
        courseSlug,
        courseTitle,
        difficulty,
        JSON.stringify(resolvedTopics),
        topicSelectionMode,
        durationMinutes,
        firstRound,
        avatarCaps.provider || 'studio'
      );

      const session = getOwnedSession(sessionId, userId);
      res.status(201).json({
        session: {
          ...session,
          selected_topics: resolvedTopics,
        },
        turns: [],
        openingMessage: '',
      });
      return;
    }

    const opening = await generateInterviewOpening({
      studentName,
      interviewType,
      courseTitle,
      difficulty,
      selectedTopics: resolvedTopics,
      durationMinutes,
    });

    const turnId = uuid();

    db.prepare(
      `INSERT INTO interview_sessions (
        id, user_id, interview_type, course_slug, course_title, difficulty,
        selected_topics, topic_selection_mode, duration_minutes, current_round,
        status, avatar_mode, question_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_progress', ?, 1)`
    ).run(
      sessionId,
      userId,
      interviewType,
      courseSlug,
      courseTitle,
      difficulty,
      JSON.stringify(resolvedTopics),
      topicSelectionMode,
      durationMinutes,
      opening.roundName,
      avatarCaps.provider || 'studio'
    );

    db.prepare(
      `INSERT INTO interview_turns (
        id, session_id, turn_index, round_name, question_category, speaker, content, input_mode
      ) VALUES (?, ?, 1, ?, ?, 'interviewer', ?, 'system')`
    ).run(turnId, sessionId, opening.roundName, opening.questionCategory, opening.spokenMessage);

    const session = getOwnedSession(sessionId, userId);
    const turns = db
      .prepare('SELECT * FROM interview_turns WHERE session_id = ? ORDER BY turn_index ASC')
      .all(sessionId);

    res.status(201).json({
      session: {
        ...session,
        selected_topics: resolvedTopics,
      },
      turns,
      openingMessage: opening.spokenMessage,
    });
  } catch (err) {
    if (err instanceof AIConfigurationError) {
      res.status(err.statusCode).json({ error: err.message, aiUnavailable: true });
      return;
    }
    res.status(500).json({ error: 'Unable to start AI Live Interview session.' });
  }
});

// 4. GET /api/interviews/sessions/:id — Fetch Owned Session, Transcript & Report
interviewsRouter.get('/sessions/:id', requireAuth, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const session = getOwnedSession(String(req.params.id), userId);
  if (!session) {
    res.status(404).json({ error: 'Interview session not found.' });
    return;
  }

  const turns = db
    .prepare('SELECT * FROM interview_turns WHERE session_id = ? ORDER BY turn_index ASC')
    .all(String(req.params.id));

  let report: Record<string, unknown> | null = null;
  try {
    const parsed = JSON.parse(String(session.report_json || '{}')) as Record<string, unknown>;
    if (parsed && typeof parsed === 'object' && 'scores' in parsed && 'counts' in parsed) {
      report = parsed;
    }
  } catch {
    report = null;
  }

  let selectedTopics: string[] = [];
  try {
    selectedTopics = JSON.parse(String(session.selected_topics || '[]'));
  } catch {
    selectedTopics = [];
  }

  res.json({
    session: {
      ...session,
      selected_topics: selectedTopics,
    },
    turns,
    report,
    hasReport: Boolean(report),
  });
});

// 5. POST /api/interviews/sessions/:id/respond — Submit Spoken/Typed Answer & Get Dynamic Next Turn
interviewsRouter.post('/sessions/:id/respond', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const sessionId = String(req.params.id);
  const session = getOwnedSession(sessionId, userId);
  if (!session) {
    res.status(404).json({ error: 'Interview session not found.' });
    return;
  }
  if (session.status !== 'in_progress') {
    res.status(400).json({ error: 'This interview session has already ended.' });
    return;
  }

  const { answer, inputMode, speakingDurationMs, elapsedSeconds } = req.body as {
    answer?: string;
    inputMode?: 'voice' | 'text';
    speakingDurationMs?: number;
    elapsedSeconds?: number;
  };

  const trimmed = String(answer || '').trim();
  if (!trimmed) {
    res.status(400).json({ error: 'Answer transcript cannot be empty.' });
    return;
  }

  const turns = db
    .prepare('SELECT * FROM interview_turns WHERE session_id = ? ORDER BY turn_index ASC')
    .all(sessionId) as unknown as InterviewTurnRecord[];

  const lastInterviewerTurn = [...turns].reverse().find((t) => t.speaker === 'interviewer');
  const nextTurnIndex = turns.length + 1;
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  const safeElapsed = Math.max(Number(session.elapsed_seconds || 0), Math.round(Number(elapsedSeconds || 0)));

  let selectedTopics: string[] = [];
  try {
    selectedTopics = JSON.parse(String(session.selected_topics || '[]'));
  } catch {
    selectedTopics = [];
  }

  const profile = db.prepare('SELECT full_name, username FROM profiles WHERE id = ?').get(userId) as
    | { full_name?: string; username?: string }
    | undefined;

  try {
    const aiTurn = await processInterviewTurn({
      studentName: profile?.full_name || profile?.username || 'Student',
      interviewType: String(session.interview_type) as InterviewType,
      courseTitle: String(session.course_title),
      difficulty: String(session.difficulty) as InterviewDifficulty,
      selectedTopics,
      durationMinutes: Number(session.duration_minutes || 15),
      elapsedSeconds: safeElapsed,
      currentRound: String(session.current_round) as InterviewRound,
      turns,
      lastQuestion: lastInterviewerTurn?.content || '',
      lastQuestionRound: lastInterviewerTurn?.round_name || 'technical',
      studentAnswer: trimmed,
    });

    // Store student's turn with private post-interview evaluation metadata
    db.prepare(
      `INSERT INTO interview_turns (
        id, session_id, turn_index, round_name, question_category, speaker, content,
        input_mode, speaking_duration_ms, word_count, evaluation_verdict,
        evaluation_notes, what_was_correct, what_was_missing, suggested_better_answer
      ) VALUES (?, ?, ?, ?, ?, 'student', ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      uuid(),
      sessionId,
      nextTurnIndex,
      lastInterviewerTurn?.round_name || String(session.current_round),
      lastInterviewerTurn?.question_category || 'conceptual',
      trimmed,
      inputMode === 'text' ? 'text' : 'voice',
      Math.max(0, Math.round(Number(speakingDurationMs || 0))),
      wordCount,
      aiTurn.evaluation.verdict,
      aiTurn.evaluation.notes,
      aiTurn.evaluation.whatWasCorrect,
      aiTurn.evaluation.whatWasMissing,
      aiTurn.evaluation.suggestedBetterAnswer
    );

    const spokenReply = [aiTurn.interviewerReaction, aiTurn.nextQuestion].filter(Boolean).join(' ').trim();

    db.prepare(
      `INSERT INTO interview_turns (
        id, session_id, turn_index, round_name, question_category, speaker, content, input_mode
      ) VALUES (?, ?, ?, ?, ?, 'interviewer', ?, 'system')`
    ).run(
      uuid(),
      sessionId,
      nextTurnIndex + 1,
      aiTurn.nextRound,
      aiTurn.questionCategory,
      spokenReply
    );

    const isEnding = aiTurn.nextAction === 'end_interview' || aiTurn.nextRound === 'completed';

    db.prepare(
      `UPDATE interview_sessions
       SET current_round = ?, elapsed_seconds = ?, question_count = question_count + ?
       WHERE id = ?`
    ).run(aiTurn.nextRound, safeElapsed, isEnding ? 0 : 1, sessionId);

    const updatedTurns = db
      .prepare('SELECT * FROM interview_turns WHERE session_id = ? ORDER BY turn_index ASC')
      .all(sessionId);

    res.json({
      interviewerMessage: spokenReply,
      interviewerReaction: aiTurn.interviewerReaction,
      nextQuestion: aiTurn.nextQuestion,
      nextAction: aiTurn.nextAction,
      nextRound: aiTurn.nextRound,
      questionCategory: aiTurn.questionCategory,
      ended: isEnding,
      turns: updatedTurns,
    });
  } catch (err) {
    if (err instanceof AIConfigurationError) {
      res.status(err.statusCode).json({ error: err.message, aiUnavailable: true });
      return;
    }
    res.status(500).json({ error: 'Unable to evaluate response and advance interview.' });
  }
});

// 6. POST /api/interviews/sessions/:id/complete — Evaluate Transcript & Persist Detailed Report
interviewsRouter.post('/sessions/:id/complete', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const sessionId = String(req.params.id);
  const session = getOwnedSession(sessionId, userId);
  if (!session) {
    res.status(404).json({ error: 'Interview session not found.' });
    return;
  }

  // Return existing persisted report cleanly if already completed
  if (session.status !== 'in_progress' && session.report_json && session.report_json !== '{}') {
    res.json({
      session,
      report: JSON.parse(String(session.report_json)),
      xpEarned: 0,
    });
    return;
  }

  const { endedEarly, elapsedSeconds } = req.body as {
    endedEarly?: boolean;
    elapsedSeconds?: number;
  };
  const completionStatus: 'completed' | 'ended_early' = endedEarly ? 'ended_early' : 'completed';
  const safeElapsed = Math.max(Number(session.elapsed_seconds || 0), Math.round(Number(elapsedSeconds || 0)));

  const turns = db
    .prepare('SELECT * FROM interview_turns WHERE session_id = ? ORDER BY turn_index ASC')
    .all(sessionId) as unknown as InterviewTurnRecord[];

  let selectedTopics: string[] = [];
  try {
    selectedTopics = JSON.parse(String(session.selected_topics || '[]'));
  } catch {
    selectedTopics = [];
  }

  try {
    const report = await generateInterviewReport({
      courseSlug: String(session.course_slug),
      courseTitle: String(session.course_title),
      interviewType: String(session.interview_type) as InterviewType,
      difficulty: String(session.difficulty) as InterviewDifficulty,
      selectedTopics,
      completionStatus,
      turns,
    });

    db.prepare(
      `UPDATE interview_sessions
       SET status = ?, current_round = 'completed', ended_at = datetime('now'), elapsed_seconds = ?,
           overall_score = ?, technical_score = ?, conceptual_score = ?, problem_solving_score = ?,
           communication_score = ?, clarity_score = ?, fluency_indicator_score = ?,
           correct_count = ?, partial_count = ?, incorrect_count = ?, report_json = ?
       WHERE id = ? AND user_id = ?`
    ).run(
      completionStatus,
      safeElapsed,
      report.overallScore,
      report.scores.technicalKnowledge,
      report.scores.conceptualUnderstanding,
      report.scores.problemSolving,
      report.scores.communicationSkills,
      report.scores.answerClarity,
      report.scores.fluencyIndicatorApproximate,
      report.counts.correct,
      report.counts.partial,
      report.counts.incorrect,
      JSON.stringify(report),
      sessionId,
      userId
    );

    const xpEarned = report.counts.attempted > 0 ? Math.max(25, Math.round(report.overallScore * 0.75)) : 0;
    if (xpEarned > 0) {
      awardXp(userId, xpEarned);
      recordDailyActivity(userId);
      evaluateAndUnlockAchievements(userId);
    }

    const updatedSession = getOwnedSession(sessionId, userId);
    res.json({
      session: updatedSession,
      report,
      xpEarned,
    });
  } catch (err) {
    console.error('[Interview Complete Error]', err);
    if (err instanceof AIConfigurationError) {
      res.status(err.statusCode).json({ error: err.message, aiUnavailable: true });
      return;
    }
    res.status(500).json({ error: 'Unable to generate interview evaluation report.' });
  }
});

// 7. WebRTC External Video Avatar Streaming Endpoints (HeyGen / D-ID)
interviewsRouter.post('/sessions/:id/avatar/session', requireAuth, async (req: AuthRequest, res) => {
  const session = getOwnedSession(String(req.params.id), req.user!.id);
  if (!session) {
    res.status(404).json({ error: 'Interview session not found.' });
    return;
  }
  try {
    const streamSession = await createAvatarStreamingSession();
    res.json(streamSession);
  } catch (err) {
    if (err instanceof AvatarConfigurationError) {
      res.status(err.statusCode).json({ error: err.message, avatarUnavailable: true });
      return;
    }
    res.status(500).json({ error: 'Failed to create WebRTC avatar session.' });
  }
});

interviewsRouter.post('/sessions/:id/avatar/start', requireAuth, async (req: AuthRequest, res) => {
  const session = getOwnedSession(String(req.params.id), req.user!.id);
  if (!session) {
    res.status(404).json({ error: 'Interview session not found.' });
    return;
  }
  const { provider, externalSessionId, sdpAnswer, didSessionId } = req.body as {
    provider?: AvatarProviderName;
    externalSessionId?: string;
    sdpAnswer?: unknown;
    didSessionId?: string;
  };
  if (!provider || !externalSessionId || !sdpAnswer) {
    res.status(400).json({ error: 'Missing WebRTC answer parameters.' });
    return;
  }
  try {
    await startAvatarStreamingSession({ provider, externalSessionId, sdpAnswer, didSessionId });
    res.json({ ok: true });
  } catch (err) {
    if (err instanceof AvatarConfigurationError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: 'Failed to start WebRTC avatar stream.' });
  }
});

interviewsRouter.post('/sessions/:id/avatar/ice', requireAuth, async (req: AuthRequest, res) => {
  const session = getOwnedSession(String(req.params.id), req.user!.id);
  if (!session) {
    res.status(404).json({ error: 'Interview session not found.' });
    return;
  }
  const { provider, externalSessionId, candidate, didSessionId } = req.body as {
    provider?: AvatarProviderName;
    externalSessionId?: string;
    candidate?: unknown;
    didSessionId?: string;
  };
  if (!provider || !externalSessionId || !candidate) {
    res.status(400).json({ error: 'Missing ICE candidate payload.' });
    return;
  }
  await sendAvatarIceCandidate({ provider, externalSessionId, candidate, didSessionId }).catch(() => {});
  res.json({ ok: true });
});

interviewsRouter.post('/sessions/:id/avatar/speak', requireAuth, async (req: AuthRequest, res) => {
  const session = getOwnedSession(String(req.params.id), req.user!.id);
  if (!session) {
    res.status(404).json({ error: 'Interview session not found.' });
    return;
  }
  const { provider, externalSessionId, text, didSessionId } = req.body as {
    provider?: AvatarProviderName;
    externalSessionId?: string;
    text?: string;
    didSessionId?: string;
  };
  if (!provider || !externalSessionId || !text) {
    res.status(400).json({ error: 'Missing speech payload.' });
    return;
  }
  try {
    await speakAvatarText({ provider, externalSessionId, text, didSessionId });
    res.json({ ok: true });
  } catch (err) {
    if (err instanceof AvatarConfigurationError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: 'Failed to send speech to video avatar.' });
  }
});

interviewsRouter.post('/sessions/:id/avatar/stop', requireAuth, async (req: AuthRequest, res) => {
  const session = getOwnedSession(String(req.params.id), req.user!.id);
  if (!session) {
    res.status(404).json({ error: 'Interview session not found.' });
    return;
  }
  const { provider, externalSessionId, didSessionId } = req.body as {
    provider?: AvatarProviderName;
    externalSessionId?: string;
    didSessionId?: string;
  };
  if (provider && externalSessionId) {
    await stopAvatarStreamingSession({ provider, externalSessionId, didSessionId });
  }
  res.json({ ok: true });
});
