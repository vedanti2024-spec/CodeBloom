import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.SQLITE_PATH || path.resolve(__dirname, 'codebloom.sqlite');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);

// Enforce foreign keys and WAL mode for reliable relational integrity
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

export function uuid(): string {
  return crypto.randomUUID();
}

export function initSchema(): void {
  db.exec(`
    -- 1. profiles
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL DEFAULT '',
      bio TEXT NOT NULL DEFAULT '',
      avatar_url TEXT NOT NULL DEFAULT '',
      avatar_frame TEXT NOT NULL DEFAULT 'sprout',
      preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'hi')),
      role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
      email_verified INTEGER NOT NULL DEFAULT 0,
      verification_token TEXT,
      reset_token TEXT,
      reset_token_expires_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 2. courses
    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      title_hi TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL,
      level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
      order_index INTEGER NOT NULL DEFAULT 0,
      estimated_hours INTEGER NOT NULL DEFAULT 10,
      icon TEXT NOT NULL DEFAULT 'code',
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 3. modules
    CREATE TABLE IF NOT EXISTS modules (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      slug TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      order_index INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(course_id, slug)
    );

    -- 4. lessons
    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      topic_category TEXT NOT NULL DEFAULT 'basics',
      order_index INTEGER NOT NULL DEFAULT 0,
      duration_minutes INTEGER NOT NULL DEFAULT 15,
      xp_reward INTEGER NOT NULL DEFAULT 25,
      explanation TEXT NOT NULL,
      real_life_example TEXT NOT NULL,
      code_example TEXT NOT NULL,
      expected_output TEXT NOT NULL,
      step_by_step TEXT NOT NULL DEFAULT '[]',
      practice_prompt TEXT NOT NULL,
      practice_starter_code TEXT NOT NULL DEFAULT '',
      practice_solution TEXT NOT NULL DEFAULT '',
      rich_content TEXT NOT NULL DEFAULT '{}',
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 5. lesson_progress
    CREATE TABLE IF NOT EXISTS lesson_progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
      practice_code TEXT NOT NULL DEFAULT '',
      completed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, lesson_id)
    );

    -- 6. quizzes
    CREATE TABLE IF NOT EXISTS quizzes (
      id TEXT PRIMARY KEY,
      lesson_id TEXT REFERENCES lessons(id) ON DELETE CASCADE,
      course_id TEXT REFERENCES courses(id) ON DELETE CASCADE,
      library_course_id TEXT REFERENCES library_courses(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      pass_percentage INTEGER NOT NULL DEFAULT 70,
      xp_reward INTEGER NOT NULL DEFAULT 30,
      time_limit_seconds INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 7. quiz_questions
    CREATE TABLE IF NOT EXISTS quiz_questions (
      id TEXT PRIMARY KEY,
      quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
      question_type TEXT NOT NULL DEFAULT 'mcq' CHECK (question_type IN ('mcq', 'output_prediction', 'find_error')),
      prompt TEXT NOT NULL,
      code_snippet TEXT NOT NULL DEFAULT '',
      options TEXT NOT NULL DEFAULT '[]',
      correct_option_index INTEGER NOT NULL,
      explanation TEXT NOT NULL DEFAULT '',
      order_index INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 8. quiz_attempts
    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
      answers TEXT NOT NULL DEFAULT '[]',
      score INTEGER NOT NULL DEFAULT 0,
      total_questions INTEGER NOT NULL DEFAULT 0,
      percentage REAL NOT NULL DEFAULT 0,
      passed INTEGER NOT NULL DEFAULT 0,
      time_taken_seconds INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 9. coding_challenges
    CREATE TABLE IF NOT EXISTS coding_challenges (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
      challenge_type TEXT NOT NULL DEFAULT 'write_code' CHECK (challenge_type IN ('write_code', 'output_prediction', 'find_error', 'mcq', 'fill_blank')),
      topic_category TEXT NOT NULL DEFAULT 'basics',
      level TEXT NOT NULL DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'advanced')),
      estimated_minutes INTEGER NOT NULL DEFAULT 10,
      xp_reward INTEGER NOT NULL DEFAULT 50,
      is_daily INTEGER NOT NULL DEFAULT 0,
      daily_date TEXT,
      starter_code TEXT NOT NULL DEFAULT '',
      example_input TEXT NOT NULL DEFAULT '',
      example_output TEXT NOT NULL DEFAULT '',
      test_cases TEXT NOT NULL DEFAULT '[]',
      solution_code TEXT NOT NULL DEFAULT '',
      explanation TEXT NOT NULL DEFAULT '',
      options TEXT NOT NULL DEFAULT '[]',
      correct_option_index INTEGER,
      time_limit_seconds INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 10. challenge_submissions
    CREATE TABLE IF NOT EXISTS challenge_submissions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      challenge_id TEXT NOT NULL REFERENCES coding_challenges(id) ON DELETE CASCADE,
      submitted_code TEXT NOT NULL DEFAULT '',
      selected_option_index INTEGER,
      passed INTEGER NOT NULL DEFAULT 0,
      score INTEGER NOT NULL DEFAULT 0,
      test_results TEXT NOT NULL DEFAULT '[]',
      stdout TEXT NOT NULL DEFAULT '',
      stderr TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 11. saved_code
    CREATE TABLE IF NOT EXISTS saved_code (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      code TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 12. code_execution_history
    CREATE TABLE IF NOT EXISTS code_execution_history (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      source TEXT NOT NULL DEFAULT 'playground',
      code TEXT NOT NULL,
      stdin_input TEXT NOT NULL DEFAULT '',
      stdout TEXT NOT NULL DEFAULT '',
      stderr TEXT NOT NULL DEFAULT '',
      exit_code INTEGER NOT NULL DEFAULT 0,
      execution_time_ms INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 13. bug_detective_tasks
    CREATE TABLE IF NOT EXISTS bug_detective_tasks (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
      error_type TEXT NOT NULL CHECK (error_type IN ('syntax', 'logical', 'runtime')),
      buggy_code TEXT NOT NULL,
      error_line INTEGER NOT NULL DEFAULT 1,
      hint TEXT NOT NULL,
      explanation TEXT NOT NULL,
      fixed_code TEXT NOT NULL,
      test_cases TEXT NOT NULL DEFAULT '[]',
      xp_reward INTEGER NOT NULL DEFAULT 40,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 14. bug_detective_submissions
    CREATE TABLE IF NOT EXISTS bug_detective_submissions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      task_id TEXT NOT NULL REFERENCES bug_detective_tasks(id) ON DELETE CASCADE,
      submitted_code TEXT NOT NULL,
      identified_error_type TEXT NOT NULL DEFAULT '',
      passed INTEGER NOT NULL DEFAULT 0,
      score INTEGER NOT NULL DEFAULT 0,
      feedback TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 15. projects
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced', 'libraries')),
      overview TEXT NOT NULL,
      requirements TEXT NOT NULL DEFAULT '[]',
      learning_objectives TEXT NOT NULL DEFAULT '[]',
      instructions TEXT NOT NULL DEFAULT '[]',
      starter_code TEXT NOT NULL DEFAULT '',
      xp_reward INTEGER NOT NULL DEFAULT 120,
      estimated_minutes INTEGER NOT NULL DEFAULT 45,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 16. project_submissions
    CREATE TABLE IF NOT EXISTS project_submissions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      submitted_code TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('in_progress', 'submitted', 'completed')),
      ai_feedback TEXT NOT NULL DEFAULT '',
      score INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, project_id)
    );

    -- 17. library_courses
    CREATE TABLE IF NOT EXISTS library_courses (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
      prerequisites TEXT NOT NULL DEFAULT '[]',
      prerequisite_lesson_slugs TEXT NOT NULL DEFAULT '[]',
      required_level TEXT NOT NULL DEFAULT 'beginner' CHECK (required_level IN ('beginner', 'intermediate', 'advanced')),
      introduction TEXT NOT NULL,
      purpose_and_use_cases TEXT NOT NULL,
      install_command TEXT NOT NULL,
      runtime_note TEXT NOT NULL,
      important_functions TEXT NOT NULL DEFAULT '[]',
      rich_content TEXT NOT NULL DEFAULT '{}',
      mini_project_title TEXT NOT NULL,
      mini_project_brief TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 18. library_lessons
    CREATE TABLE IF NOT EXISTS library_lessons (
      id TEXT PRIMARY KEY,
      library_course_id TEXT NOT NULL REFERENCES library_courses(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      explanation TEXT NOT NULL,
      code_example TEXT NOT NULL,
      expected_output TEXT NOT NULL,
      is_executable_in_sandbox INTEGER NOT NULL DEFAULT 0,
      order_index INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 19. learning_analytics
    CREATE TABLE IF NOT EXISTS learning_analytics (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      topic_category TEXT NOT NULL,
      lessons_completed INTEGER NOT NULL DEFAULT 0,
      quizzes_attempted INTEGER NOT NULL DEFAULT 0,
      quiz_accuracy REAL NOT NULL DEFAULT 0,
      challenges_solved INTEGER NOT NULL DEFAULT 0,
      bugs_fixed INTEGER NOT NULL DEFAULT 0,
      mastery_score REAL NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, topic_category)
    );

    -- 20. achievements
    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'award',
      color TEXT NOT NULL DEFAULT 'gold',
      criteria_type TEXT NOT NULL,
      criteria_value INTEGER NOT NULL DEFAULT 1,
      xp_bonus INTEGER NOT NULL DEFAULT 50,
      reward_avatar_frame TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 21. user_achievements
    CREATE TABLE IF NOT EXISTS user_achievements (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      achievement_id TEXT NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
      unlocked_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, achievement_id)
    );

    -- 22. user_xp
    CREATE TABLE IF NOT EXISTS user_xp (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
      total_xp INTEGER NOT NULL DEFAULT 0,
      current_level INTEGER NOT NULL DEFAULT 1,
      level_title TEXT NOT NULL DEFAULT 'Seedling Coder',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 23. learning_streaks
    CREATE TABLE IF NOT EXISTS learning_streaks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
      current_streak INTEGER NOT NULL DEFAULT 0,
      longest_streak INTEGER NOT NULL DEFAULT 0,
      last_activity_date TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 24. ai_chat_history
    CREATE TABLE IF NOT EXISTS ai_chat_history (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      conversation_id TEXT NOT NULL,
      title TEXT NOT NULL DEFAULT 'Python Tutor Chat',
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
      content TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'hi')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 25. certificates
    CREATE TABLE IF NOT EXISTS certificates (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
      certificate_code TEXT NOT NULL UNIQUE,
      recipient_name TEXT NOT NULL,
      course_title TEXT NOT NULL,
      level TEXT NOT NULL,
      completion_percentage REAL NOT NULL DEFAULT 100,
      issued_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, course_id)
    );

    -- 26. notifications
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'achievement', 'streak', 'certificate', 'system')),
      is_read INTEGER NOT NULL DEFAULT 0,
      link TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_lessons_course ON lessons(course_id);
    CREATE INDEX IF NOT EXISTS idx_lesson_progress_user ON lesson_progress(user_id);
    CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user ON quiz_attempts(user_id);
    CREATE INDEX IF NOT EXISTS idx_challenge_subs_user ON challenge_submissions(user_id);
    CREATE INDEX IF NOT EXISTS idx_ai_chat_user ON ai_chat_history(user_id, conversation_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);

    -- 27. mascots
    CREATE TABLE IF NOT EXISTS mascots (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      outfit_key TEXT NOT NULL DEFAULT 'default',
      image_url TEXT NOT NULL,
      unlock_criteria TEXT NOT NULL DEFAULT '',
      xp_required INTEGER NOT NULL DEFAULT 0,
      order_index INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 28. user_mascots
    CREATE TABLE IF NOT EXISTS user_mascots (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      mascot_id TEXT NOT NULL REFERENCES mascots(id) ON DELETE CASCADE,
      unlocked_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, mascot_id)
    );

    -- 28b. community_posts
    CREATE TABLE IF NOT EXISTS community_posts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      code_snippet TEXT NOT NULL DEFAULT '',
      likes_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 29. community_comments
    CREATE TABLE IF NOT EXISTS community_comments (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 30. community_likes
    CREATE TABLE IF NOT EXISTS community_likes (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(post_id, user_id)
    );

    -- 31. community_follows
    CREATE TABLE IF NOT EXISTS community_follows (
      id TEXT PRIMARY KEY,
      follower_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      following_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(follower_id, following_id)
    );

    -- 32. community_reports
    CREATE TABLE IF NOT EXISTS community_reports (
      id TEXT PRIMARY KEY,
      reporter_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      target_type TEXT NOT NULL CHECK (target_type IN ('post', 'comment')),
      target_id TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'dismissed')),
      reviewed_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      review_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 33. announcements
    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      level TEXT NOT NULL DEFAULT 'info' CHECK (level IN ('info', 'feature', 'challenge', 'maintenance')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 34. learning_sessions
    CREATE TABLE IF NOT EXISTS learning_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      page_path TEXT NOT NULL DEFAULT '/',
      topic_category TEXT NOT NULL DEFAULT 'general',
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 35. lesson_bookmarks
    CREATE TABLE IF NOT EXISTS lesson_bookmarks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, lesson_id)
    );

    -- 36. friend_requests
    CREATE TABLE IF NOT EXISTS friend_requests (
      id TEXT PRIMARY KEY,
      sender_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      receiver_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(sender_id, receiver_id)
    );

    -- 37. friend_congrats
    CREATE TABLE IF NOT EXISTS friend_congrats (
      id TEXT PRIMARY KEY,
      from_user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      to_user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      milestone_key TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 40. friend_messages
    CREATE TABLE IF NOT EXISTS friend_messages (
      id TEXT PRIMARY KEY,
      sender_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      receiver_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      read_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_friend_messages_pair ON friend_messages(sender_id, receiver_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_friend_messages_unread ON friend_messages(receiver_id, is_read);

    -- 38. assessment_tab_events
    CREATE TABLE IF NOT EXISTS assessment_tab_events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
      event_type TEXT NOT NULL DEFAULT 'visibility_hidden',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 39. admin_audit_logs
    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id TEXT PRIMARY KEY,
      admin_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL DEFAULT '',
      target_id TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe migrations for existing SQLite databases created prior to upgrade
  const ensureColumn = (table: string, col: string, ddl: string) => {
    const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
    if (!cols.some((c) => c.name === col)) {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
    }
  };
  ensureColumn('lessons', 'rich_content', "rich_content TEXT NOT NULL DEFAULT '{}'");
  ensureColumn('library_courses', 'rich_content', "rich_content TEXT NOT NULL DEFAULT '{}'");
  ensureColumn('library_courses', 'prerequisite_lesson_slugs', "prerequisite_lesson_slugs TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('library_courses', 'required_level', "required_level TEXT NOT NULL DEFAULT 'beginner'");

  // Profile mascot, OAuth, theme, privacy, notification, and study time fields
  ensureColumn('profiles', 'active_mascot', "active_mascot TEXT NOT NULL DEFAULT 'default'");
  ensureColumn('profiles', 'google_id', 'google_id TEXT');
  ensureColumn('profiles', 'auth_provider', "auth_provider TEXT NOT NULL DEFAULT 'password'");
  ensureColumn('profiles', 'skill_level', "skill_level TEXT NOT NULL DEFAULT 'beginner'");
  ensureColumn('profiles', 'privacy_public', 'privacy_public INTEGER NOT NULL DEFAULT 1');
  ensureColumn('profiles', 'show_achievements_public', 'show_achievements_public INTEGER NOT NULL DEFAULT 1');
  ensureColumn('profiles', 'show_streak_public', 'show_streak_public INTEGER NOT NULL DEFAULT 1');
  ensureColumn('profiles', 'notify_streak', 'notify_streak INTEGER NOT NULL DEFAULT 1');
  ensureColumn('profiles', 'notify_achievements', 'notify_achievements INTEGER NOT NULL DEFAULT 1');
  ensureColumn('profiles', 'notify_community', 'notify_community INTEGER NOT NULL DEFAULT 1');
  ensureColumn('profiles', 'theme_preference', "theme_preference TEXT NOT NULL DEFAULT 'light'");
  ensureColumn('profiles', 'total_study_seconds', 'total_study_seconds INTEGER NOT NULL DEFAULT 0');

  // Challenge & bug detective metadata
  ensureColumn('coding_challenges', 'input_format', "input_format TEXT NOT NULL DEFAULT ''");
  ensureColumn('coding_challenges', 'constraints', "constraints TEXT NOT NULL DEFAULT ''");
  ensureColumn('coding_challenges', 'hints', "hints TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('bug_detective_tasks', 'hints', "hints TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('bug_detective_tasks', 'error_type', "error_type TEXT NOT NULL DEFAULT 'logic'");

  // Achievements & mascot rewards
  ensureColumn('achievements', 'category', "category TEXT NOT NULL DEFAULT 'learning'");
  ensureColumn('achievements', 'reward_mascot_slug', 'reward_mascot_slug TEXT');

  // Projects & automated verification
  ensureColumn('projects', 'requirements', "requirements TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('projects', 'test_cases', "test_cases TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('projects', 'library_slug', 'library_slug TEXT');
  ensureColumn('projects', 'evaluation_criteria', "evaluation_criteria TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('projects', 'hints', "hints TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('projects', 'example_input', "example_input TEXT NOT NULL DEFAULT ''");
  ensureColumn('projects', 'example_output', "example_output TEXT NOT NULL DEFAULT ''");
  ensureColumn('project_submissions', 'verified', 'verified INTEGER NOT NULL DEFAULT 0');
  ensureColumn('project_submissions', 'test_results', "test_results TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('project_submissions', 'stdout', "stdout TEXT NOT NULL DEFAULT ''");
  ensureColumn('project_submissions', 'stderr', "stderr TEXT NOT NULL DEFAULT ''");
  ensureColumn('project_submissions', 'attempts_count', 'attempts_count INTEGER NOT NULL DEFAULT 0');
  ensureColumn('project_submissions', 'submitted_at', 'submitted_at TEXT');

  ensureColumn('profiles', 'is_active', 'is_active INTEGER NOT NULL DEFAULT 1');
  ensureColumn('profiles', 'must_rotate_password', 'must_rotate_password INTEGER NOT NULL DEFAULT 0');
  ensureColumn('coding_challenges', 'output_format', "output_format TEXT NOT NULL DEFAULT ''");
  ensureColumn('coding_challenges', 'hidden_test_cases', "hidden_test_cases TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('coding_challenges', 'order_index', 'order_index INTEGER NOT NULL DEFAULT 0');
  ensureColumn('coding_challenges', 'blank_template', "blank_template TEXT NOT NULL DEFAULT ''");
  ensureColumn('bug_detective_tasks', 'bug_category', "bug_category TEXT NOT NULL DEFAULT 'LogicalError'");
  ensureColumn('bug_detective_tasks', 'mystery_story', "mystery_story TEXT NOT NULL DEFAULT ''");

  db.exec(`
    CREATE TABLE IF NOT EXISTS challenge_review_flags (
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      challenge_id TEXT NOT NULL REFERENCES coding_challenges(id) ON DELETE CASCADE,
      marked INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, challenge_id)
    );
  `);
  ensureColumn('friend_congrats', 'milestone_key', "milestone_key TEXT NOT NULL DEFAULT ''");
  db.exec(`
    DELETE FROM friend_congrats
    WHERE rowid NOT IN (
      SELECT MIN(rowid) FROM friend_congrats GROUP BY from_user_id, to_user_id, milestone_key
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_friend_congrats_unique
      ON friend_congrats(from_user_id, to_user_id, milestone_key);
  `);

  // Expand library_courses category constraint safely on existing SQLite DBs
  const libDdl = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'library_courses'")
    .get() as { sql?: string } | undefined;
  if (libDdl?.sql && libDdl.sql.includes("CHECK (category IN ('Data Analysis'")) {
    db.exec('PRAGMA foreign_keys = OFF;');
    try {
      db.exec(`
        BEGIN TRANSACTION;
        CREATE TABLE library_courses_new (
          id TEXT PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
          prerequisites TEXT NOT NULL DEFAULT '[]',
          prerequisite_lesson_slugs TEXT NOT NULL DEFAULT '[]',
          required_level TEXT NOT NULL DEFAULT 'beginner' CHECK (required_level IN ('beginner', 'intermediate', 'advanced')),
          introduction TEXT NOT NULL,
          purpose_and_use_cases TEXT NOT NULL,
          install_command TEXT NOT NULL,
          runtime_note TEXT NOT NULL,
          important_functions TEXT NOT NULL DEFAULT '[]',
          rich_content TEXT NOT NULL DEFAULT '{}',
          mini_project_title TEXT NOT NULL,
          mini_project_brief TEXT NOT NULL,
          order_index INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        INSERT INTO library_courses_new SELECT id, slug, name, category, difficulty, prerequisites, prerequisite_lesson_slugs, required_level, introduction, purpose_and_use_cases, install_command, runtime_note, important_functions, rich_content, mini_project_title, mini_project_brief, order_index, created_at, updated_at FROM library_courses;
        DROP TABLE library_courses;
        ALTER TABLE library_courses_new RENAME TO library_courses;
        COMMIT;
      `);
    } finally {
      db.exec('PRAGMA foreign_keys = ON;');
    }
  }

  // Expand projects level constraint safely to include 'libraries'
  const projDdl = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'projects'")
    .get() as { sql?: string } | undefined;
  if (projDdl?.sql && !projDdl.sql.includes("'libraries'")) {
    db.exec('PRAGMA foreign_keys = OFF;');
    try {
      db.exec(`
        BEGIN TRANSACTION;
        CREATE TABLE projects_new (
          id TEXT PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          title TEXT NOT NULL,
          level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced', 'libraries')),
          overview TEXT NOT NULL,
          requirements TEXT NOT NULL DEFAULT '[]',
          learning_objectives TEXT NOT NULL DEFAULT '[]',
          instructions TEXT NOT NULL DEFAULT '[]',
          starter_code TEXT NOT NULL DEFAULT '',
          xp_reward INTEGER NOT NULL DEFAULT 120,
          estimated_minutes INTEGER NOT NULL DEFAULT 45,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now')),
          test_cases TEXT NOT NULL DEFAULT '[]',
          library_slug TEXT,
          evaluation_criteria TEXT NOT NULL DEFAULT '[]',
          hints TEXT NOT NULL DEFAULT '[]',
          example_input TEXT NOT NULL DEFAULT '',
          example_output TEXT NOT NULL DEFAULT ''
        );
        INSERT INTO projects_new (
          id, slug, title, level, overview, requirements, learning_objectives, instructions,
          starter_code, xp_reward, estimated_minutes, created_at, updated_at,
          test_cases, library_slug, evaluation_criteria, hints, example_input, example_output
        )
        SELECT
          id, slug, title, level, overview, requirements, learning_objectives, instructions,
          starter_code, xp_reward, estimated_minutes, created_at, updated_at,
          test_cases, library_slug, evaluation_criteria, hints, example_input, example_output
        FROM projects;
        DROP TABLE projects;
        ALTER TABLE projects_new RENAME TO projects;
        COMMIT;
      `);
    } finally {
      db.exec('PRAGMA foreign_keys = ON;');
    }
  }

  // Expand coding_challenges challenge_type constraint safely to include 'fill_blank'
  const chDdl = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'coding_challenges'")
    .get() as { sql?: string } | undefined;
  if (chDdl?.sql && !chDdl.sql.includes("'fill_blank'")) {
    db.exec('PRAGMA foreign_keys = OFF;');
    try {
      db.exec(`
        BEGIN TRANSACTION;
        CREATE TABLE coding_challenges_new (
          id TEXT PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
          challenge_type TEXT NOT NULL DEFAULT 'write_code' CHECK (challenge_type IN ('write_code', 'output_prediction', 'find_error', 'mcq', 'fill_blank')),
          topic_category TEXT NOT NULL DEFAULT 'basics',
          level TEXT NOT NULL DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'advanced')),
          estimated_minutes INTEGER NOT NULL DEFAULT 10,
          xp_reward INTEGER NOT NULL DEFAULT 50,
          is_daily INTEGER NOT NULL DEFAULT 0,
          daily_date TEXT,
          starter_code TEXT NOT NULL DEFAULT '',
          example_input TEXT NOT NULL DEFAULT '',
          example_output TEXT NOT NULL DEFAULT '',
          test_cases TEXT NOT NULL DEFAULT '[]',
          solution_code TEXT NOT NULL DEFAULT '',
          explanation TEXT NOT NULL DEFAULT '',
          options TEXT NOT NULL DEFAULT '[]',
          correct_option_index INTEGER,
          time_limit_seconds INTEGER,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now')),
          input_format TEXT NOT NULL DEFAULT '',
          constraints TEXT NOT NULL DEFAULT '',
          hints TEXT NOT NULL DEFAULT '[]',
          output_format TEXT NOT NULL DEFAULT '',
          hidden_test_cases TEXT NOT NULL DEFAULT '[]',
          order_index INTEGER NOT NULL DEFAULT 0,
          blank_template TEXT NOT NULL DEFAULT ''
        );
        INSERT INTO coding_challenges_new (
          id, slug, title, description, difficulty, challenge_type, topic_category, level,
          estimated_minutes, xp_reward, is_daily, daily_date, starter_code, example_input,
          example_output, test_cases, solution_code, explanation, options, correct_option_index,
          time_limit_seconds, created_at, updated_at, input_format, constraints, hints,
          output_format, hidden_test_cases, order_index, blank_template
        )
        SELECT
          id, slug, title, description, difficulty, challenge_type, topic_category, level,
          estimated_minutes, xp_reward, is_daily, daily_date, starter_code, example_input,
          example_output, test_cases, solution_code, explanation, options, correct_option_index,
          time_limit_seconds, created_at, updated_at, input_format, constraints, hints,
          output_format, hidden_test_cases, order_index, blank_template
        FROM coding_challenges;
        DROP TABLE coding_challenges;
        ALTER TABLE coding_challenges_new RENAME TO coding_challenges;
        COMMIT;
      `);
    } finally {
      db.exec('PRAGMA foreign_keys = ON;');
    }
  }

  // AI Live Interview tables (strictly additive, scoped per authenticated student)
  db.exec(`
    CREATE TABLE IF NOT EXISTS interview_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      interview_type TEXT NOT NULL CHECK (interview_type IN ('technical', 'hr', 'complete', 'topic_practice')),
      course_slug TEXT NOT NULL,
      course_title TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced', 'job_ready')),
      selected_topics TEXT NOT NULL DEFAULT '[]',
      topic_selection_mode TEXT NOT NULL DEFAULT 'all_completed' CHECK (topic_selection_mode IN ('all_completed', 'single', 'multiple')),
      duration_minutes INTEGER NOT NULL DEFAULT 15,
      current_round TEXT NOT NULL DEFAULT 'introduction' CHECK (current_round IN ('introduction', 'technical', 'practical', 'hr', 'follow_up', 'completed')),
      status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'ended_early')),
      avatar_mode TEXT NOT NULL DEFAULT 'studio' CHECK (avatar_mode IN ('heygen', 'did', 'studio')),
      question_count INTEGER NOT NULL DEFAULT 0,
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      ended_at TEXT,
      elapsed_seconds INTEGER NOT NULL DEFAULT 0,
      overall_score REAL,
      technical_score REAL,
      conceptual_score REAL,
      problem_solving_score REAL,
      communication_score REAL,
      clarity_score REAL,
      fluency_indicator_score REAL,
      correct_count INTEGER NOT NULL DEFAULT 0,
      partial_count INTEGER NOT NULL DEFAULT 0,
      incorrect_count INTEGER NOT NULL DEFAULT 0,
      report_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS interview_turns (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
      turn_index INTEGER NOT NULL,
      round_name TEXT NOT NULL,
      question_category TEXT NOT NULL DEFAULT 'conceptual',
      speaker TEXT NOT NULL CHECK (speaker IN ('interviewer', 'student')),
      content TEXT NOT NULL,
      input_mode TEXT NOT NULL DEFAULT 'voice' CHECK (input_mode IN ('voice', 'text', 'system')),
      speaking_duration_ms INTEGER NOT NULL DEFAULT 0,
      word_count INTEGER NOT NULL DEFAULT 0,
      evaluation_verdict TEXT,
      evaluation_notes TEXT,
      what_was_correct TEXT,
      what_was_missing TEXT,
      suggested_better_answer TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_interview_sessions_user ON interview_sessions(user_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_interview_turns_session ON interview_turns(session_id, turn_index ASC);
  `);
}
