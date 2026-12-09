import { db } from '../db.ts';
import { AIConfigurationError } from './aiTutor.ts';

export type InterviewType = 'technical' | 'hr' | 'complete' | 'topic_practice';
export type InterviewDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'job_ready';
export type InterviewRound = 'introduction' | 'technical' | 'practical' | 'hr' | 'follow_up' | 'completed';

export interface CurriculumTopicContext {
  slug: string;
  title: string;
  topicCategory: string;
  courseTitle: string;
  completed: boolean;
}

export interface InterviewTurnRecord {
  id: string;
  turn_index: number;
  round_name: string;
  question_category: string;
  speaker: 'interviewer' | 'student';
  content: string;
  input_mode: string;
  speaking_duration_ms: number;
  word_count: number;
  evaluation_verdict: string | null;
  evaluation_notes: string | null;
  what_was_correct: string | null;
  what_was_missing: string | null;
  suggested_better_answer: string | null;
}

export interface GeneratedReport {
  overallScore: number;
  completionStatus: 'completed' | 'ended_early';
  scores: {
    technicalKnowledge: number;
    conceptualUnderstanding: number;
    problemSolving: number;
    communicationSkills: number;
    answerClarity: number;
    fluencyIndicatorApproximate: number;
  };
  fluencyIndicatorNote: string;
  counts: {
    attempted: number;
    correct: number;
    partial: number;
    incorrect: number;
  };
  strongTopics: string[];
  weakTopics: string[];
  correctHighlights: string[];
  missedConcepts: string[];
  areasForImprovement: string[];
  personalizedSuggestions: string[];
  recommendedLessons: Array<{ slug: string; title: string; reason: string }>;
  questionReviews: Array<{
    question: string;
    studentAnswer: string;
    verdict: string;
    whatWasCorrect: string;
    whatWasMissing: string;
    suggestedBetterAnswer: string;
    roundName: string;
  }>;
}

async function callStructuredJsonAI<T>(params: {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
}): Promise<T> {
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();

  if (!geminiKey && !openaiKey) {
    throw new AIConfigurationError(
      'AI Live Interview requires GEMINI_API_KEY (recommended) or OPENAI_API_KEY in server .env to conduct intelligent interviews.',
      503
    );
  }

  const parseJsonSafe = (raw: string): T => {
    const cleaned = raw
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    return JSON.parse(cleaned) as T;
  };

  if (geminiKey) {
    const requestedModel = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
    const candidateModels = Array.from(
      new Set([
        requestedModel,
        'gemini-3.5-flash-lite',
        'gemini-3.5-flash',
        'gemini-3.6-flash',
        'gemini-3.7-flash',
        'gemini-3.8-flash',
        'gemini-4-hydrogen',
        'gemini-3.1-flash-lite',
      ])
    );

    let lastStatus = 502;
    let lastReason = 'Unable to reach Gemini API.';

    for (const model of candidateModels) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`;
      let resp: Response;
      try {
        resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(25000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: params.systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: params.userPrompt }] }],
            generationConfig: {
              temperature: params.temperature ?? 0.45,
              maxOutputTokens: params.maxTokens ?? 1400,
              responseMimeType: 'application/json',
            },
          }),
        });
      } catch (err) {
        lastStatus = 502;
        lastReason = err instanceof Error && err.name === 'TimeoutError' ? 'Request timed out' : 'Network error';
        continue;
      }

      if (!resp.ok) {
        const errBody = await resp.text().catch(() => '');
        lastStatus = resp.status;
        lastReason = errBody.slice(0, 220);
        // Try next available Gemini model on 404, 429, or 503 capacity spikes
        if (resp.status === 404 || resp.status === 429 || resp.status === 503) {
          if (resp.status !== 404) {
            await new Promise((r) => setTimeout(r, 250));
          }
          continue;
        }
        throw new AIConfigurationError(`Gemini API error (${resp.status}): ${lastReason}`, 502);
      }

      const data = (await resp.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!text) {
        lastStatus = 502;
        lastReason = `Empty candidate from ${model}`;
        continue;
      }
      try {
        return parseJsonSafe(text);
      } catch (parseErr) {
        lastStatus = 502;
        lastReason = `Invalid JSON response from ${model}: ${parseErr instanceof Error ? parseErr.message : 'parse error'}`;
        continue;
      }
    }
    const friendly =
      lastStatus === 503 || lastStatus === 429
        ? 'Gemini AI servers are experiencing temporary high demand across fallback models. Please try again in a few seconds.'
        : `Gemini API error (${lastStatus}): ${lastReason}`;
    throw new AIConfigurationError(friendly, 503);
  }

  // OpenAI fallback
  const openaiModel = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${openaiKey}`,
    },
    signal: AbortSignal.timeout(25000),
    body: JSON.stringify({
      model: openaiModel,
      temperature: params.temperature ?? 0.45,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: params.systemPrompt },
        { role: 'user', content: params.userPrompt },
      ],
    }),
  });

  if (!resp.ok) {
    const errBody = await resp.text().catch(() => '');
    throw new AIConfigurationError(`OpenAI API error (${resp.status}): ${errBody.slice(0, 220)}`, 502);
  }
  const data = (await resp.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new AIConfigurationError('OpenAI returned empty interview response.', 502);
  return parseJsonSafe(text);
}

