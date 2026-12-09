import { db, uuid } from '../db.ts';
import { BEGINNER_LESSONS } from './beginnerLessons.ts';
import { INTERMEDIATE_LESSONS } from './intermediateLessons.ts';
import { ADVANCED_LESSONS } from './advancedLessons.ts';
import { LIBRARIES_SEED } from './librariesData.ts';
import { CHALLENGES_SEED, BUG_DETECTIVE_SEED, PROJECTS_SEED, ACHIEVEMENTS_SEED } from './challengesAndBugs.ts';
import { MASCOTS_SEED } from './projectsExtra.ts';
import { FINAL_ASSESSMENTS_SEED } from './finalAssessments.ts';
import { applyLessonEnrichment } from './lessonEnrichment.ts';
import { hashPassword } from '../services/auth.ts';

export function seedDatabase(): void {
  const courses = [
    {
      id: uuid(),
      slug: 'beginner-python-basics',
      title: 'Beginner – Python Basics',
      titleHi: 'शुरुआती – पायथन बेसिक्स',
      description: 'Start from zero: syntax, variables, data types, conditionals, loops, strings, collections, functions, and problem solving.',
      level: 'beginner',
      orderIndex: 1,
      estimatedHours: 14,
      icon: 'sprout',
      lessons: BEGINNER_LESSONS,
    },
    {
      id: uuid(),
      slug: 'intermediate-python',
      title: 'Intermediate Python',
      titleHi: 'इंटरमीडिएट पायथन',
      description: 'Level up with *args/**kwargs, lambdas, comprehensions, OOP pillars, files, exceptions, iterators, generators, decorators, regex, and APIs.',
      level: 'intermediate',
      orderIndex: 2,
      estimatedHours: 18,
      icon: 'layers',
      lessons: INTERMEDIATE_LESSONS,
    },
    {
      id: uuid(),
      slug: 'advanced-python',
      title: 'Advanced Python',
      titleHi: 'एडवांस्ड पायथन',
      description: 'Master dataclasses, context managers, memory/GC, multithreading, multiprocessing, asyncio, pytest, optimization, type hints, design patterns, DBs, and security.',
      level: 'advanced',
      orderIndex: 3,
      estimatedHours: 22,
      icon: 'rocket',
      lessons: ADVANCED_LESSONS,
    },
  ];

  const insertCourse = db.prepare(`
    INSERT INTO courses (id, slug, title, title_hi, description, level, order_index, estimated_hours, icon)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertModule = db.prepare(`
    INSERT INTO modules (id, course_id, slug, title, description, order_index)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertLesson = db.prepare(`
    INSERT INTO lessons (
      id, module_id, course_id, slug, title, topic_category, order_index,
      duration_minutes, xp_reward, explanation, real_life_example, code_example,
      expected_output, step_by_step, practice_prompt, practice_starter_code, practice_solution, rich_content
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateLesson = db.prepare(`
    UPDATE lessons SET
      module_id = ?, title = ?, topic_category = ?, order_index = ?, duration_minutes = ?, xp_reward = ?,
      explanation = ?, real_life_example = ?, code_example = ?, expected_output = ?,
      step_by_step = ?, practice_prompt = ?, practice_starter_code = ?, practice_solution = ?,
      rich_content = ?, updated_at = datetime('now')
    WHERE slug = ?
  `);
  const insertQuiz = db.prepare(`
    INSERT INTO quizzes (id, lesson_id, course_id, title, description, pass_percentage, xp_reward, time_limit_seconds)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertQuestion = db.prepare(`
    INSERT INTO quiz_questions (id, quiz_id, question_type, prompt, code_snippet, options, correct_option_index, explanation, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const c of courses) {
    let courseRow = db.prepare('SELECT id FROM courses WHERE slug = ?').get(c.slug) as { id: string } | undefined;
    if (!courseRow) {
      insertCourse.run(c.id, c.slug, c.title, c.titleHi, c.description, c.level, c.orderIndex, c.estimatedHours, c.icon);
      courseRow = { id: c.id };
    }
    const courseId = courseRow.id;
    let modOrder = 1;
    const seenModules = new Set<string>();

    for (const rawLesson of c.lessons) {
      const l = applyLessonEnrichment(rawLesson);
      let modRow = db
        .prepare('SELECT id FROM modules WHERE course_id = ? AND slug = ?')
        .get(courseId, l.moduleSlug) as { id: string } | undefined;
      if (!modRow) {
        const modId = uuid();
        insertModule.run(modId, courseId, l.moduleSlug, l.moduleTitle, `${l.moduleTitle} module`, modOrder++);
        modRow = { id: modId };
        seenModules.add(modId);
      } else if (!seenModules.has(modRow.id)) {
        db.prepare('UPDATE modules SET order_index = ?, title = ? WHERE id = ?').run(modOrder++, l.moduleTitle, modRow.id);
        seenModules.add(modRow.id);
      }

      const existingLesson = db.prepare('SELECT id FROM lessons WHERE slug = ?').get(l.slug) as { id: string } | undefined;
      const richJson = JSON.stringify(l.richContent || {});

      if (!existingLesson) {
        const lessonId = uuid();
        insertLesson.run(
          lessonId,
          modRow.id,
          courseId,
          l.slug,
          l.title,
          l.topicCategory,
          l.orderIndex,
          l.durationMinutes,
          l.xpReward,
          l.explanation,
          l.realLifeExample,
          l.codeExample,
          l.expectedOutput,
          JSON.stringify(l.stepByStep),
          l.practicePrompt,
          l.practiceStarterCode,
          l.practiceSolution,
          richJson
        );

        if (l.quiz && l.quiz.length > 0) {
          const quizId = uuid();
          insertQuiz.run(quizId, lessonId, courseId, `${l.title} Quick Quiz`, `Check your understanding of ${l.title}`, 70, 30, null);
          l.quiz.forEach((q, idx) => {
            insertQuestion.run(
              uuid(),
              quizId,
              q.questionType || 'mcq',
              q.prompt,
              q.codeSnippet || '',
              JSON.stringify(q.options),
              q.correctOptionIndex,
              q.explanation,
              idx + 1
            );
          });
        }
      } else {
        updateLesson.run(
          modRow.id,
          l.title,
          l.topicCategory,
          l.orderIndex,
          l.durationMinutes,
          l.xpReward,
          l.explanation,
          l.realLifeExample,
          l.codeExample,
          l.expectedOutput,
          JSON.stringify(l.stepByStep),
          l.practicePrompt,
          l.practiceStarterCode,
          l.practiceSolution,
          richJson,
          l.slug
        );

        if (l.quiz && l.quiz.length > 0) {
          const existingQuiz = db.prepare('SELECT id FROM quizzes WHERE lesson_id = ?').get(existingLesson.id) as
            | { id: string }
            | undefined;
          if (!existingQuiz) {
            const quizId = uuid();
            insertQuiz.run(quizId, existingLesson.id, courseId, `${l.title} Quick Quiz`, `Check your understanding of ${l.title}`, 70, 30, null);
            l.quiz.forEach((q, idx) => {
              insertQuestion.run(
                uuid(),
                quizId,
                q.questionType || 'mcq',
                q.prompt,
                q.codeSnippet || '',
                JSON.stringify(q.options),
                q.correctOptionIndex,
                q.explanation,
                idx + 1
              );
            });
          } else {
            const attempts = (
              db.prepare('SELECT COUNT(*) as c FROM quiz_attempts WHERE quiz_id = ?').get(existingQuiz.id) as { c: number }
            ).c;
            const qCount = (
              db.prepare('SELECT COUNT(*) as c FROM quiz_questions WHERE quiz_id = ?').get(existingQuiz.id) as { c: number }
            ).c;
            if (attempts === 0 && qCount !== l.quiz.length) {
              db.prepare('DELETE FROM quiz_questions WHERE quiz_id = ?').run(existingQuiz.id);
              l.quiz.forEach((q, idx) => {
                insertQuestion.run(
                  uuid(),
                  existingQuiz.id,
                  q.questionType || 'mcq',
                  q.prompt,
                  q.codeSnippet || '',
                  JSON.stringify(q.options),
                  q.correctOptionIndex,
                  q.explanation,
                  idx + 1
                );
              });
            }
          }
        }
      }
    }
  }

  // Ensure Final Assessments exist & stay synced (30 questions x 4 tracks = 120 questions)
  for (const fa of FINAL_ASSESSMENTS_SEED) {
    const courseRow = db.prepare('SELECT id FROM courses WHERE slug = ?').get(fa.courseSlug) as { id: string } | undefined;
    const courseId = courseRow ? courseRow.id : null;
    const existingFa = (
      courseId
        ? db.prepare('SELECT id FROM quizzes WHERE course_id = ? AND lesson_id IS NULL AND library_course_id IS NULL').get(courseId)
        : db.prepare('SELECT id FROM quizzes WHERE title = ? AND course_id IS NULL AND lesson_id IS NULL AND library_course_id IS NULL').get(fa.title)
    ) as { id: string } | undefined;

    if (!existingFa) {
      const quizId = uuid();
      insertQuiz.run(quizId, null, courseId, fa.title, fa.description, fa.passPercentage, fa.xpReward, fa.timeLimitSeconds);
      fa.questions.forEach((q, idx) => {
        insertQuestion.run(
          uuid(),
          quizId,
          q.questionType || 'mcq',
          q.prompt,
          q.codeSnippet || '',
          JSON.stringify(q.options),
          q.correctOptionIndex,
          q.explanation,
          idx + 1
        );
      });
    } else {
      db.prepare('UPDATE quizzes SET description = ?, pass_percentage = ?, xp_reward = ?, time_limit_seconds = ? WHERE id = ?').run(
        fa.description,
        fa.passPercentage,
        fa.xpReward,
        fa.timeLimitSeconds,
        existingFa.id
      );
      const qCount = (db.prepare('SELECT COUNT(*) as c FROM quiz_questions WHERE quiz_id = ?').get(existingFa.id) as { c: number }).c;
      if (qCount !== fa.questions.length) {
        db.prepare('DELETE FROM quiz_questions WHERE quiz_id = ?').run(existingFa.id);
        fa.questions.forEach((q, idx) => {
          insertQuestion.run(
            uuid(),
            existingFa.id,
            q.questionType || 'mcq',
            q.prompt,
            q.codeSnippet || '',
            JSON.stringify(q.options),
            q.correctOptionIndex,
            q.explanation,
            idx + 1
          );
        });
      }
    }
  }

  // Seed & Sync Libraries
  const insertLib = db.prepare(`
    INSERT INTO library_courses (
      id, slug, name, category, difficulty, prerequisites, prerequisite_lesson_slugs, required_level,
      introduction, purpose_and_use_cases, install_command, runtime_note, important_functions, rich_content,
      mini_project_title, mini_project_brief, order_index
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateLib = db.prepare(`
    UPDATE library_courses SET
      name = ?, category = ?, difficulty = ?, prerequisites = ?, prerequisite_lesson_slugs = ?,
      required_level = ?, introduction = ?, purpose_and_use_cases = ?, install_command = ?,
      runtime_note = ?, important_functions = ?, rich_content = ?, mini_project_title = ?,
      mini_project_brief = ?, order_index = ?, updated_at = datetime('now')
    WHERE slug = ?
  `);
  const insertLibLesson = db.prepare(`
    INSERT INTO library_lessons (id, library_course_id, title, explanation, code_example, expected_output, is_executable_in_sandbox, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertLibQuiz = db.prepare(`
    INSERT INTO quizzes (id, library_course_id, title, description, pass_percentage, xp_reward)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  for (const lib of LIBRARIES_SEED) {
    const existingLib = db.prepare('SELECT id FROM library_courses WHERE slug = ?').get(lib.slug) as { id: string } | undefined;
    const richJson = JSON.stringify(lib.richContent || {});
    const prereqSlugsJson = JSON.stringify(lib.prerequisiteLessonSlugs || []);

    if (!existingLib) {
      const libId = uuid();
      insertLib.run(
        libId,
        lib.slug,
        lib.name,
        lib.category,
        lib.difficulty,
        JSON.stringify(lib.prerequisites),
        prereqSlugsJson,
        lib.requiredLevel || 'beginner',
        lib.introduction,
        lib.purposeAndUseCases,
        lib.installCommand,
        lib.runtimeNote,
        JSON.stringify(lib.importantFunctions),
        richJson,
        lib.miniProjectTitle,
        lib.miniProjectBrief,
        lib.orderIndex
      );
      lib.lessons.forEach((ls, idx) => {
        insertLibLesson.run(uuid(), libId, ls.title, ls.explanation, ls.codeExample, ls.expectedOutput, ls.isExecutableInSandbox ? 1 : 0, idx + 1);
      });
      if (lib.quiz.length > 0) {
        const quizId = uuid();
        insertLibQuiz.run(quizId, libId, `${lib.name} Knowledge Check`, `Test your ${lib.name} fundamentals`, 70, 35);
        lib.quiz.forEach((q, idx) => {
          insertQuestion.run(uuid(), quizId, 'mcq', q.prompt, '', JSON.stringify(q.options), q.correctOptionIndex, q.explanation, idx + 1);
        });
      }
    } else {
      updateLib.run(
        lib.name,
        lib.category,
        lib.difficulty,
        JSON.stringify(lib.prerequisites),
        prereqSlugsJson,
        lib.requiredLevel || 'beginner',
        lib.introduction,
        lib.purposeAndUseCases,
        lib.installCommand,
        lib.runtimeNote,
        JSON.stringify(lib.importantFunctions),
        richJson,
        lib.miniProjectTitle,
        lib.miniProjectBrief,
        lib.orderIndex,
        lib.slug
      );

      db.prepare('DELETE FROM library_lessons WHERE library_course_id = ?').run(existingLib.id);
      lib.lessons.forEach((ls, idx) => {
        insertLibLesson.run(uuid(), existingLib.id, ls.title, ls.explanation, ls.codeExample, ls.expectedOutput, ls.isExecutableInSandbox ? 1 : 0, idx + 1);
      });

      if (lib.quiz.length > 0) {
        const existingLibQuiz = db.prepare('SELECT id FROM quizzes WHERE library_course_id = ?').get(existingLib.id) as
          | { id: string }
          | undefined;
        if (!existingLibQuiz) {
          const quizId = uuid();
          insertLibQuiz.run(quizId, existingLib.id, `${lib.name} Knowledge Check`, `Test your ${lib.name} fundamentals`, 70, 35);
          lib.quiz.forEach((q, idx) => {
            insertQuestion.run(uuid(), quizId, 'mcq', q.prompt, '', JSON.stringify(q.options), q.correctOptionIndex, q.explanation, idx + 1);
          });
        } else {
          const attempts = (
            db.prepare('SELECT COUNT(*) as c FROM quiz_attempts WHERE quiz_id = ?').get(existingLibQuiz.id) as { c: number }
          ).c;
          if (attempts === 0) {
            db.prepare('DELETE FROM quiz_questions WHERE quiz_id = ?').run(existingLibQuiz.id);
            lib.quiz.forEach((q, idx) => {
              insertQuestion.run(uuid(), existingLibQuiz.id, 'mcq', q.prompt, '', JSON.stringify(q.options), q.correctOptionIndex, q.explanation, idx + 1);
            });
          }
        }
      }
    }
  }

  // Remove legacy obsolete seeded challenges so the 30-question challenge suite stays exact
  const seededChallengeSlugs = new Set(CHALLENGES_SEED.map((c) => c.slug));
  db.prepare("DELETE FROM coding_challenges WHERE slug = 'flatten-nested-list'").run();

  // Seed & Sync Coding Challenges by slug
  const insertCh = db.prepare(`
    INSERT INTO coding_challenges (
      id, slug, title, description, difficulty, challenge_type, topic_category, level,
      estimated_minutes, xp_reward, is_daily, daily_date, starter_code, example_input,
      example_output, input_format, output_format, constraints, hints, blank_template, order_index,
      test_cases, hidden_test_cases, solution_code, explanation, options, correct_option_index, time_limit_seconds
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateCh = db.prepare(`
    UPDATE coding_challenges SET
      title = ?, description = ?, difficulty = ?, challenge_type = ?, topic_category = ?, level = ?,
      estimated_minutes = ?, xp_reward = ?, starter_code = ?, example_input = ?, example_output = ?,
      input_format = ?, output_format = ?, constraints = ?, hints = ?, blank_template = ?, order_index = ?,
      test_cases = ?, hidden_test_cases = ?, solution_code = ?,
      explanation = ?, options = ?, correct_option_index = ?, time_limit_seconds = ?
    WHERE slug = ?
  `);
  const today = new Date().toISOString().slice(0, 10);
  for (const ch of CHALLENGES_SEED) {
    const chExtra = ch as Record<string, unknown>;
    const existingC = db.prepare('SELECT id FROM coding_challenges WHERE slug = ?').get(ch.slug);
    const inputFmt = String(chExtra.inputFormat || '');
    const outputFmt = String(chExtra.outputFormat || 'Returned value matching the expected Python type.');
    const constraints = String(chExtra.constraints || 'Standard Python 3 execution (<= 4s timeout, pure standard library).');
    const hintsJson = JSON.stringify(chExtra.hints || []);
    const blankTpl = String(chExtra.blankTemplate || '');
    const orderIdx = Number(chExtra.orderIndex || 0);
    if (!existingC) {
      insertCh.run(
        uuid(),
        ch.slug,
        ch.title,
        ch.description,
        ch.difficulty,
        ch.challengeType,
        ch.topicCategory,
        ch.level,
        ch.estimatedMinutes,
        ch.xpReward,
        ch.isDaily ? 1 : 0,
        ch.isDaily ? today : null,
        ch.starterCode || '',
        ch.exampleInput || '',
        ch.exampleOutput || '',
        inputFmt,
        outputFmt,
        constraints,
        hintsJson,
        blankTpl,
        orderIdx,
        JSON.stringify(ch.testCases || []),
        JSON.stringify(chExtra.hiddenTestCases || []),
        ch.solutionCode || '',
        ch.explanation || '',
        JSON.stringify(chExtra.options || []),
        (chExtra.correctOptionIndex as number | undefined) ?? null,
        (chExtra.timeLimitSeconds as number | undefined) ?? null
      );
    } else {
      updateCh.run(
        ch.title,
        ch.description,
        ch.difficulty,
        ch.challengeType,
        ch.topicCategory,
        ch.level,
        ch.estimatedMinutes,
        ch.xpReward,
        ch.starterCode || '',
        ch.exampleInput || '',
        ch.exampleOutput || '',
        inputFmt,
        outputFmt,
        constraints,
        hintsJson,
        blankTpl,
        orderIdx,
        JSON.stringify(ch.testCases || []),
        JSON.stringify(chExtra.hiddenTestCases || []),
        ch.solutionCode || '',
        ch.explanation || '',
        JSON.stringify(chExtra.options || []),
        (chExtra.correctOptionIndex as number | undefined) ?? null,
        (chExtra.timeLimitSeconds as number | undefined) ?? null,
        ch.slug
      );
    }
  }
  void seededChallengeSlugs;

  // Seed & Sync Bug Detective Tasks by slug
  const insertBug = db.prepare(`
    INSERT INTO bug_detective_tasks (
      id, slug, title, description, difficulty, error_type, bug_category, mystery_story,
      buggy_code, error_line, hint, hints, explanation, fixed_code, test_cases, xp_reward
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateBug = db.prepare(`
    UPDATE bug_detective_tasks SET
      title = ?, description = ?, difficulty = ?, error_type = ?, bug_category = ?, mystery_story = ?,
      buggy_code = ?, error_line = ?, hint = ?, hints = ?, explanation = ?, fixed_code = ?, test_cases = ?, xp_reward = ?
    WHERE slug = ?
  `);
  for (const b of BUG_DETECTIVE_SEED) {
    const bExt = b as Record<string, unknown>;
    const bugCat = String(bExt.bugCategory || (b.errorType === 'syntax' ? 'SyntaxError' : b.errorType === 'runtime' ? 'RuntimeError' : 'LogicalError'));
    const mystery = String(bExt.mysteryStory || '');
    const hintsJson = JSON.stringify(bExt.hints || [b.hint]);
    const existingB = db.prepare('SELECT id FROM bug_detective_tasks WHERE slug = ?').get(b.slug);
    if (!existingB) {
      insertBug.run(
        uuid(),
        b.slug,
        b.title,
        b.description,
        b.difficulty,
        b.errorType,
        bugCat,
        mystery,
        b.buggyCode,
        b.errorLine,
        b.hint,
        hintsJson,
        b.explanation,
        b.fixedCode,
        JSON.stringify(b.testCases),
        b.xpReward
      );
    } else {
      updateBug.run(
        b.title,
        b.description,
        b.difficulty,
        b.errorType,
        bugCat,
        mystery,
        b.buggyCode,
        b.errorLine,
        b.hint,
        hintsJson,
        b.explanation,
        b.fixedCode,
        JSON.stringify(b.testCases),
        b.xpReward,
        b.slug
      );
    }
  }

  // Seed & Sync Projects cleanly by slug (preserving existing submissions)
  const insertProject = db.prepare(`
    INSERT INTO projects (
      id, slug, title, level, overview, requirements, learning_objectives,
      instructions, starter_code, test_cases, library_slug, evaluation_criteria,
      hints, example_input, example_output, xp_reward, estimated_minutes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateProject = db.prepare(`
    UPDATE projects SET
      title = ?, level = ?, overview = ?, requirements = ?, learning_objectives = ?,
      instructions = ?, starter_code = ?, test_cases = ?, library_slug = ?, evaluation_criteria = ?,
      hints = ?, example_input = ?, example_output = ?, xp_reward = ?, estimated_minutes = ?
    WHERE slug = ?
  `);
  for (const p of PROJECTS_SEED) {
    const ext = p as typeof p & {
      testCases?: unknown[];
      librarySlug?: string;
      evaluationCriteria?: string[];
      hints?: string[];
      exampleInput?: string;
      exampleOutput?: string;
    };
    const existingP = db.prepare('SELECT id FROM projects WHERE slug = ?').get(p.slug);
    if (!existingP) {
      insertProject.run(
        uuid(),
        p.slug,
        p.title,
        p.level,
        p.overview,
        JSON.stringify(p.requirements),
        JSON.stringify(p.learningObjectives),
        JSON.stringify(p.instructions),
        p.starterCode,
        JSON.stringify(ext.testCases || []),
        ext.librarySlug || null,
        JSON.stringify(ext.evaluationCriteria || []),
        JSON.stringify(ext.hints || []),
        ext.exampleInput || '',
        ext.exampleOutput || '',
        p.xpReward,
        p.estimatedMinutes
      );
    } else {
      updateProject.run(
        p.title,
        p.level,
        p.overview,
        JSON.stringify(p.requirements),
        JSON.stringify(p.learningObjectives),
        JSON.stringify(p.instructions),
        p.starterCode,
        JSON.stringify(ext.testCases || []),
        ext.librarySlug || null,
        JSON.stringify(ext.evaluationCriteria || []),
        JSON.stringify(ext.hints || []),
        ext.exampleInput || '',
        ext.exampleOutput || '',
        p.xpReward,
        p.estimatedMinutes,
        p.slug
      );
    }
  }

  // Seed & Sync Achievements cleanly by slug
  const insertAch = db.prepare(`
    INSERT INTO achievements (id, slug, title, description, icon, color, category, criteria_type, criteria_value, xp_bonus, reward_avatar_frame, reward_mascot_slug)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateAch = db.prepare(`
    UPDATE achievements SET title = ?, description = ?, icon = ?, color = ?, category = ?, criteria_type = ?, criteria_value = ?, xp_bonus = ?, reward_avatar_frame = ?, reward_mascot_slug = ?
    WHERE slug = ?
  `);
  for (const a of ACHIEVEMENTS_SEED) {
    const achCat = (a as { category?: string }).category || 'learning';
    const rewardMascot = (a as { rewardMascotSlug?: string | null }).rewardMascotSlug || null;
    const existingA = db.prepare('SELECT id FROM achievements WHERE slug = ?').get(a.slug);
    if (!existingA) {
      insertAch.run(uuid(), a.slug, a.title, a.description, a.icon, a.color, achCat, a.criteriaType, a.criteriaValue, a.xpBonus, a.rewardAvatarFrame, rewardMascot);
    } else {
      updateAch.run(a.title, a.description, a.icon, a.color, achCat, a.criteriaType, a.criteriaValue, a.xpBonus, a.rewardAvatarFrame, rewardMascot, a.slug);
    }
  }

  // Seed & Sync Mascots cleanly by slug
  const insertMascot = db.prepare(`
    INSERT INTO mascots (id, slug, name, title, description, outfit_key, image_url, unlock_criteria, xp_required, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateMascot = db.prepare(`
    UPDATE mascots SET name = ?, title = ?, description = ?, outfit_key = ?, image_url = ?, unlock_criteria = ?, xp_required = ?, order_index = ?
    WHERE slug = ?
  `);
  for (const m of MASCOTS_SEED) {
    const existingM = db.prepare('SELECT id FROM mascots WHERE slug = ?').get(m.slug);
    if (!existingM) {
      insertMascot.run(uuid(), m.slug, m.name, m.title, m.description, m.outfitKey, m.imageUrl, m.unlockCriteria, m.xpRequired, m.orderIndex);
    } else {
      updateMascot.run(m.name, m.title, m.description, m.outfitKey, m.imageUrl, m.unlockCriteria, m.xpRequired, m.orderIndex, m.slug);
    }
  }

  // Provision initial administrator account strictly via backend env variables (never hardcoded in source)
  const adminUsername = (process.env.ADMIN_USERNAME || 'vedanti').trim().toLowerCase();
  const adminEmail = (process.env.ADMIN_EMAIL || 'vedanti@codebloom.dev').trim().toLowerCase();
  const adminPass = process.env.ADMIN_INITIAL_PASSWORD || process.env.ADMIN_PASSWORD || '';
  const adminExists = db
    .prepare("SELECT id FROM profiles WHERE LOWER(username) = ? OR LOWER(email) = ?")
    .get(adminUsername, adminEmail);
  if (!adminExists && adminPass) {
    const adminId = uuid();
    db.prepare(`
      INSERT INTO profiles (id, email, username, password_hash, full_name, role, email_verified, preferred_language, must_rotate_password)
      VALUES (?, ?, ?, ?, ?, 'admin', 1, 'en', 1)
    `).run(adminId, adminEmail, adminUsername, hashPassword(adminPass), process.env.ADMIN_USERNAME || 'Vedanti');
    db.prepare('INSERT INTO user_xp (id, user_id, total_xp, current_level, level_title) VALUES (?, ?, 0, 1, ?)').run(uuid(), adminId, 'Platform Admin');
    db.prepare('INSERT INTO learning_streaks (id, user_id, current_streak, longest_streak) VALUES (?, ?, 0, 0)').run(uuid(), adminId);
  }
}
