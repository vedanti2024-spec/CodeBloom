import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEST_DB = path.resolve(__dirname, 'test-codebloom.sqlite');
if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
process.env.SQLITE_PATH = TEST_DB;

const { createApp } = await import('../index.ts');

let server: ReturnType<ReturnType<typeof createApp>['listen']>;
let baseUrl = '';

test.before(async () => {
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}/api`;
      }
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  for (const suffix of ['', '-wal', '-shm']) {
    if (fs.existsSync(TEST_DB + suffix)) {
      try {
        fs.unlinkSync(TEST_DB + suffix);
      } catch {
        // ignore Windows lock cleanup race
      }
    }
  }
});

async function req(pathname: string, options: RequestInit = {}, token?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const resp = await fetch(`${baseUrl}${pathname}`, { ...options, headers });
  const body = (await resp.json().catch(() => ({}))) as Record<string, unknown>;
  return { status: resp.status, body };
}

test('Full-stack end-to-end journey: auth, courses, quiz, saved code, DNA, admin RBAC', async () => {
  // 1. Health
  const health = await req('/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.status, 'ok');

  // 2a. Weak password rejected strictly
  const weakReg = await req('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: 'weak@codebloom.test',
      username: 'weak_user',
      fullName: 'Weak User',
      password: 'password123',
    }),
  });
  assert.equal(weakReg.status, 400);

  // 2b. Register student with strong password (without requiring username — auto-derived!)
  const reg = await req('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: 'student1@codebloom.test',
      fullName: 'Student One',
      password: 'StrongPassword123!',
      preferredLanguage: 'en',
    }),
  });
  assert.equal(reg.status, 201);
  const token = String(reg.body.token);
  const student1Id = String((reg.body.user as { id: string }).id);
  assert.ok(token.length > 20);

  // 3. Verify email
  const ver = await req(
    '/auth/verify-email',
    { method: 'POST', body: JSON.stringify({ token: reg.body.devVerificationToken }) },
    token
  );
  assert.equal(ver.status, 200);
  assert.equal(ver.body.verified, true);

  // 4. Initial dashboard starts at 0 XP (no hardcoded sample data!)
  const dash0 = await req('/dashboard', {}, token);
  assert.equal(dash0.status, 200);
  const stats0 = dash0.body.stats as Record<string, number>;
  assert.equal(stats0.totalXp, 0);
  assert.equal(stats0.earnedBadges, 0);
  assert.equal(stats0.totalLessons, 71);

  // 5. Courses & Libraries loaded from DB
  const coursesRes = await req('/courses', {}, token);
  assert.equal(coursesRes.status, 200);
  assert.equal((coursesRes.body.courses as unknown[]).length, 3);

  const libsRes = await req('/libraries', {}, token);
  assert.equal(libsRes.status, 200);
  assert.equal((libsRes.body.libraries as unknown[]).length, 19);

  // Verify Beginner chapters are cleanly organized into 4 logical sections & check curriculum A-J depth across all 71 lessons + 19 libraries
  const begModulesCheck = (coursesRes.body.courses as Array<{
    slug: string;
    modules: Array<{ slug: string; title: string; lessons: Array<{ id: string }> }>;
  }>).find((c) => c.slug === 'beginner-python-basics')!;
  assert.deepEqual(
    begModulesCheck.modules.map((m) => m.slug),
    ['python-basics', 'control-flow', 'strings-lists', 'functions-basics']
  );

  const { BEGINNER_LESSONS } = await import('../data/beginnerLessons.ts');
  const { INTERMEDIATE_LESSONS } = await import('../data/intermediateLessons.ts');
  const { ADVANCED_LESSONS } = await import('../data/advancedLessons.ts');
  const { LIBRARIES_SEED } = await import('../data/librariesData.ts');
  const allSeedLessons = [...BEGINNER_LESSONS, ...INTERMEDIATE_LESSONS, ...ADVANCED_LESSONS];
  assert.equal(allSeedLessons.length, 71);
  for (const lesson of allSeedLessons) {
    const rc = lesson.richContent;
    assert.ok(rc, `${lesson.slug} missing richContent`);
    assert.ok(rc.learningObjectives && rc.learningObjectives.length >= 2, `${lesson.slug} missing learningObjectives`);
    assert.ok(rc.examples.length >= 3, `${lesson.slug} must have >= 3 examples (got ${rc.examples.length})`);
    assert.ok(rc.exercises.length >= 1, `${lesson.slug} missing exercises`);
    assert.ok(rc.summary && rc.summary.revisionNotes.length >= 2, `${lesson.slug} missing summary`);
  }
  const operatorsLesson = allSeedLessons.find((l) => l.slug === 'operators')!;
  assert.equal(operatorsLesson.richContent?.subtopics?.length, 7);

  assert.equal(LIBRARIES_SEED.length, 19);
  for (const lib of LIBRARIES_SEED) {
    const lrc = lib.richContent;
    assert.ok(lrc && lrc.learningObjectives && lrc.learningObjectives.length >= 2, `${lib.slug} missing learningObjectives`);
    assert.ok(lrc.bestPractices && lrc.bestPractices.length >= 2, `${lib.slug} missing bestPractices`);
    assert.ok(lrc.practicalExamples.length >= 2, `${lib.slug} missing practicalExamples`);
    assert.ok(lrc.summary && lrc.summary.revisionNotes.length >= 2, `${lib.slug} missing summary`);
    assert.ok(lrc.editablePractice, `${lib.slug} missing editablePractice`);
  }

  // 6. Verify Sequential Level Unlock Enforcement & Library Prerequisites
  const lockedInter = await req('/lessons/advanced-functions', {}, token);
  assert.equal(lockedInter.status, 403);
  assert.equal(lockedInter.body.locked, true);

  const lockedAssessment = await req('/courses/beginner-python-basics/assessment', {}, token);
  assert.equal(lockedAssessment.status, 403);

  const lockedLib = await req('/libraries/numpy', {}, token);
  assert.equal(lockedLib.status, 403);

  // 7. Open first lesson (with rich_content) & mark complete -> awards XP + unlocks Python Beginner badge
  const lessonRes = await req('/lessons/intro-to-python', {}, token);
  assert.equal(lessonRes.status, 200);
  const lessonObj = lessonRes.body.lesson as {
    id: string;
    rich_content: { detailedOverview: string[]; examples: unknown[]; commonMistakes: unknown[]; exercises: unknown[] };
  };
  assert.ok(lessonObj.rich_content.detailedOverview.length >= 4);
  assert.equal(lessonObj.rich_content.examples.length, 3);
  assert.ok(lessonObj.rich_content.commonMistakes.length >= 2);
  assert.ok(lessonObj.rich_content.exercises.length >= 3);
  const quizObj = lessonRes.body.quiz as { id: string; questions: unknown[] };

  const compRes = await req(
    `/lessons/${lessonObj.id}/complete`,
    { method: 'POST', body: JSON.stringify({ practiceCode: 'print("Hi")' }) },
    token
  );
  assert.equal(compRes.status, 200);
  assert.equal(compRes.body.xpAwarded, 25);
  assert.ok((compRes.body.newlyUnlockedAchievements as Array<{ slug: string }>).some((a) => a.slug === 'python-beginner'));

  // 7. Submit lesson quiz -> server-side grading
  const quizSub = await req(
    `/quizzes/${quizObj.id}/submit`,
    { method: 'POST', body: JSON.stringify({ answers: [0, 1] }) },
    token
  );
  assert.equal(quizSub.status, 200);
  assert.equal(quizSub.body.passed, true);
  assert.equal(quizSub.body.score, 2);

  // 8. Dashboard now reflects updated XP & badges from DB
  const dash1 = await req('/dashboard', {}, token);
  const stats1 = dash1.body.stats as Record<string, number>;
  assert.equal(stats1.totalXp, 105); // 25 lesson + 50 badge bonus + 30 quiz
  assert.equal(stats1.earnedBadges, 1);
  assert.equal(stats1.currentStreak, 1);

  // 9. Learning DNA reflects real analytics
  const dna = await req('/analytics/dna', {}, token);
  assert.equal(dna.status, 200);
  assert.ok((dna.body.topics as unknown[]).length > 0);

  // 10. Save / Load / Delete Playground code
  const saveRes = await req(
    '/playground/saved',
    { method: 'POST', body: JSON.stringify({ title: 'My Loop', code: 'print(42)' }) },
    token
  );
  assert.equal(saveRes.status, 201);
  const savedId = (saveRes.body.item as { id: string }).id;

  const listSaved = await req('/playground/saved', {}, token);
  assert.equal((listSaved.body.items as unknown[]).length, 1);

  const delSaved = await req(`/playground/saved/${savedId}`, { method: 'DELETE' }, token);
  assert.equal(delSaved.status, 200);

  // 11. Student is forbidden from Admin routes (RBAC)
  const adminDenied = await req('/admin/overview', {}, token);
  assert.equal(adminDenied.status, 403);

  // 12. Admin login (Vedanti from env) succeeds and accesses Admin overview
  const adminLogin = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: process.env.ADMIN_USERNAME || 'Vedanti',
      password: process.env.ADMIN_INITIAL_PASSWORD || process.env.ADMIN_PASSWORD || 'Vedanti@123',
    }),
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = String(adminLogin.body.token);
  const adminOk = await req('/admin/overview', {}, adminToken);
  assert.equal(adminOk.status, 200);
  assert.equal((adminOk.body.stats as { students: number }).students, 1);

  // 13. AI Tutor & Google OAuth diagnostics refuse fake responses / handle cancellations cleanly
  const googleCfg = await req('/auth/google/config');
  assert.equal(googleCfg.status, 200);
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    assert.equal(googleCfg.body.googleOAuthConfigured, false);
    assert.ok(Array.isArray(googleCfg.body.missingEnv) && (googleCfg.body.missingEnv as string[]).includes('GOOGLE_CLIENT_ID'));
  } else {
    assert.equal(googleCfg.body.googleOAuthConfigured, true);
    assert.equal(googleCfg.body.startUrl, '/api/auth/google/start');
    const startRes = await fetch(`${baseUrl}/auth/google/start`, { redirect: 'manual' });
    assert.equal(startRes.status, 302);
    const loc = startRes.headers.get('location') || '';
    assert.ok(loc.startsWith('https://accounts.google.com/o/oauth2/v2/auth?'));
    assert.ok(loc.includes('redirect_uri=') && loc.includes('state='));
  }

  const badStateCb = await fetch(`${baseUrl}/auth/google/callback?code=fake&state=tampered`, { redirect: 'manual' });
  assert.equal(badStateCb.status, 302);
  assert.ok((badStateCb.headers.get('location') || '').includes('oauth_error=invalid_state'));

  const cancelCb = await fetch(`${baseUrl}/auth/google/callback?error=access_denied`, { redirect: 'manual' });
  assert.equal(cancelCb.status, 302);
  assert.ok((cancelCb.headers.get('location') || '').includes('oauth_error=access_denied'));

  const aiStatus = await req('/ai/status', {}, token);
  assert.equal(aiStatus.status, 200);

  if (!process.env.GEMINI_API_KEY && !process.env.OPENAI_API_KEY) {
    assert.equal(aiStatus.body.configured, false);
    const aiRes = await req('/ai/chat', { method: 'POST', body: JSON.stringify({ message: 'Explain loops' }) }, token);
    assert.equal(aiRes.status, 503);
    assert.equal(aiRes.body.aiUnconfigured, true);
  }

  // 14. Complete all remaining Beginner lessons -> Final Assessment unlocks -> Passing unlocks Intermediate + Certificate + NumPy
  const allCourses = (coursesRes.body.courses as Array<{
    slug: string;
    modules: Array<{ lessons: Array<{ id: string }> }>;
  }>);
  const begCourse = allCourses.find((c) => c.slug === 'beginner-python-basics')!;
  const begLessons = begCourse.modules.flatMap((m) => m.lessons);
  for (const l of begLessons) {
    const r = await req(`/lessons/${l.id}/complete`, { method: 'POST', body: '{}' }, token);
    assert.equal(r.status, 200);
  }

  // NumPy prerequisites (lists, for-loops, functions) are now satisfied!
  const unlockedLib = await req('/libraries/numpy', {}, token);
  assert.equal(unlockedLib.status, 200);

  // Beginner Final Assessment (30 shuffled questions) is now ready
  const faGet = await req('/courses/beginner-python-basics/assessment', {}, token);
  assert.equal(faGet.status, 200);
  const faQuiz = faGet.body.assessment as { id: string; questions: Array<{ id: string }> };
  assert.equal(faQuiz.questions.length, 30);

  // Build exact answer map using real question IDs synced from seed
  const { FINAL_ASSESSMENTS_SEED } = await import('../data/finalAssessments.ts');
  const begSeed = FINAL_ASSESSMENTS_SEED.find((f) => f.courseSlug === 'beginner-python-basics')!;
  const { db } = await import('../db.ts');
  const dbFaq = db
    .prepare('SELECT id, prompt, correct_option_index FROM quiz_questions WHERE quiz_id = ?')
    .all(faQuiz.id) as Array<{ id: string; prompt: string; correct_option_index: number }>;
  assert.equal(dbFaq.length, begSeed.questions.length);

  // Also test tab-switch recording endpoint
  const tabEvt = await req(
    `/assessments/${faQuiz.id}/tab-event`,
    { method: 'POST', body: JSON.stringify({ eventType: 'visibility_hidden' }) },
    token
  );
  assert.equal(tabEvt.status, 200);

  const answersByQuestionId = Object.fromEntries(dbFaq.map((q) => [q.id, q.correct_option_index]));
  const faSubmit = await req(
    `/quizzes/${faQuiz.id}/submit`,
    {
      method: 'POST',
      body: JSON.stringify({
        answersByQuestionId,
        questionOrder: faQuiz.questions.map((q) => q.id),
      }),
    },
    token
  );
  assert.equal(faSubmit.status, 200);
  assert.equal(faSubmit.body.passed, true);
  assert.equal(faSubmit.body.score, 30);
  assert.equal(faSubmit.body.unlockedNextLevel, 'Intermediate Python');
  assert.equal((faSubmit.body.certificateIssued as { issued: boolean }).issued, false);

  const unlockedInter = await req('/lessons/advanced-functions', {}, token);
  assert.equal(unlockedInter.status, 200);

  const stillLockedAdv = await req('/lessons/advanced-oop', {}, token);
  assert.equal(stillLockedAdv.status, 403);

  // 15. Isolated Python Compiler execution + Visualizer trace
  const pyRun = await req(
    '/playground/run',
    { method: 'POST', body: JSON.stringify({ code: 'print(6 * 7)' }) },
    token
  );
  assert.equal(pyRun.status, 200);
  assert.equal(String(pyRun.body.stdout).trim(), '42');

  const pyTrace = await req(
    '/visualizer/trace',
    { method: 'POST', body: JSON.stringify({ code: 'a = 10\nb = a + 5\nprint(b)' }) },
    token
  );
  assert.equal(pyTrace.status, 200);
  assert.ok((pyTrace.body.steps as unknown[]).length >= 3);

  // 16. Verify 40 Projects (10 per track), starter code is rejected, and real implementations pass -> Certificate issued!
  const projRes = await req('/projects', {}, token);
  assert.equal(projRes.status, 200);
  const allProjects = projRes.body.projects as Array<{ id: string; slug: string; level: string; starter_code: string }>;
  assert.equal(allProjects.length, 40);
  const begProjects = allProjects.filter((p) => p.level === 'beginner');
  assert.equal(begProjects.length, 10);

  // Submitting unmodified starter template MUST fail verification
  const blankFail = await req(
    `/projects/${begProjects[0].id}/submit`,
    { method: 'POST', body: JSON.stringify({ code: begProjects[0].starter_code, requestAiFeedback: false }) },
    token
  );
  assert.equal(blankFail.status, 200);
  assert.equal(blankFail.body.verified, false);

  const validSolutions: Record<string, string> = {
    calculator: `def operate(a, op, b):\n    if op == "+": return round(a + b, 2)\n    if op == "-": return round(a - b, 2)\n    if op == "*": return round(a * b, 2)\n    if op == "/": return "Cannot divide by zero" if b == 0 else round(a / b, 2)\n`,
    'number-guessing-game': `def evaluate_guesses(secret, guesses):\n    for idx, g in enumerate(guesses, 1):\n        if g == secret:\n            return f"Won in {idx} tries!"\n    return "Out of guesses"\n`,
    'quiz-application': `def grade_quiz(questions, user_answers):\n    score = sum(1 for q, a in zip(questions, user_answers) if q["ans"] == a)\n    total = len(questions)\n    return {"score": score, "total": total, "percentage": round((score / total) * 100, 1) if total else 0.0}\n`,
    'todo-list': `def create_todo_manager(): return []\ndef add_task(tasks, title): tasks.append({"title": title, "done": False}); return tasks\ndef complete_task(tasks, idx): tasks[idx]["done"] = True\ndef pending_count(tasks): return sum(1 for t in tasks if not t["done"])\n`,
    'password-generator': `import secrets, string\ndef generate_password(length=12):\n    if length < 8: raise ValueError("too short")\n    pool = string.ascii_letters + string.digits + "!@#$%"\n    chars = [secrets.choice(string.ascii_uppercase), secrets.choice(string.ascii_lowercase), secrets.choice(string.digits), secrets.choice("!@#$%")]\n    chars += [secrets.choice(pool) for _ in range(length - 4)]\n    return "".join(chars)\n`,
  };

  let certCode = '';
  for (const slug of Object.keys(validSolutions)) {
    const p = begProjects.find((item) => item.slug === slug)!;
    const sub = await req(
      `/projects/${p.id}/submit`,
      { method: 'POST', body: JSON.stringify({ code: validSolutions[slug], requestAiFeedback: false }) },
      token
    );
    assert.equal(sub.status, 200);
    assert.equal(sub.body.verified, true);
    if ((sub.body.certificateIssued as { issued?: boolean })?.issued) {
      certCode = String((sub.body.certificateIssued as { certificateCode?: string }).certificateCode);
    }
  }
  assert.ok(certCode.startsWith('CB-BEG-'));

  const certVerify = await req(`/certificates/verify/${certCode}`);
  assert.equal(certVerify.status, 200);
  assert.equal(certVerify.body.valid, true);

  // 17. Friends system, notifications, and Student 2 data isolation + Admin deactivation check
  const reg2 = await req('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: 'student2@codebloom.test',
      fullName: 'Student Two',
      password: 'StrongPassword123!',
    }),
  });
  assert.equal(reg2.status, 201);
  const token2 = String(reg2.body.token);
  const student2Id = String((reg2.body.user as { id: string }).id);

  // Student 2 starts at 0 XP & 0 lessons even though Student 1 earned XP and certificate!
  const dash2 = await req('/dashboard', {}, token2);
  assert.equal((dash2.body.stats as { totalXp: number }).totalXp, 0);
  assert.equal((dash2.body.stats as { completedLessons: number }).completedLessons, 0);

  // Friend request -> Accept -> Friends count = 1
  const reqFriend = await req('/friends/request', { method: 'POST', body: JSON.stringify({ targetUserId: student2Id }) }, token);
  assert.equal(reqFriend.status, 201);
  const fList2 = await req('/friends', {}, token2);
  const incoming = fList2.body.incomingRequests as Array<{ id: string; sender_id: string }>;
  assert.equal(incoming.length, 1);
  const acceptFriend = await req(
    `/friends/requests/${incoming[0].id}/respond`,
    { method: 'POST', body: JSON.stringify({ action: 'accept' }) },
    token2
  );
  assert.equal(acceptFriend.status, 200);
  const fAfter = await req('/friends', {}, token);
  assert.equal((fAfter.body.friends as unknown[]).length, 1);

  // Admin deactivates Student 2 -> Student 2 login rejected (403); then restores -> login succeeds
  const deact = await req(`/admin/students/${student2Id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive: false }) }, adminToken);
  assert.equal(deact.status, 200);
  const blockedLogin = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'student2@codebloom.test', password: 'StrongPassword123!' }),
  });
  assert.equal(blockedLogin.status, 403);
  const restore = await req(`/admin/students/${student2Id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive: true }) }, adminToken);
  assert.equal(restore.status, 200);
  const okLogin = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'student2@codebloom.test', password: 'StrongPassword123!' }),
  });
  assert.equal(okLogin.status, 200);

  // Keep unused variable referenced cleanly
  assert.ok(student1Id.length > 0);

  // 18. Mascot Collection & Equip check
  const mascotsRes = await req('/mascots', {}, token);
  assert.equal(mascotsRes.status, 200);
  const equipCoder = await req('/mascots/select', { method: 'POST', body: JSON.stringify({ slug: 'coder' }) }, token);
  assert.equal(equipCoder.status, 200);

  // 19. Friends Milestone Activity Feed (strictly friends only, all 4 types), Congratulate + Duplicate Prevention
  const f1FeedRes = await req('/friends', {}, token);
  assert.equal(f1FeedRes.status, 200);
  const f1Activity = f1FeedRes.body.activityFeed as Array<{ user_id: string }>;
  assert.equal(
    f1Activity.some((item) => item.user_id === student1Id),
    false,
    'Logged-in user own activities must NEVER appear in their Friends Activity Feed'
  );

  const f2FeedRes = await req('/friends', {}, token2);
  assert.equal(f2FeedRes.status, 200);
  const f2Activity = f2FeedRes.body.activityFeed as Array<{
    user_id: string;
    kind: string;
    type_label: string;
    title: string;
    description: string;
    milestone_key: string;
    milestone_label: string;
    congratsCount: number;
    congratulatedByMe: boolean;
  }>;
  assert.ok(f2Activity.length >= 4, 'Friend 2 should see Student 1 milestones across all 4 types');
  assert.ok(f2Activity.every((item) => item.user_id === student1Id));
  const seenKinds = new Set(f2Activity.map((item) => item.kind));
  assert.ok(seenKinds.has('badge'), 'Activity feed should include badge earned milestones');
  assert.ok(seenKinds.has('level'), 'Activity feed should include Python level completed milestones');
  assert.ok(seenKinds.has('project'), 'Activity feed should include project completed milestones');
  assert.ok(seenKinds.has('certificate'), 'Activity feed should include certificate earned milestones');

  const targetMilestone = f2Activity.find((item) => item.kind === 'certificate') || f2Activity[0];
  const cheerRes = await req(
    '/friends/congratulate',
    {
      method: 'POST',
      body: JSON.stringify({
        targetUserId: student1Id,
        milestoneKey: targetMilestone.milestone_key,
        milestoneLabel: targetMilestone.milestone_label,
      }),
    },
    token2
  );
  assert.equal(cheerRes.status, 200);
  assert.equal(cheerRes.body.congratsCount, 1);

  // Verify duplicate congratulate is blocked cleanly
  const dupCheerRes = await req(
    '/friends/congratulate',
    {
      method: 'POST',
      body: JSON.stringify({
        targetUserId: student1Id,
        milestoneKey: targetMilestone.milestone_key,
        milestoneLabel: targetMilestone.milestone_label,
      }),
    },
    token2
  );
  assert.equal(dupCheerRes.status, 409);
  assert.equal(dupCheerRes.body.alreadyCongratulated, true);
  assert.equal(dupCheerRes.body.congratsCount, 1);

  // Verify in-app notification created for Student 1 & persisted state on reload
  const notif1 = await req('/notifications', {}, token);
  assert.equal(notif1.status, 200);
  assert.ok(
    (notif1.body.notifications as Array<{ title: string }>).some((n) =>
      n.title.includes('Congratulated You')
    )
  );
  const f2AfterCheer = await req('/friends', {}, token2);
  const updatedMilestone = (f2AfterCheer.body.activityFeed as typeof f2Activity).find(
    (m) => m.milestone_key === targetMilestone.milestone_key
  );
  assert.equal(updatedMilestone?.congratulatedByMe, true);
  assert.equal(updatedMilestone?.congratsCount, 1);

  // 20. Private 1-to-1 Friends Chat + Non-Friend Access Enforcement
  const reg3 = await req('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: 'student3@codebloom.test',
      fullName: 'Student Three',
      password: 'StrongPassword123!',
    }),
  });
  assert.equal(reg3.status, 201);
  const token3 = String(reg3.body.token);

  // Non-friend Student 3 cannot congratulate or chat with Student 1
  const nonFriendCheer = await req(
    '/friends/congratulate',
    {
      method: 'POST',
      body: JSON.stringify({
        targetUserId: student1Id,
        milestoneKey: targetMilestone.milestone_key,
        milestoneLabel: targetMilestone.milestone_label,
      }),
    },
    token3
  );
  assert.equal(nonFriendCheer.status, 403);
  const nonFriendRead = await req(`/friends/chat/${student1Id}/messages`, {}, token3);
  assert.equal(nonFriendRead.status, 403);
  const nonFriendSend = await req(
    `/friends/chat/${student1Id}/messages`,
    { method: 'POST', body: JSON.stringify({ content: 'Unauthorized message' }) },
    token3
  );
  assert.equal(nonFriendSend.status, 403);

  // Accepted friends Student 1 & Student 2 exchange persistent private messages
  const send1 = await req(
    `/friends/chat/${student2Id}/messages`,
    { method: 'POST', body: JSON.stringify({ content: 'Hey Student Two, keep coding Python!' }) },
    token
  );
  assert.equal(send1.status, 201);
  assert.equal((send1.body.message as { content: string }).content, 'Hey Student Two, keep coding Python!');

  const conv2Before = await req('/friends/chat/conversations', {}, token2);
  assert.equal(conv2Before.status, 200);
  assert.equal(conv2Before.body.totalUnread, 1);

  const thread2 = await req(`/friends/chat/${student1Id}/messages`, {}, token2);
  assert.equal(thread2.status, 200);
  assert.equal((thread2.body.messages as unknown[]).length, 1);

  // Opening thread marks message as read
  const conv2After = await req('/friends/chat/conversations', {}, token2);
  assert.equal(conv2After.status, 200);
  assert.equal(conv2After.body.totalUnread, 0);

  const send2 = await req(
    `/friends/chat/${student1Id}/messages`,
    { method: 'POST', body: JSON.stringify({ content: 'Thanks! Just saw your certificate!' }) },
    token2
  );
  assert.equal(send2.status, 201);

  const thread1 = await req(`/friends/chat/${student2Id}/messages`, {}, token);
  assert.equal(thread1.status, 200);
  const msgs1 = thread1.body.messages as Array<{ sender_id: string; content: string }>;
  assert.equal(msgs1.length, 2);
  assert.equal(msgs1[0].sender_id, student1Id);
  assert.equal(msgs1[1].sender_id, student2Id);
  assert.equal(msgs1[1].content, 'Thanks! Just saw your certificate!');

  // 21. 30 Practical Coding Challenges across Beginner / Intermediate / Advanced (Write Code, Fill Blank, Find Error, Predict Output) + Review Flags
  const chUnlockedRes = await req('/challenges', {}, token);
  assert.equal(chUnlockedRes.status, 200);
  assert.equal((chUnlockedRes.body.challenges as unknown[]).length, 24, 'Beginner + Intermediate challenges unlocked before completing Intermediate');
  const chListRes = await req('/challenges?includeLocked=1', {}, token);
  assert.equal(chListRes.status, 200);
  const chList = chListRes.body.challenges as Array<{
    id: string;
    slug: string;
    challenge_type: string;
    level?: string;
    locked?: boolean;
    order_index: number;
  }>;
  assert.equal(chList.length, 30, 'Coding Challenge pool must contain exactly 30 questions across tracks');
  assert.ok(chList.some((c) => c.level === 'advanced' && c.locked), 'Advanced challenges must remain locked until Intermediate is completed');
  const chTypes = new Set(chList.map((c) => c.challenge_type));
  assert.ok(!chTypes.has('mcq'), 'Coding Challenges must not use standalone MCQ questions');
  assert.ok(chTypes.has('output_prediction'));
  assert.ok(chTypes.has('find_error'));
  assert.ok(chTypes.has('fill_blank'));
  assert.ok(chTypes.has('write_code'));

  const fillBlankCh = chList.find((c) => c.slug === 'fill-blank-even-condition')!;
  const fillSubmit = await req(
    `/challenges/${fillBlankCh.id}/submit`,
    { method: 'POST', body: JSON.stringify({ code: 'n % 2 == 0' }) },
    token
  );
  assert.equal(fillSubmit.status, 200);
  assert.equal(fillSubmit.body.passed, true);

  const flagRes = await req(
    `/challenges/${fillBlankCh.id}/review-flag`,
    { method: 'POST', body: JSON.stringify({ marked: true }) },
    token
  );
  assert.equal(flagRes.status, 200);
  const chListAfterFlag = await req('/challenges', {}, token);
  const flaggedItem = (chListAfterFlag.body.challenges as Array<{ id: string; markedForReview: boolean }>).find(
    (c) => c.id === fillBlankCh.id
  );
  assert.equal(flaggedItem?.markedForReview, true);

  // 22. Bug Detective: Hidden solutions before solve, line inspection, single-tuple test harness & streak
  const bugsRes = await req('/bugs', {}, token);
  assert.equal(bugsRes.status, 200);
  const bugsList = bugsRes.body.tasks as Array<{
    id: string;
    slug: string;
    fixed_code?: string;
    error_type?: string;
  }>;
  assert.equal(bugsList.length, 12);
  const tupleBug = bugsList.find((b) => b.slug === 'attribute-error-append-tuple')!;
  assert.equal(tupleBug.fixed_code, undefined, 'Must not leak fixed_code before solved');
  assert.equal(tupleBug.error_type, undefined, 'Must not leak error_type before solved');

  const inspectWrong = await req(
    `/bugs/${tupleBug.id}/inspect-line`,
    { method: 'POST', body: JSON.stringify({ lineNumber: 1 }) },
    token
  );
  assert.equal(inspectWrong.status, 200);
  assert.equal(inspectWrong.body.isSuspectLine, false);
  const inspectRight = await req(
    `/bugs/${tupleBug.id}/inspect-line`,
    { method: 'POST', body: JSON.stringify({ lineNumber: 2 }) },
    token
  );
  assert.equal(inspectRight.status, 200);
  assert.equal(inspectRight.body.isSuspectLine, true);

  // Failed bug submission must NOT reveal fixedCode
  const failBug = await req(
    `/bugs/${tupleBug.id}/submit`,
    {
      method: 'POST',
      body: JSON.stringify({
        code: 'def solve(data):\n    return data\n',
        identifiedErrorType: 'runtime',
        identifiedBugCategory: 'AttributeError',
      }),
    },
    token
  );
  assert.equal(failBug.status, 200);
  assert.equal(failBug.body.passed, false);
  assert.equal(failBug.body.fixedCode, undefined);

  // Correct fix passes single-tuple test `(1, 2)` and unlocks explanation + streak
  const passBug = await req(
    `/bugs/${tupleBug.id}/submit`,
    {
      method: 'POST',
      body: JSON.stringify({
        code: 'def solve(data):\n    out = list(data)\n    out.append(99)\n    return out\n',
        identifiedErrorType: 'runtime',
        identifiedBugCategory: 'AttributeError',
      }),
    },
    token
  );
  assert.equal(passBug.status, 200);
  assert.equal(passBug.body.passed, true);
  assert.ok((passBug.body.stats as { streak: number }).streak >= 1);

  // 23. Code Visualizer: Real heap references, frames, and honest unsupported construct notice
  const visAlias = await req(
    '/visualizer/trace',
    {
      method: 'POST',
      body: JSON.stringify({ code: 'a = [1, 2]\nb = a\nb.append(3)\nprint(a)' }),
    },
    token
  );
  assert.equal(visAlias.status, 200);
  const visSteps = visAlias.body.steps as Array<{
    locals: Record<string, { value: string; type: string; refId?: string }>;
    heap?: Record<string, { id: string; items?: string[] }>;
    frames?: Array<{ name: string }>;
  }>;
  assert.ok(visSteps.length >= 4);
  const finalStep = visSteps[visSteps.length - 1];
  assert.ok(finalStep.locals.a.refId && finalStep.locals.a.refId === finalStep.locals.b.refId);
  assert.ok(finalStep.heap && finalStep.heap[finalStep.locals.a.refId!]);
  assert.ok((finalStep.frames || []).length >= 1);

  const visUnsupported = await req(
    '/visualizer/trace',
    {
      method: 'POST',
      body: JSON.stringify({ code: 'import requests\nprint("hi")' }),
    },
    token
  );
  assert.equal(visUnsupported.status, 200);
  assert.equal(visUnsupported.body.unsupported, true);
  assert.ok((visUnsupported.body.unsupportedReasons as string[]).length > 0);

  // 24. Learning DNA: Interactive topic details, recommendations & targeted practice updates
  const dnaInteractive = await req('/analytics/dna', {}, token);
  assert.equal(dnaInteractive.status, 200);
  assert.ok((dnaInteractive.body.topicDetails as unknown[]).length > 0);
  assert.ok((dnaInteractive.body.recommendations as unknown[]).length > 0);

  const practiceStart = await req(
    '/analytics/dna/practice/start',
    { method: 'POST', body: JSON.stringify({ topicCategory: 'loops' }) },
    token
  );
  assert.equal(practiceStart.status, 200);
  const pQuestions = practiceStart.body.questions as Array<{ id: string; source: 'quiz_question' | 'challenge' }>;
  assert.ok(pQuestions.length >= 1);

  const practiceSubmit = await req(
    '/analytics/dna/practice/submit',
    {
      method: 'POST',
      body: JSON.stringify({
        topicCategory: 'loops',
        answers: pQuestions.map((q) => ({ id: q.id, source: q.source, selectedOptionIndex: 0 })),
        timeTakenSeconds: 40,
      }),
    },
    token
  );
  assert.equal(practiceSubmit.status, 200);
  assert.equal(practiceSubmit.body.totalQuestions, pQuestions.length);
  assert.ok(typeof practiceSubmit.body.updatedMastery === 'number');

  // 25. AI Live Interview: config, actual CodeBloom courses only, history, and auth isolation
  const ivUnauth = await req('/interviews/config');
  assert.equal(ivUnauth.status, 401);

  const ivCfg = await req('/interviews/config', {}, token);
  assert.equal(ivCfg.status, 200);
  const ivCourses = ivCfg.body.courses as Array<{ slug: string; title: string; topics: unknown[] }>;
  assert.ok(ivCourses.some((c) => c.slug === 'beginner-python-basics'));
  assert.ok(!ivCourses.some((c) => /\b(c\+\+|java|ruby)\b/i.test(c.title)));
  assert.ok((ivCourses[0].topics || []).length > 0);

  const ivHist = await req('/interviews/history', {}, token);
  assert.equal(ivHist.status, 200);
  assert.ok(Array.isArray(ivHist.body.sessions));

  const ivBadCourse = await req(
    '/interviews/sessions',
    {
      method: 'POST',
      body: JSON.stringify({ interviewType: 'technical', courseSlug: 'nonexistent-cpp', difficulty: 'beginner' }),
    },
    token
  );
  assert.equal(ivBadCourse.status, 404);
});