class AvatarOrAiParseError extends AIConfigurationError {
  constructor(msg: string) {
    super(msg, 502);
  }
}

export function getCurriculumTopicsForInterview(userId: string, courseSlug: string): CurriculumTopicContext[] {
  const completedIds = new Set(
    (
      db.prepare("SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND status = 'completed'").all(userId) as Array<{
        lesson_id: string;
      }>
    ).map((r) => r.lesson_id)
  );

  if (courseSlug === 'python-libraries') {
    const libs = db
      .prepare('SELECT id, slug, name, category FROM library_courses ORDER BY order_index ASC')
      .all() as Array<{ id: string; slug: string; name: string; category: string }>;
    const attemptedLibIds = new Set(
      (
        db
          .prepare(
            `SELECT DISTINCT q.library_course_id as lid FROM quiz_attempts qa
             JOIN quizzes q ON q.id = qa.quiz_id
             WHERE qa.user_id = ? AND qa.passed = 1 AND q.library_course_id IS NOT NULL`
          )
          .all(userId) as Array<{ lid: string }>
      ).map((r) => r.lid)
    );
    return libs.map((l) => ({
      slug: l.slug,
      title: l.name,
      topicCategory: l.category || 'libraries',
      courseTitle: 'Python Libraries',
      completed: attemptedLibIds.has(l.id),
    }));
  }

  const courseFilterSql =
    courseSlug === 'all-python'
      ? ''
      : 'AND c.slug = ?';

  const rows = db
    .prepare(
      `SELECT l.id, l.slug, l.title, l.topic_category, c.title as course_title
       FROM lessons l
       JOIN courses c ON c.id = l.course_id
       WHERE l.is_published = 1 ${courseFilterSql}
       ORDER BY c.order_index ASC, l.order_index ASC`
    )
    .all(...(courseSlug === 'all-python' ? [] : [courseSlug])) as Array<{
    id: string;
    slug: string;
    title: string;
    topic_category: string;
    course_title: string;
  }>;

  return rows.map((r) => ({
    slug: r.slug,
    title: r.title,
    topicCategory: r.topic_category,
    courseTitle: r.course_title,
    completed: completedIds.has(r.id),
  }));
}

