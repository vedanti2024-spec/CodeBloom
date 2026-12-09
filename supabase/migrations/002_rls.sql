-- ============================================================================
-- CodeBloom Row Level Security (RLS) Policies
-- ============================================================================

-- Helper: check if current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS on all 26 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coding_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_code ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.code_execution_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bug_detective_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bug_detective_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_xp ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 1. profiles: users read/update own profile (cannot elevate role); admins read all
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id AND role = 'student');

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

-- 2-4, 6-7, 9, 13, 15, 17-18, 20: Public educational content readable by authenticated students, writable only by admin
CREATE POLICY "courses_read_auth" ON public.courses FOR SELECT TO authenticated USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "courses_admin_all" ON public.courses FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "modules_read_auth" ON public.modules FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "modules_admin_all" ON public.modules FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "lessons_read_auth" ON public.lessons FOR SELECT TO authenticated USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "lessons_admin_all" ON public.lessons FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "quizzes_read_auth" ON public.quizzes FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "quizzes_admin_all" ON public.quizzes FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "quiz_questions_read_auth" ON public.quiz_questions FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "quiz_questions_admin_all" ON public.quiz_questions FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "challenges_read_auth" ON public.coding_challenges FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "challenges_admin_all" ON public.coding_challenges FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "bug_tasks_read_auth" ON public.bug_detective_tasks FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "bug_tasks_admin_all" ON public.bug_detective_tasks FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "projects_read_auth" ON public.projects FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "projects_admin_all" ON public.projects FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "library_courses_read_auth" ON public.library_courses FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "library_courses_admin_all" ON public.library_courses FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "library_lessons_read_auth" ON public.library_lessons FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "library_lessons_admin_all" ON public.library_lessons FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "achievements_read_auth" ON public.achievements FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "achievements_admin_all" ON public.achievements FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- User-owned private tables (students read/write only own rows; server-side functions award XP/badges/certificates)
CREATE POLICY "lesson_progress_own" ON public.lesson_progress
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "quiz_attempts_select_own" ON public.quiz_attempts
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "challenge_submissions_select_own" ON public.challenge_submissions
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "saved_code_own" ON public.saved_code
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "exec_history_own" ON public.code_execution_history
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "bug_submissions_select_own" ON public.bug_detective_submissions
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "project_submissions_own" ON public.project_submissions
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "learning_analytics_select_own" ON public.learning_analytics
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "user_achievements_select_own" ON public.user_achievements
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "user_xp_select_own" ON public.user_xp
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "learning_streaks_select_own" ON public.learning_streaks
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "ai_chat_history_own" ON public.ai_chat_history
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Certificates: owner can read; public verification lookup by certificate_code uses a SECURITY DEFINER RPC
CREATE POLICY "certificates_select_own" ON public.certificates
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "notifications_own" ON public.notifications
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Public verification RPC for certificates
CREATE OR REPLACE FUNCTION public.verify_certificate(p_code TEXT)
RETURNS TABLE (
  certificate_code TEXT,
  recipient_name TEXT,
  course_title TEXT,
  level TEXT,
  completion_percentage NUMERIC,
  issued_at TIMESTAMPTZ
) AS $$
  SELECT certificate_code, recipient_name, course_title, level, completion_percentage, issued_at
  FROM public.certificates
  WHERE certificate_code = p_code
  LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;