export async function generateInterviewOpening(params: {
  studentName: string;
  interviewType: InterviewType;
  courseTitle: string;
  difficulty: InterviewDifficulty;
  selectedTopics: string[];
  durationMinutes: number;
}): Promise<{
  roundName: InterviewRound;
  questionCategory: string;
  spokenMessage: string;
}> {
  const firstRound: InterviewRound =
    params.interviewType === 'hr'
      ? 'hr'
      : params.interviewType === 'topic_practice'
      ? 'technical'
      : 'introduction';

  const systemPrompt = [
    'You are Alex, a warm, realistic Senior Interviewer at CodeBloom conducting a live 1-on-1 video mock interview.',
    'Speak naturally as in a real spoken video call (no markdown bullet lists, no code blocks with backticks, concise natural spoken sentences under 75 words).',
    'Match the requested interview type, course, difficulty, and selected topics strictly.',
    'Never reveal answers or act like a multiple-choice quiz.',
    'Return ONLY JSON with keys: "roundName", "questionCategory", "spokenMessage".',
  ].join('\n');

  const userPrompt = JSON.stringify({
    task: 'Start the live interview with a natural greeting, brief introduction ("My name is Alex..."), and your very first opening question.',
    studentFirstName: params.studentName.split(' ')[0] || 'there',
    interviewType: params.interviewType,
    courseTitle: params.courseTitle,
    difficulty: params.difficulty,
    selectedTopics: params.selectedTopics.slice(0, 12),
    durationMinutes: params.durationMinutes,
    targetFirstRound: firstRound,
  });

  const out = await callStructuredJsonAI<{
    roundName?: string;
    questionCategory?: string;
    spokenMessage: string;
  }>({ systemPrompt, userPrompt, temperature: 0.5, maxTokens: 450 });

  return {
    roundName: (['introduction', 'technical', 'practical', 'hr', 'follow_up'].includes(out.roundName || '')
      ? out.roundName
      : firstRound) as InterviewRound,
    questionCategory: out.questionCategory || (firstRound === 'hr' ? 'hr_behavioral' : 'intro'),
    spokenMessage: out.spokenMessage.trim(),
  };
}

export async function processInterviewTurn(params: {
  studentName: string;
  interviewType: InterviewType;
  courseTitle: string;
  difficulty: InterviewDifficulty;
  selectedTopics: string[];
  durationMinutes: number;
  elapsedSeconds: number;
  currentRound: InterviewRound;
  turns: InterviewTurnRecord[];
  lastQuestion: string;
  lastQuestionRound: string;
  studentAnswer: string;
}): Promise<{
  evaluation: {
    verdict: 'correct' | 'partial' | 'incorrect' | 'skipped' | 'intro';
    notes: string;
    whatWasCorrect: string;
    whatWasMissing: string;
    suggestedBetterAnswer: string;
  };
  interviewerReaction: string;
  nextAction: 'follow_up' | 'next_question' | 'end_interview';
  nextRound: InterviewRound;
  questionCategory: string;
  nextQuestion: string;
}> {
  const interviewerQuestionsAsked = params.turns
    .filter((t) => t.speaker === 'interviewer')
    .map((t) => t.content);

  const studentAnswerCount = params.turns.filter((t) => t.speaker === 'student').length + 1;
  const maxSuggestedQuestions =
    params.durationMinutes <= 10 ? 6 : params.durationMinutes <= 15 ? 8 : params.durationMinutes <= 20 ? 11 : 14;
  const timeRemainingSeconds = Math.max(0, params.durationMinutes * 60 - params.elapsedSeconds);
  const shouldWrapSoon = timeRemainingSeconds < 45 || studentAnswerCount >= maxSuggestedQuestions;

  const roundGuideByType: Record<InterviewType, string> = {
    technical: 'Progress across introduction (1 turn if not done) -> technical -> practical -> follow_up.',
    hr: 'Stay strictly in hr behavioral rounds (strengths/weaknesses, teamwork, conflict resolution, goals, situational behavior) with natural follow-ups.',
    complete: 'Follow realistic job interview progression: introduction -> technical -> practical -> hr -> closing.',
    topic_practice: 'Focus deeply on technical, conceptual, debugging, code-output, and scenario questions across the selected topics with targeted follow-ups.',
  };

  const difficultyGuide: Record<InterviewDifficulty, string> = {
    beginner: 'Keep questions foundational, encouraging, and clear. Never embarrass the student if they say they do not know; say "That is alright, let us move to the next question."',
    intermediate: 'Ask conceptual, comparison, and real-world usage questions with probing follow-ups ("Can you give an example?", "Why choose X over Y?").',
    advanced: 'Ask deep Python internals, edge cases, complexity, debugging, and design trade-offs with rigorous cross-questioning.',
    job_ready: 'Simulate a genuine company hiring bar: realistic greeting, crisp cross-questioning, real-world debugging scenarios, and professional HR closing. Never spoil answers during the interview.',
  };

  const recentTranscript = params.turns.slice(-10).map((t) => ({
    speaker: t.speaker,
    round: t.round_name,
    content: t.content,
  }));

  const systemPrompt = [
    'You are Alex, a professional human interviewer conducting a live CodeBloom video interview.',
    'Evaluate the student’s latest spoken answer accurately and privately (stored for post-interview review, NOT spoken aloud verbatim — do NOT reveal the correct answer during the interview!).',
    'Speak naturally like a real video interviewer: keep interviewerReaction + nextQuestion concise, natural, and conversational (under 75 words combined, zero markdown bullets or backticks).',
    'CRITICAL RULES:',
    '1. NEVER repeat or paraphrase any question listed in alreadyAskedQuestions.',
    '2. Ask questions strictly relevant to courseTitle and selectedTopics (unless current round is introduction or hr).',
    '3. If the student gave a partial or interesting answer, prefer nextAction="follow_up" to probe deeper ("Why would you prefer...", "What happens if...").',
    '4. If student says "I don\'t know" or skips, set verdict="skipped", react kindly ("That\'s alright, let\'s move to the next question."), and move smoothly to the next topic.',
    '5. When shouldWrapSoon is true, set nextAction="end_interview", nextRound="completed", and deliver a warm professional closing thank-you.',
    roundGuideByType[params.interviewType],
    difficultyGuide[params.difficulty],
    'Return ONLY valid JSON with exact shape:',
    '{',
    '  "evaluation": { "verdict": "correct|partial|incorrect|skipped|intro", "notes": "string", "whatWasCorrect": "string", "whatWasMissing": "string", "suggestedBetterAnswer": "string" },',
    '  "interviewerReaction": "1 natural short sentence reacting to what they just said",',
    '  "nextAction": "follow_up|next_question|end_interview",',
    '  "nextRound": "introduction|technical|practical|hr|follow_up|completed",',
    '  "questionCategory": "conceptual|definition|comparison|syntax|output_prediction|debugging|logical|real_world|scenario|problem_solving|hr_behavioral|intro",',
    '  "nextQuestion": "next spoken interview question or closing statement"',
    '}',
  ].join('\n');

  const userPrompt = JSON.stringify({
    courseTitle: params.courseTitle,
    interviewType: params.interviewType,
    difficulty: params.difficulty,
    selectedTopics: params.selectedTopics.slice(0, 14),
    currentRound: params.currentRound,
    lastQuestionRound: params.lastQuestionRound,
    lastQuestion: params.lastQuestion,
    latestStudentAnswer: params.studentAnswer,
    recentTranscript,
    alreadyAskedQuestions: interviewerQuestionsAsked,
    studentAnswerCount,
    shouldWrapSoon,
  });

  const out = await callStructuredJsonAI<{
    evaluation: {
      verdict?: string;
      notes?: string;
      whatWasCorrect?: string;
      whatWasMissing?: string;
      suggestedBetterAnswer?: string;
    };
    interviewerReaction: string;
    nextAction: 'follow_up' | 'next_question' | 'end_interview';
    nextRound: string;
    questionCategory: string;
    nextQuestion: string;
  }>({ systemPrompt, userPrompt, temperature: 0.45, maxTokens: 900 });

  const validVerdicts = new Set(['correct', 'partial', 'incorrect', 'skipped', 'intro']);
  const verdict = (validVerdicts.has(out.evaluation?.verdict || '') ? out.evaluation.verdict : 'partial') as
    | 'correct'
    | 'partial'
    | 'incorrect'
    | 'skipped'
    | 'intro';

  const validRounds = new Set(['introduction', 'technical', 'practical', 'hr', 'follow_up', 'completed']);
  const nextRound = (
    out.nextAction === 'end_interview'
      ? 'completed'
      : validRounds.has(out.nextRound)
      ? out.nextRound
      : 'technical'
  ) as InterviewRound;

  return {
    evaluation: {
      verdict,
      notes: out.evaluation?.notes || '',
      whatWasCorrect: out.evaluation?.whatWasCorrect || 'Attempted response.',
      whatWasMissing: out.evaluation?.whatWasMissing || '',
      suggestedBetterAnswer: out.evaluation?.suggestedBetterAnswer || '',
    },
    interviewerReaction: (out.interviewerReaction || 'Got it, thank you.').trim(),
    nextAction: out.nextAction || 'next_question',
    nextRound,
    questionCategory: out.questionCategory || 'conceptual',
    nextQuestion: (out.nextQuestion || 'Thank you for participating in this interview!').trim(),
  };
}

export async function generateInterviewReport(params: {
  courseSlug: string;
  courseTitle: string;
  interviewType: InterviewType;
  difficulty: InterviewDifficulty;
  selectedTopics: string[];
  completionStatus: 'completed' | 'ended_early';
  turns: InterviewTurnRecord[];
}): Promise<GeneratedReport> {
  // Pair interviewer questions with student answers cleanly
  const pairs: Array<{
    question: string;
    roundName: string;
    studentAnswer: string;
    verdict: string;
    whatWasCorrect: string;
    whatWasMissing: string;
    suggestedBetterAnswer: string;
    wordCount: number;
    speakingDurationMs: number;
  }> = [];

  for (let i = 0; i < params.turns.length; i++) {
    const turn = params.turns[i];
    if (turn.speaker !== 'interviewer') continue;
    const nextTurn = params.turns[i + 1];
    if (!nextTurn || nextTurn.speaker !== 'student') continue;
    pairs.push({
      question: turn.content,
      roundName: turn.round_name,
      studentAnswer: nextTurn.content,
      verdict: nextTurn.evaluation_verdict || 'partial',
      whatWasCorrect: nextTurn.what_was_correct || '',
      whatWasMissing: nextTurn.what_was_missing || '',
      suggestedBetterAnswer: nextTurn.suggested_better_answer || '',
      wordCount: nextTurn.word_count || nextTurn.content.trim().split(/\s+/).filter(Boolean).length,
      speakingDurationMs: nextTurn.speaking_duration_ms || 0,
    });
  }

  // Observable speaking indicators (strictly non-psychological, computed from word count & pace)
  const totalWords = pairs.reduce((s, p) => s + p.wordCount, 0);
  const avgWords = pairs.length > 0 ? totalWords / pairs.length : 0;
  const skippedOrEmpty = pairs.filter((p) => p.verdict === 'skipped' || p.wordCount < 3).length;
  const fluencyApprox =
    pairs.length === 0
      ? 0
      : Math.max(20, Math.min(96, Math.round(45 + Math.min(35, avgWords * 1.4) - skippedOrEmpty * 10)));

  const gradedPairs = pairs.filter((p) => p.verdict !== 'intro');
  const correctCount = gradedPairs.filter((p) => p.verdict === 'correct').length;
  const partialCount = gradedPairs.filter((p) => p.verdict === 'partial').length;
  const incorrectCount = gradedPairs.filter((p) => p.verdict === 'incorrect' || p.verdict === 'skipped').length;

  // Fetch actual CodeBloom lessons for real lesson recommendations
  const availableLessons = db
    .prepare(
      `SELECT l.slug, l.title, l.topic_category
       FROM lessons l JOIN courses c ON c.id = l.course_id
       WHERE l.is_published = 1 ${params.courseSlug !== 'all-python' && params.courseSlug !== 'python-libraries' ? 'AND c.slug = ?' : ''}
       ORDER BY l.order_index ASC LIMIT 40`
    )
    .all(
      ...(params.courseSlug !== 'all-python' && params.courseSlug !== 'python-libraries' ? [params.courseSlug] : [])
    ) as Array<{ slug: string; title: string; topic_category: string }>;

  // Select up to 18 representative Q&A pairs for detailed AI evaluation so long live sessions never overflow output tokens.
  const indexedPairs = pairs.map((p, idx) => ({ pairIndex: idx, ...p }));
  const pairsForAI =
    indexedPairs.length <= 18
      ? indexedPairs
      : [
          ...indexedPairs.slice(0, 2),
          ...indexedPairs
            .slice(2)
            .filter((p) => p.wordCount >= 3)
            .slice(-14),
          ...indexedPairs.slice(-2),
        ].filter((p, i, arr) => arr.findIndex((x) => x.pairIndex === p.pairIndex) === i);

  const trimSnippet = (text: string, maxLen: number) =>
    text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text;

  const systemPrompt = [
    'You are an objective CodeBloom Interview Evaluator.',
    'Evaluate ONLY the actual transcript provided below. Never invent answers the student did not say.',
    'Choose recommendedLessons strictly from the provided availableLessons slugs.',
    'Compute realistic 0-100 integer scores grounded in the actual answers (if few/poor answers were given, reflect that honestly; if strong answers were given, score appropriately).',
    'Evaluate each provided item in qaPairs inside "pairEvaluations" referencing its "pairIndex", with concise 1-sentence whatWasCorrect, whatWasMissing, and suggestedBetterAnswer (<= 22 words each).',
    'Return ONLY valid JSON with exact keys:',
    '{',
    '  "overallScore": number,',
    '  "technicalKnowledge": number,',
    '  "conceptualUnderstanding": number,',
    '  "problemSolving": number,',
    '  "communicationSkills": number,',
    '  "answerClarity": number,',
    '  "strongTopics": string[],',
    '  "weakTopics": string[],',
    '  "correctHighlights": string[],',
    '  "missedConcepts": string[],',
    '  "areasForImprovement": string[],',
    '  "personalizedSuggestions": string[],',
    '  "recommendedLessons": [{ "slug": string, "title": string, "reason": string }],',
    '  "pairEvaluations": [{ "pairIndex": number, "verdict": "correct|partial|incorrect|skipped|intro", "whatWasCorrect": string, "whatWasMissing": string, "suggestedBetterAnswer": string }]',
    '}',
  ].join('\n');

  const compactQaForAI = pairsForAI.map((p) => ({
    pairIndex: p.pairIndex,
    round: p.roundName,
    question: trimSnippet(p.question, 240),
    studentAnswer: trimSnippet(p.studentAnswer, 320),
    verdict: p.verdict,
    wordCount: p.wordCount,
  }));

  const userPrompt = JSON.stringify({
    courseTitle: params.courseTitle,
    interviewType: params.interviewType,
    difficulty: params.difficulty,
    selectedTopics: params.selectedTopics,
    completionStatus: params.completionStatus,
    counts: { attempted: gradedPairs.length, correct: correctCount, partial: partialCount, incorrect: incorrectCount },
    totalPairsRecorded: pairs.length,
    qaPairs: compactQaForAI,
    availableLessons: availableLessons.slice(0, 20),
  });

  type AIReportShape = {
    overallScore: number;
    technicalKnowledge: number;
    conceptualUnderstanding: number;
    problemSolving: number;
    communicationSkills: number;
    answerClarity: number;
    strongTopics: string[];
    weakTopics: string[];
    correctHighlights: string[];
    missedConcepts: string[];
    areasForImprovement: string[];
    personalizedSuggestions: string[];
    recommendedLessons: Array<{ slug: string; title: string; reason: string }>;
    pairEvaluations?: Array<{
      pairIndex?: number;
      verdict?: string;
      whatWasCorrect?: string;
      whatWasMissing?: string;
      suggestedBetterAnswer?: string;
    }>;
  };

  let aiReport: AIReportShape;
  try {
    aiReport = await callStructuredJsonAI<AIReportShape>({
      systemPrompt,
      userPrompt,
      temperature: 0.25,
      maxTokens: 4096,
    });
  } catch {
    // Tier-1 compact retry without per-pair arrays so large sessions never trap the student inside the room
    try {
      const compactSystem = [
        'You are an objective CodeBloom Interview Evaluator.',
        'Evaluate ONLY the transcript provided. Return ONLY valid JSON (no pairEvaluations needed):',
        '{ "overallScore": number, "technicalKnowledge": number, "conceptualUnderstanding": number, "problemSolving": number, "communicationSkills": number, "answerClarity": number, "strongTopics": string[], "weakTopics": string[], "correctHighlights": string[], "missedConcepts": string[], "areasForImprovement": string[], "personalizedSuggestions": string[], "recommendedLessons": [{ "slug": string, "title": string, "reason": string }] }',
      ].join('\n');
      const compactUser = JSON.stringify({
        courseTitle: params.courseTitle,
        interviewType: params.interviewType,
        difficulty: params.difficulty,
        selectedTopics: params.selectedTopics.slice(0, 8),
        completionStatus: params.completionStatus,
        counts: { attempted: gradedPairs.length, correct: correctCount, partial: partialCount, incorrect: incorrectCount },
        qaPairs: compactQaForAI.slice(-10),
        availableLessons: availableLessons.slice(0, 12),
      });
      aiReport = await callStructuredJsonAI<AIReportShape>({
        systemPrompt: compactSystem,
        userPrompt: compactUser,
        temperature: 0.25,
        maxTokens: 1800,
      });
    } catch {
      // Tier-2 deterministic rubric summary strictly from observed transcript metrics when upstream AI is unavailable
      const substantivePairs = gradedPairs.filter((p) => p.wordCount >= 4).length;
      const baseScore =
        gradedPairs.length === 0
          ? 0
          : Math.max(
              15,
              Math.min(
                85,
                Math.round(
                  ((correctCount + partialCount * 0.6) / gradedPairs.length) * 75 +
                    Math.min(20, (substantivePairs / Math.max(1, gradedPairs.length)) * 20)
                )
              )
            );
      const fallbackLessons = availableLessons.slice(0, 3).map((l) => ({
        slug: l.slug,
        title: l.title,
        reason: `Recommended next review for ${params.courseTitle} interview preparation.`,
      }));
      aiReport = {
        overallScore: baseScore,
        technicalKnowledge: baseScore,
        conceptualUnderstanding: baseScore,
        problemSolving: Math.max(0, Math.min(100, baseScore - 4)),
        communicationSkills: fluencyApprox,
        answerClarity: Math.round((baseScore + fluencyApprox) / 2),
        strongTopics: substantivePairs > 0 ? params.selectedTopics.slice(0, 3) : [],
        weakTopics: gradedPairs.length === 0 ? params.selectedTopics.slice(0, 3) : [],
        correctHighlights:
          substantivePairs > 0
            ? [`Completed ${substantivePairs} spoken interview response(s) across ${pairs.length} exchange(s).`]
            : [],
        missedConcepts:
          gradedPairs.length === 0
            ? ['Interview ended before technical questions were answered.']
            : ['Review full Q&A breakdown below to deepen technical explanations and examples.'],
        areasForImprovement: [
          'Include concise Python syntax or complexity details when explaining concepts.',
          'Walk through an example input/output step-by-step during technical questions.',
        ],
        personalizedSuggestions: [
          'AI detailed scoring was temporarily overloaded, so this report summarizes your recorded session transcript and turn metrics.',
          `Practice another ${params.difficulty.replace('_', ' ')} ${params.courseTitle} mock interview to reinforce key concepts.`,
        ],
        recommendedLessons: fallbackLessons,
      };
    }
  }

  const clampScore = (n: unknown, fallback = 0) =>
    typeof n === 'number' && !Number.isNaN(n) ? Math.max(0, Math.min(100, Math.round(n))) : fallback;

  const validLessonSlugs = new Set(availableLessons.map((l) => l.slug));
  const safeRecommended = (aiReport.recommendedLessons || [])
    .filter((r) => r && validLessonSlugs.has(r.slug))
    .slice(0, 4);

  const evalByIndex = new Map<number, NonNullable<AIReportShape['pairEvaluations']>[number]>();
  (aiReport.pairEvaluations || []).forEach((ev, arrayIdx) => {
    if (!ev) return;
    const mappedIndex =
      typeof ev.pairIndex === 'number' && Number.isInteger(ev.pairIndex) && ev.pairIndex >= 0 && ev.pairIndex < pairs.length
        ? ev.pairIndex
        : pairsForAI[arrayIdx]?.pairIndex ?? arrayIdx;
    evalByIndex.set(mappedIndex, ev);
  });

  const reviewedPairs = pairs.map((p, idx) => {
    const ev = evalByIndex.get(idx);
    const verdict = ev?.verdict || p.verdict || 'partial';
    return {
      question: p.question,
      studentAnswer: p.studentAnswer,
      verdict,
      whatWasCorrect: ev?.whatWasCorrect || p.whatWasCorrect || 'Spoken response recorded.',
      whatWasMissing: ev?.whatWasMissing || p.whatWasMissing || 'None noted.',
      suggestedBetterAnswer: ev?.suggestedBetterAnswer || p.suggestedBetterAnswer || '',
      roundName: p.roundName,
    };
  });

  const finalGraded = reviewedPairs.filter((p) => p.verdict !== 'intro');
  const finalCorrect = finalGraded.filter((p) => p.verdict === 'correct').length;
  const finalPartial = finalGraded.filter((p) => p.verdict === 'partial').length;
  const finalIncorrect = finalGraded.filter((p) => p.verdict === 'incorrect' || p.verdict === 'skipped').length;

  return {
    overallScore: clampScore(
      aiReport.overallScore,
      finalGraded.length === 0 ? 0 : Math.round(((finalCorrect + finalPartial * 0.5) / finalGraded.length) * 100)
    ),
    completionStatus: params.completionStatus,
    scores: {
      technicalKnowledge: clampScore(aiReport.technicalKnowledge),
      conceptualUnderstanding: clampScore(aiReport.conceptualUnderstanding),
      problemSolving: clampScore(aiReport.problemSolving),
      communicationSkills: clampScore(aiReport.communicationSkills),
      answerClarity: clampScore(aiReport.answerClarity),
      fluencyIndicatorApproximate: fluencyApprox,
    },
    fluencyIndicatorNote:
      'Approximate speaking indicator based solely on observable response length, completeness, and turn-taking cadence (does not measure psychological state).',
    counts: {
      attempted: finalGraded.length,
      correct: finalCorrect,
      partial: finalPartial,
      incorrect: finalIncorrect,
    },
    strongTopics: aiReport.strongTopics || [],
    weakTopics: aiReport.weakTopics || [],
    correctHighlights: aiReport.correctHighlights || [],
    missedConcepts: aiReport.missedConcepts || [],
    areasForImprovement: aiReport.areasForImprovement || [],
    personalizedSuggestions: aiReport.personalizedSuggestions || [],
    recommendedLessons: safeRecommended,
    questionReviews: reviewedPairs,
  };
}
