import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Captions,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code2,
  Cpu,
  History,
  Info,
  Layers,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  Play,
  RefreshCw,
  Repeat,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
  Video,
  VideoOff,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiRequest, ApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { InterviewAvatarStage, type AvatarCapabilitiesClient } from '@/components/InterviewAvatarStage';
import { buildLiveInterviewWsUrl, LiveInterviewAudioEngine } from '@/lib/liveAudioEngine';

type ScreenView = 'setup' | 'room' | 'report' | 'history';
type InterviewType = 'technical' | 'hr' | 'complete' | 'topic_practice';
type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'job_ready';
type TopicSelectionMode = 'all_completed' | 'single' | 'multiple';

interface TopicOption {
  slug: string;
  title: string;
  topicCategory: string;
  courseTitle: string;
  completed: boolean;
}

interface CourseOption {
  slug: string;
  title: string;
  description: string;
  level: string;
  topics: TopicOption[];
}

interface ConfigResponse {
  capabilities: {
    aiBrain: { configured: boolean; provider: string | null; model: string | null; message: string };
    realtimeAudio?: { configured: boolean; model: string; transport: string; wsPath: string };
    videoAvatar: AvatarCapabilitiesClient;
  };
  courses: CourseOption[];
}

interface InterviewTurn {
  id: string;
  turn_index: number;
  round_name: string;
  question_category: string;
  speaker: 'interviewer' | 'student';
  content: string;
  input_mode: string;
  word_count: number;
  evaluation_verdict?: string | null;
}

interface InterviewSession {
  id: string;
  interview_type: InterviewType;
  course_slug: string;
  course_title: string;
  difficulty: Difficulty;
  selected_topics: string[];
  topic_selection_mode: TopicSelectionMode;
  duration_minutes: number;
  current_round: string;
  status: 'in_progress' | 'completed' | 'ended_early';
  avatar_mode: string;
  question_count: number;
  started_at: string;
  ended_at?: string | null;
  elapsed_seconds: number;
  overall_score?: number | null;
  technical_score?: number | null;
  conceptual_score?: number | null;
  problem_solving_score?: number | null;
  communication_score?: number | null;
  clarity_score?: number | null;
  fluency_indicator_score?: number | null;
  correct_count?: number;
  partial_count?: number;
  incorrect_count?: number;
  created_at: string;
}

interface InterviewReport {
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

interface HistoryResponse {
  sessions: InterviewSession[];
  comparisonTrend: Array<{
    attempt: string;
    date: string;
    courseTitle: string;
    overallScore: number;
    technicalScore: number;
    communicationScore: number;
    problemSolvingScore: number;
    clarityScore: number;
  }>;
}

interface SpeechRecognitionAlternative {
  transcript: string;
}
interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternative;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResult;
  };
}
interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

const INTERVIEW_TYPES: Array<{
  id: InterviewType;
  title: string;
  description: string;
  rounds: string;
  icon: React.ReactNode;
  accent: string;
}> = [
  {
    id: 'technical',
    title: 'Technical Mock Interview',
    description: 'Core syntax, definitions, code output prediction, debugging, and live technical follow-ups.',
    rounds: 'Intro + Technical + Practical + Follow-ups',
    icon: <Code2 className="w-5 h-5" />,
    accent: 'bg-[#EDE9FE] text-[#5E3AC4]',
  },
  {
    id: 'hr',
    title: 'HR Mock Interview',
    description: 'Behavioral scenarios, strengths & weaknesses, teamwork, conflict handling, and career goals.',
    rounds: 'Intro + HR Behavioral + Follow-ups',
    icon: <UserCheck className="w-5 h-5" />,
    accent: 'bg-sky-100 text-sky-700',
  },
  {
    id: 'complete',
    title: 'Complete Job Interview',
    description: 'Full company hiring simulation combining introduction, technical deep-dive, problem-solving, and HR.',
    rounds: 'All 5 Realistic Rounds',
    icon: <Briefcase className="w-5 h-5" />,
    accent: 'bg-emerald-100 text-emerald-700',
  },
  {
    id: 'topic_practice',
    title: 'Topic-Based Practice Interview',
    description: 'Targeted oral drill strictly focused on your chosen completed Python topics.',
    rounds: 'Deep Topic Cross-Questioning',
    icon: <Target className="w-5 h-5" />,
    accent: 'bg-amber-100 text-amber-700',
  },
];

const DIFFICULTIES: Array<{ id: Difficulty; label: string; desc: string }> = [
  { id: 'beginner', label: 'Beginner', desc: 'Foundational concepts, clear wording, supportive pace' },
  { id: 'intermediate', label: 'Intermediate', desc: 'Comparisons, practical usage, moderate follow-ups' },
  { id: 'advanced', label: 'Advanced', desc: 'Internals, edge cases, debugging & optimization' },
  { id: 'job_ready', label: 'Job-Ready', desc: 'Company hiring bar with dynamic cross-questioning' },
];

const ROUND_LABELS: Record<string, string> = {
  introduction: 'Round 1: Introduction',
  technical: 'Round 2: Technical Interview',
  practical: 'Round 3: Practical & Problem-Solving',
  hr: 'Round 4: HR Behavioral',
  follow_up: 'Round 5: Deep Follow-Up',
  completed: 'Interview Closing',
};

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const LiveInterviewPage: React.FC = () => {
  const { user } = useAuth();
  const [view, setView] = useState<ScreenView>('setup');
  const [config, setConfig] = useState<ConfigResponse | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [showAvatarSetup, setShowAvatarSetup] = useState(false);

  // Setup state
  const [interviewType, setInterviewType] = useState<InterviewType>('complete');
  const [courseSlug, setCourseSlug] = useState('all-python');
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [topicMode, setTopicMode] = useState<TopicSelectionMode>('all_completed');
  const [selectedTopicSlugs, setSelectedTopicSlugs] = useState<string[]>([]);
  const [durationMinutes, setDurationMinutes] = useState<number>(15);
  const [consentChecked, setConsentChecked] = useState(true);
  const [starting, setStarting] = useState(false);
  const [setupError, setSetupError] = useState('');

  // Active Room state
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [turns, setTurns] = useState<InterviewTurn[]>([]);
  const [currentCaption, setCurrentCaption] = useState('');
  const [studentCaption, setStudentCaption] = useState('');
  const [showCaptions, setShowCaptions] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [speechTrigger, setSpeechTrigger] = useState<{ id: number; text: string } | null>(null);

  // Continuous Real-Time Mic / Camera / WebSocket state
  const [micStatus, setMicStatus] = useState<'permission_required' | 'active' | 'muted' | 'denied'>('permission_required');
  const [micDeviceLabel, setMicDeviceLabel] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [studentVoiceActive, setStudentVoiceActive] = useState(false);
  const [wsStatus, setWsStatus] = useState<'connecting' | 'connected' | 'error' | 'closed'>('closed');
  const [cameraOn, setCameraOn] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const [fallbackText, setFallbackText] = useState('');
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [finishingInterview, setFinishingInterview] = useState(false);
  const [roomError, setRoomError] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Report & History state
  const [searchParams, setSearchParams] = useSearchParams();
  const [report, setReport] = useState<InterviewReport | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [reportLoadError, setReportLoadError] = useState('');
  const [xpEarned, setXpEarned] = useState(0);
  const [history, setHistory] = useState<HistoryResponse | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const studentVideoRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const audioEngineRef = useRef<LiveInterviewAudioEngine | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const elapsedRef = useRef(0);
  useEffect(() => {
    elapsedRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  // Load config & capabilities cleanly
  const loadConfig = useCallback(async () => {
    setLoadingConfig(true);
    try {
      const res = await apiRequest<ConfigResponse>('/interviews/config');
      setConfig(res);
    } catch (err) {
      setSetupError(err instanceof ApiError ? err.message : 'Unable to load interview configuration.');
    } finally {
      setLoadingConfig(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await apiRequest<HistoryResponse>('/interviews/history');
      setHistory(res);
    } catch {
      // ignore transient error
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadConfig();
    void loadHistory();
  }, [loadConfig, loadHistory]);

  // Selected course object & topic classification
  const selectedCourse = useMemo(
    () => config?.courses.find((c) => c.slug === courseSlug) || config?.courses[0] || null,
    [config, courseSlug]
  );

  const completedTopics = useMemo(
    () => selectedCourse?.topics.filter((t) => t.completed) || [],
    [selectedCourse]
  );
  const uncompletedTopics = useMemo(
    () => selectedCourse?.topics.filter((t) => !t.completed) || [],
    [selectedCourse]
  );

  useEffect(() => {
    setSelectedTopicSlugs([]);
    if (completedTopics.length === 0 && topicMode !== 'all_completed') {
      setTopicMode('all_completed');
    }
  }, [courseSlug]);

  // Interview live countdown timer
  useEffect(() => {
    if (view !== 'room' || !session || session.status !== 'in_progress') return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [view, session]);

  const stopCamera = useCallback(() => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
    if (studentVideoRef.current) {
      studentVideoRef.current.srcObject = null;
    }
    setCameraOn(false);
  }, []);

  const teardownRealtimeAudio = useCallback(() => {
    if (wsRef.current) {
      try {
        wsRef.current.close(1000, 'Session teardown');
      } catch {
        // ignore
      }
      wsRef.current = null;
    }
    if (audioEngineRef.current) {
      audioEngineRef.current.dispose();
      audioEngineRef.current = null;
    }
    setWsStatus('closed');
    setIsSpeaking(false);
    setIsProcessing(false);
    setMicLevel(0);
    setStudentVoiceActive(false);
  }, []);

  useEffect(() => {
    return () => {
      teardownRealtimeAudio();
      stopCamera();
    };
  }, [teardownRealtimeAudio, stopCamera]);

  const toggleCamera = async () => {
    setMediaError('');
    if (cameraOn) {
      stopCamera();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setMediaError('Camera preview is unavailable in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      cameraStreamRef.current = stream;
      setCameraOn(true);
      setTimeout(() => {
        if (studentVideoRef.current) {
          studentVideoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setMediaError('Camera permission denied or no camera device detected. Voice interview continues normally.');
    }
  };

  // Connect WebSocket bridge for Gemini 3.8 Live bidirectional audio streaming
  const connectLiveAudioSocket = useCallback((targetSessionId: string, engine: LiveInterviewAudioEngine) => {
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
    }

    setWsStatus('connecting');
    setIsProcessing(true);
    setRoomError('');

    const ws = new WebSocket(buildLiveInterviewWsUrl(targetSessionId));
    wsRef.current = ws;

    ws.onmessage = (event) => {
      let msg: {
        type?: string;
        data?: string;
        text?: string;
        message?: string;
        turns?: InterviewTurn[];
      };
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }

      if (msg.type === 'session_ready') {
        setWsStatus('connected');
        setIsProcessing(true); // waiting for Alex's opening audio greeting
      } else if (msg.type === 'ai_audio' && msg.data) {
        setIsProcessing(false);
        engine.enqueuePcm24kAudio(msg.data);
      } else if (msg.type === 'ai_transcript' && msg.text) {
        setCurrentCaption(msg.text);
        setSpeechTrigger({ id: Date.now(), text: msg.text });
      } else if (msg.type === 'student_transcript' && msg.text) {
        setStudentCaption(msg.text);
        setIsProcessing(true);
      } else if (msg.type === 'interrupted') {
        engine.clearPlaybackQueue();
        setIsSpeaking(false);
      } else if (msg.type === 'turn_complete') {
        setIsProcessing(false);
        setStudentCaption('');
        if (Array.isArray(msg.turns)) {
          setTurns(msg.turns);
        }
      } else if (msg.type === 'error') {
        setWsStatus('error');
        setIsProcessing(false);
        setRoomError(msg.message || 'Real-time voice connection encountered an error.');
      }
    };

    ws.onerror = () => {
      setWsStatus('error');
      setIsProcessing(false);
      setRoomError('WebSocket audio connection failed. Check backend server and retry reconnect.');
    };

    ws.onclose = (ev) => {
      setIsProcessing(false);
      if (ev.code !== 1000) {
        setWsStatus('closed');
      }
    };
  }, []);

  // Initialize continuous audio engine ONCE
  const ensureAudioEngine = useCallback(async () => {
    if (!audioEngineRef.current) {
      let speechStoppedTimer: number | null = null;
      audioEngineRef.current = new LiveInterviewAudioEngine({
        onAudioChunk: (base64Pcm16k) => {
          const ws = wsRef.current;
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                type: 'audio_chunk',
                data: base64Pcm16k,
                mimeType: 'audio/pcm;rate=16000',
                elapsedSeconds: elapsedRef.current,
              })
            );
          }
        },
        onMicLevel: (level, activeSpeech) => {
          setMicLevel(level);
          if (activeSpeech) {
            setStudentVoiceActive(true);
            if (speechStoppedTimer) window.clearTimeout(speechStoppedTimer);
            speechStoppedTimer = window.setTimeout(() => {
              setStudentVoiceActive(false);
            }, 950);
          }
        },
        onPlaybackStateChange: (playing) => {
          setIsSpeaking(playing);
          if (playing) {
            setIsProcessing(false);
          }
        },
      });
    }

    audioEngineRef.current.ensureOutputContext();

    try {
      const { deviceLabel } = await audioEngineRef.current.startMicrophone();
      setMicDeviceLabel(deviceLabel);
      setMicStatus('active');
      setMediaError('');
    } catch (err) {
      setMicStatus('denied');
      setMediaError(err instanceof Error ? err.message : 'Microphone permission denied.');
    }

    return audioEngineRef.current;
  }, []);

  // Start Live Interview Session — requests mic permission ONCE and starts continuous streaming
  const handleStartInterview = async () => {
    setSetupError('');
    if (!consentChecked) {
      setSetupError('Please confirm consent to voice transcription and storing your interview report privately.');
      return;
    }
    if (interviewType !== 'hr' && topicMode !== 'all_completed' && selectedTopicSlugs.length === 0) {
      setSetupError('Please select at least one completed curriculum topic to focus on.');
      return;
    }

    setStarting(true);
    try {
      // Request microphone & unlock AudioContext directly on user click
      const engine = await ensureAudioEngine();

      const res = await apiRequest<{
        session: InterviewSession;
        turns: InterviewTurn[];
        openingMessage: string;
      }>('/interviews/sessions', {
        method: 'POST',
        body: JSON.stringify({
          interviewType,
          courseSlug,
          difficulty,
          topicSelectionMode: topicMode,
          selectedTopics: selectedTopicSlugs,
          durationMinutes,
          liveAudioMode: true,
        }),
      });

      setSession(res.session);
      setTurns(res.turns || []);
      setCurrentCaption('');
      setStudentCaption('');
      setFallbackText('');
      setElapsedSeconds(0);
      setReport(null);
      setRoomError('');
      setView('room');

      connectLiveAudioSocket(res.session.id, engine);
    } catch (err) {
      teardownRealtimeAudio();
      setSetupError(err instanceof ApiError ? err.message : 'Unable to start interview.');
    } finally {
      setStarting(false);
    }
  };

  // Manual Mute / Unmute (never tears down session; sends audioStreamEnd cleanly on mute)
  const handleToggleMute = async () => {
    if (micStatus === 'denied' || micStatus === 'permission_required' || !audioEngineRef.current) {
      await ensureAudioEngine();
      return;
    }
    const nextMuted = !audioEngineRef.current.isMuted();
    audioEngineRef.current.setMuted(nextMuted);
    setMicStatus(nextMuted ? 'muted' : 'active');
    if (nextMuted && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'audio_stream_end' }));
    }
  };

  // Finish Interview & Generate Real Evaluation Report
  const handleCompleteInterview = useCallback(
    async (endedEarly: boolean) => {
      if (!session || finishingInterview) return;
      setFinishingInterview(true);
      setRoomError('');

      // Flush trailing live microphone turn cleanly before closing WS so final speech persists to DB
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(JSON.stringify({ type: 'audio_stream_end' }));
        } catch {
          // ignore
        }
        await new Promise((r) => setTimeout(r, 120));
      }

      teardownRealtimeAudio();
      stopCamera();

      try {
        const res = await apiRequest<{
          session: InterviewSession;
          report: InterviewReport;
          xpEarned: number;
        }>(`/interviews/sessions/${session.id}/complete`, {
          method: 'POST',
          body: JSON.stringify({
            endedEarly,
            elapsedSeconds: elapsedRef.current,
          }),
        });
        setRoomError('');
        setReportLoadError('');
        setSession(res.session);
        setReport(res.report);
        setXpEarned(res.xpEarned || 0);
        setView('report');
        if (res.session?.id) {
          setSearchParams({ report: res.session.id });
        }
        void loadHistory();
      } catch (err) {
        setRoomError(err instanceof ApiError ? err.message : 'Failed to generate interview evaluation report.');
      } finally {
        setFinishingInterview(false);
      }
    },
    [session, finishingInterview, teardownRealtimeAudio, stopCamera, loadHistory]
  );

  // Optional keyboard fallback message inside live WebSocket session
  const handleSendTextFallback = () => {
    const trimmed = fallbackText.trim();
    if (!trimmed || submittingAnswer) return;
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setRoomError('Live audio WebSocket is disconnected. Reconnect first.');
      return;
    }
    setSubmittingAnswer(true);
    setIsProcessing(true);
    setStudentCaption(trimmed);
    ws.send(JSON.stringify({ type: 'text_input', text: trimmed, elapsedSeconds: elapsedRef.current }));
    setFallbackText('');
    setTimeout(() => setSubmittingAnswer(false), 400);
  };

  const hasValidReportShape = (r: unknown): r is InterviewReport => {
    if (!r || typeof r !== 'object') return false;
    const candidate = r as Partial<InterviewReport>;
    return Boolean(candidate.scores && candidate.counts && typeof candidate.overallScore === 'number');
  };

  const handleOpenSavedReport = useCallback(async (sessionId: string, updateUrl = true) => {
    setLoadingReport(true);
    setReportLoadError('');
    setSetupError('');
    setView('report');
    if (updateUrl) {
      setSearchParams({ report: sessionId });
    }
    try {
      const res = await apiRequest<{
        session: InterviewSession;
        turns: InterviewTurn[];
        report: InterviewReport | null;
      }>(`/interviews/sessions/${sessionId}`);
      setSession(res.session);
      setTurns(Array.isArray(res.turns) ? res.turns : []);
      if (hasValidReportShape(res.report)) {
        setReport(res.report);
      } else {
        setReport(null);
        setReportLoadError(
          res.session?.status === 'in_progress'
            ? 'This session has not been finalized yet, so its evaluation report has not been generated.'
            : 'No saved evaluation report data was found for this interview session.'
        );
      }
      setXpEarned(0);
    } catch (err) {
      setReport(null);
      setSession(null);
      setReportLoadError(err instanceof ApiError ? err.message : 'Unable to load saved interview report.');
    } finally {
      setLoadingReport(false);
    }
  }, [setSearchParams]);

  const goToSetup = useCallback(() => {
    setSearchParams({});
    setReportLoadError('');
    setView('setup');
  }, [setSearchParams]);

  const goToHistory = useCallback(() => {
    setSearchParams({});
    setReportLoadError('');
    void loadHistory();
    setView('history');
  }, [setSearchParams, loadHistory]);

  // Support refreshing or directly opening ?report=<sessionId> cleanly without blank screen
  useEffect(() => {
    const reportSessionId = searchParams.get('report');
    if (reportSessionId && (view !== 'report' || (session?.id !== reportSessionId && !loadingReport && !reportLoadError))) {
      void handleOpenSavedReport(reportSessionId, false);
    }
  }, [searchParams, view, session?.id, loadingReport, reportLoadError, handleOpenSavedReport]);

  const timeLimitSeconds = (session?.duration_minutes || 15) * 60;
  const remainingSeconds = Math.max(0, timeLimitSeconds - elapsedSeconds);

  // ==================== SCREEN 4: INTERVIEW HISTORY VIEW ====================
  if (view === 'history') {
    return (
      <div className="space-y-6">
        <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              onClick={goToSetup}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5E3AC4] hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Interview Dashboard
            </button>
            <h1 className="text-xl sm:text-2xl font-black text-[#171936] flex items-center gap-2">
              <History className="w-6 h-6 text-[#6540D7]" />
              <span>AI Live Interview History &amp; Progress</span>
            </h1>
            <p className="text-sm text-[#4A4969]">
              Compare scores across attempts for {user?.full_name || user?.username} and revisit full evaluation reports.
            </p>
          </div>
          <button
            onClick={goToSetup}
            className="bloom-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2"
          >
            <Video className="w-4 h-4" /> New Mock Interview
          </button>
        </div>

        {/* Comparison Trend Chart across Attempts */}
        {history && history.comparisonTrend.length >= 2 && (
          <div className="bloom-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#171936] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#6540D7]" />
                <span>Performance Comparison Across Attempts</span>
              </h2>
              <span className="text-xs font-semibold text-[#5B5E7B]">
                Showing last {history.comparisonTrend.length} completed interviews
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history.comparisonTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAFF" />
                  <XAxis dataKey="attempt" tick={{ fontSize: 12, fill: '#4A4969' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#4A4969' }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="overallScore" name="Overall" stroke="#6540D7" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="technicalScore" name="Technical" stroke="#10B981" strokeWidth={2} />
                  <Line type="monotone" dataKey="communicationScore" name="Communication" stroke="#3B82F6" strokeWidth={2} />
                  <Line type="monotone" dataKey="problemSolvingScore" name="Problem-Solving" stroke="#F59E0B" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Saved Sessions List */}
        <div className="bloom-card p-6">
          <h2 className="text-base font-extrabold text-[#171936] mb-4">Your Past Interview Sessions</h2>
          {loadingHistory ? (
            <div className="py-10 text-center text-sm text-[#5B5E7B]">Loading your interview history...</div>
          ) : !history || history.sessions.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-[#5B5E7B]">You have not completed any AI Live Interviews yet.</p>
              <button onClick={() => setView('setup')} className="bloom-btn-primary px-5 py-2 text-xs">
                Start Your First Interview
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {history.sessions.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-sm text-[#171936]">{s.course_title}</span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EDE5FF] text-[#5E3AC4] capitalize">
                        {s.interview_type.replace('_', ' ')}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#E2D6FF] text-[#4A4969] capitalize">
                        {s.difficulty.replace('_', '-')}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full capitalize ${
                          s.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : s.status === 'ended_early'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-sky-100 text-sky-700'
                        }`}
                      >
                        {s.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-[#5B5E7B] flex flex-wrap items-center gap-3">
                      <span>{new Date(s.created_at).toLocaleString()}</span>
                      <span>Duration: {formatDuration(s.elapsed_seconds || 0)}</span>
                      {typeof s.technical_score === 'number' && <span>Tech: {Math.round(s.technical_score)}%</span>}
                      {typeof s.communication_score === 'number' && <span>Comm: {Math.round(s.communication_score)}%</span>}
                      {typeof s.problem_solving_score === 'number' && (
                        <span>Problem-Solving: {Math.round(s.problem_solving_score)}%</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {typeof s.overall_score === 'number' && (
                      <div className="text-right">
                        <div className="text-lg font-black text-[#6540D7]">{Math.round(s.overall_score)}%</div>
                        <div className="text-[10px] font-semibold text-[#5B5E7B]">Overall</div>
                      </div>
                    )}
                    <button
                      onClick={() => void handleOpenSavedReport(s.id)}
                      className="px-4 py-2 rounded-full bg-white border border-[#DFD2FF] hover:border-[#7555D9] text-xs font-bold text-[#171936] inline-flex items-center gap-1.5 transition"
                    >
                      <span>{s.status === 'in_progress' ? 'Generate / Open Report' : 'Open Report'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== SCREEN 3: INTERVIEW RESULT & PERFORMANCE REPORT ====================
  if (view === 'report') {
    if (loadingReport) {
      return (
        <div className="bloom-card p-10 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#6540D7] mx-auto" />
          <h2 className="text-base font-extrabold text-[#171936]">Loading Interview Evaluation Report...</h2>
          <p className="text-xs text-[#5B5E7B]">Fetching saved performance scores, skill metrics, and question reviews.</p>
        </div>
      );
    }

    if (!report || !hasValidReportShape(report) || !session) {
      const canFinalizeSession = Boolean(session && session.status === 'in_progress');
      return (
        <div className="space-y-4">
          <div className="bloom-card p-8 max-w-2xl mx-auto text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-black text-[#171936]">
              {canFinalizeSession ? 'Interview Report Not Generated Yet' : 'Interview Report Unavailable'}
            </h2>
            <p className="text-sm text-[#4A4969]">
              {reportLoadError ||
                'This interview report could not be loaded. It may still be in progress or its saved evaluation data is missing.'}
            </p>
            {session && (
              <div className="text-xs text-[#5B5E7B] bg-[#FAF8FF] border border-[#EDE6FF] rounded-2xl p-3 inline-flex flex-wrap items-center justify-center gap-3">
                <span>Course: <strong>{session.course_title}</strong></span>
                <span>•</span>
                <span>Recorded Turns: <strong>{turns.length}</strong></span>
                <span>•</span>
                <span className="capitalize">Status: <strong>{session.status.replace('_', ' ')}</strong></span>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {canFinalizeSession && session && (
                <button
                  type="button"
                  disabled={finishingInterview}
                  onClick={() => void handleCompleteInterview(true)}
                  className="bloom-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2 disabled:opacity-50"
                >
                  {finishingInterview ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4" />}
                  <span>{finishingInterview ? 'Generating Evaluation Report...' : 'Generate Evaluation Report Now'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={goToHistory}
                className="px-4 py-2.5 rounded-full bg-white border border-[#DFD2FF] text-sm font-bold text-[#171936] hover:border-[#7555D9] inline-flex items-center gap-1.5"
              >
                <History className="w-4 h-4 text-[#6540D7]" /> Back to Interview History
              </button>
              <button
                type="button"
                onClick={goToSetup}
                className="px-4 py-2.5 rounded-full bg-[#FAF8FF] border border-[#EDE6FF] text-sm font-bold text-[#5E3AC4] hover:border-[#7555D9]"
              >
                Interview Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }

    const safeScores = {
      technicalKnowledge: Number(report.scores?.technicalKnowledge ?? 0),
      conceptualUnderstanding: Number(report.scores?.conceptualUnderstanding ?? 0),
      problemSolving: Number(report.scores?.problemSolving ?? 0),
      communicationSkills: Number(report.scores?.communicationSkills ?? 0),
      answerClarity: Number(report.scores?.answerClarity ?? 0),
      fluencyIndicatorApproximate: Number(report.scores?.fluencyIndicatorApproximate ?? 0),
    };
    const safeCounts = {
      attempted: Number(report.counts?.attempted ?? 0),
      correct: Number(report.counts?.correct ?? 0),
      partial: Number(report.counts?.partial ?? 0),
      incorrect: Number(report.counts?.incorrect ?? 0),
    };
    const safeStrongTopics = Array.isArray(report.strongTopics) ? report.strongTopics : [];
    const safeWeakTopics = Array.isArray(report.weakTopics) ? report.weakTopics : [];
    const safeCorrectHighlights = Array.isArray(report.correctHighlights) ? report.correctHighlights : [];
    const safeAreasForImprovement = Array.isArray(report.areasForImprovement) ? report.areasForImprovement : [];
    const safePersonalizedSuggestions = Array.isArray(report.personalizedSuggestions) ? report.personalizedSuggestions : [];
    const safeRecommendedLessons = Array.isArray(report.recommendedLessons) ? report.recommendedLessons : [];
    const safeQuestionReviews = Array.isArray(report.questionReviews) ? report.questionReviews : [];

    const scoreItems = [
      { label: 'Technical Knowledge', val: safeScores.technicalKnowledge, color: 'bg-[#6540D7]' },
      { label: 'Conceptual Understanding', val: safeScores.conceptualUnderstanding, color: 'bg-indigo-500' },
      { label: 'Problem-Solving Skills', val: safeScores.problemSolving, color: 'bg-emerald-500' },
      { label: 'Communication Skills', val: safeScores.communicationSkills, color: 'bg-sky-500' },
      { label: 'Answer Clarity', val: safeScores.answerClarity, color: 'bg-violet-500' },
      {
        label: 'Speaking Fluency Indicator (Approx.)',
        val: safeScores.fluencyIndicatorApproximate,
        color: 'bg-amber-500',
        note: report.fluencyIndicatorNote || '',
      },
    ];

    return (
      <div className="space-y-6">
        <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full bg-white/80 text-[#5E3AC4] border border-[#E2D6FF]">
              <Award className="w-3.5 h-3.5" /> Interview Performance Report
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#171936]">
              {session.course_title} — {String(session.interview_type || 'technical').replace('_', ' ').toUpperCase()}
            </h1>
            <p className="text-sm text-[#4A4969]">
              Difficulty: <strong className="capitalize">{String(session.difficulty || 'beginner').replace('_', '-')}</strong> • Status:{' '}
              <strong className="capitalize">{String(report.completionStatus || session.status || 'completed').replace('_', ' ')}</strong> • Duration:{' '}
              <strong>{formatDuration(session.elapsed_seconds || elapsedSeconds)}</strong>
              {xpEarned > 0 && <span className="ml-2 text-emerald-700 font-bold">• +{xpEarned} XP Earned!</span>}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-5 py-3 rounded-2xl bg-white border border-[#E2D6FF] text-center shadow-xs">
              <div className="text-3xl font-black text-[#6540D7]">{Math.round(report.overallScore ?? 0)}%</div>
              <div className="text-[11px] font-bold text-[#5B5E7B]">Overall Score</div>
            </div>
            <button
              onClick={goToSetup}
              className="bloom-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Retry Interview
            </button>
            <button
              onClick={goToHistory}
              className="px-4 py-2.5 rounded-full bg-white border border-[#DFD2FF] text-sm font-bold text-[#171936] hover:border-[#7555D9] inline-flex items-center gap-1.5"
            >
              <History className="w-4 h-4 text-[#6540D7]" /> View History
            </button>
          </div>
        </div>

        {/* Summary Strip & 6 Individual Performance Scores */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 bloom-card p-5 space-y-4">
            <h2 className="text-sm font-extrabold text-[#171936]">Response Breakdown</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF]">
                <div className="text-2xl font-black text-[#171936]">{safeCounts.attempted}</div>
                <div className="text-xs text-[#5B5E7B] font-semibold">Questions Attempted</div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="text-2xl font-black text-emerald-700">{safeCounts.correct}</div>
                <div className="text-xs text-emerald-700 font-semibold">Correct Answers</div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <div className="text-2xl font-black text-amber-700">{safeCounts.partial}</div>
                <div className="text-xs text-amber-700 font-semibold">Partially Correct</div>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                <div className="text-2xl font-black text-rose-700">{safeCounts.incorrect}</div>
                <div className="text-xs text-rose-700 font-semibold">Needs Work / Skipped</div>
              </div>
            </div>
            <p className="text-[11px] text-[#5B5E7B] bg-[#FAF8FF] p-3 rounded-xl border border-[#EDE6FF]">
              <Info className="w-3.5 h-3.5 inline mr-1 text-[#6540D7]" />
              {report.fluencyIndicatorNote || 'Approximate speaking indicator based on response cadence and completeness.'}
            </p>
          </div>

          <div className="lg:col-span-8 bloom-card p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-[#171936]">Detailed Skill Scores</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5">
              {scoreItems.map((item) => (
                <div key={item.label} title={item.note}>
                  <div className="flex items-center justify-between text-xs font-bold text-[#171936] mb-1">
                    <span>{item.label}</span>
                    <span className="text-[#6540D7]">{item.val}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#F1ECFF] overflow-hidden">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Strong / Weak Topics & Recommended CodeBloom Lessons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bloom-card p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Strong Topics &amp; Highlights
            </h2>
            <div className="flex flex-wrap gap-2">
              {safeStrongTopics.length > 0 ? (
                safeStrongTopics.map((t, i) => (
                  <span key={i} className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {t}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#5B5E7B]">Complete more technical questions to identify strong topics.</span>
              )}
            </div>
            <ul className="space-y-1.5 text-xs text-[#4A4969] list-disc pl-4">
              {safeCorrectHighlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>

          <div className="bloom-card p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-amber-700 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Weak Topics &amp; Areas to Improve
            </h2>
            <div className="flex flex-wrap gap-2">
              {safeWeakTopics.length > 0 ? (
                safeWeakTopics.map((t, i) => (
                  <span key={i} className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    {t}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#5B5E7B]">No major weak topics flagged in this attempt.</span>
              )}
            </div>
            <ul className="space-y-1.5 text-xs text-[#4A4969] list-disc pl-4">
              {safeAreasForImprovement.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
              {safePersonalizedSuggestions.map((s, i) => (
                <li key={`sug-${i}`} className="font-semibold text-[#171936]">{s}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recommended CodeBloom Lessons to Revise */}
        {safeRecommendedLessons.length > 0 && (
          <div className="bloom-card p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-[#171936] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#6540D7]" /> Recommended CodeBloom Lessons to Revise
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {safeRecommendedLessons.map((rec) => (
                <Link
                  key={rec.slug}
                  to={`/lessons/${rec.slug}`}
                  className="p-3.5 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] hover:border-[#7555D9] transition flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-extrabold text-[#171936]">{rec.title}</div>
                    <p className="text-[11px] text-[#5B5E7B] mt-1 line-clamp-2">{rec.reason}</p>
                  </div>
                  <span className="text-[11px] font-bold text-[#6540D7] inline-flex items-center gap-1">
                    Revise Lesson <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Question-by-Question Transcript Evaluation */}
        <div className="bloom-card p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-[#171936]">Question-by-Question Answer Review</h2>
          {safeQuestionReviews.length === 0 ? (
            <p className="text-xs text-[#5B5E7B]">No spoken or typed answers were recorded in this session.</p>
          ) : (
            <div className="space-y-4">
              {safeQuestionReviews.map((qr, idx) => (
                <div key={idx} className="rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EDE5FF] text-[#5E3AC4] capitalize">
                      Q{idx + 1} • {String(qr.roundName || 'technical').replace('_', ' ')}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize ${
                        qr.verdict === 'correct'
                          ? 'bg-emerald-100 text-emerald-700'
                          : qr.verdict === 'partial'
                          ? 'bg-amber-100 text-amber-800'
                          : qr.verdict === 'intro'
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {qr.verdict}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#171936]">{qr.question}</div>
                  <div className="p-3 rounded-xl bg-white border border-[#E9E2FF] text-xs text-[#2D2F52]">
                    <span className="font-bold text-[#5E3AC4]">Your Answer: </span>
                    {qr.studentAnswer}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
                      <div className="font-bold text-emerald-800 mb-0.5">What Was Correct</div>
                      <div className="text-emerald-900">{qr.whatWasCorrect}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70">
                      <div className="font-bold text-amber-800 mb-0.5">What Was Missing</div>
                      <div className="text-amber-900">{qr.whatWasMissing || 'Nothing major missed.'}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F4EEFF] border border-[#DFD2FF]">
                      <div className="font-bold text-[#5E3AC4] mb-0.5">Suggested Better Answer</div>
                      <div className="text-[#171936]">{qr.suggestedBetterAnswer || 'Keep concise and include concrete examples.'}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== SCREEN 2: LIVE VIDEO-CALL INTERVIEW ROOM ====================
  if (view === 'room' && session && config) {
    const roundTitle = ROUND_LABELS[session.current_round] || session.current_round;
    const isOvertime = remainingSeconds === 0;

    return (
      <div className="space-y-4">
        {/* Top Call Bar */}
        <div className="bloom-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDE5FF] text-[#5E3AC4] text-xs font-extrabold">
              <Video className="w-3.5 h-3.5" /> AI Live Interview
            </span>
            <span className="text-sm font-bold text-[#171936]">{session.course_title}</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#FAF8FF] border border-[#E2D6FF] text-[#4A4969] capitalize">
              {session.difficulty.replace('_', '-')} • {roundTitle}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`px-3 py-1 rounded-full text-xs font-mono font-bold inline-flex items-center gap-1.5 border ${
                isOvertime
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-[#FAF8FF] border-[#E2D6FF] text-[#171936]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-[#6540D7]" />
              <span>
                {formatDuration(elapsedSeconds)} / {session.duration_minutes}:00
              </span>
            </div>
            <button
              onClick={() => void handleCompleteInterview(true)}
              disabled={finishingInterview}
              className="px-4 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition disabled:opacity-60"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              <span>{finishingInterview ? 'Evaluating...' : 'End Interview'}</span>
            </button>
          </div>
        </div>

        {roomError && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex flex-wrap items-center justify-between gap-2">
            <span>{roomError}</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void handleCompleteInterview(true)}
                disabled={finishingInterview}
                className="px-3 py-1 rounded-full bg-rose-600 text-white hover:bg-rose-700 transition disabled:opacity-50"
              >
                {finishingInterview ? 'Retrying...' : 'Retry Evaluation'}
              </button>
              <button
                type="button"
                onClick={() => {
                  teardownRealtimeAudio();
                  stopCamera();
                  setView('setup');
                }}
                className="underline"
              >
                Exit to Setup
              </button>
              <button type="button" onClick={() => setRoomError('')} className="underline">
                Dismiss
              </button>
            </div>
          </div>
        )}

        {mediaError && (
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{mediaError}</span>
          </div>
        )}

        {/* Main Video Stage + Student Side Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Large Interviewer Video Stage */}
          <div className="lg:col-span-8 space-y-3">
            <InterviewAvatarStage
              sessionId={session.id}
              capabilities={config.capabilities.videoAvatar}
              roundLabel={roundTitle}
              currentCaption={currentCaption}
              studentCaption={studentCaption}
              showCaptions={showCaptions}
              isSpeaking={isSpeaking}
              isListening={studentVoiceActive}
              isProcessing={isProcessing}
              micActive={micStatus === 'active'}
              micLevel={micLevel}
              connectionStatus={wsStatus}
              getLipSyncMetrics={() =>
                audioEngineRef.current?.getLipSyncMetrics() || {
                  amplitude: 0,
                  jawOpen: 0,
                  lipWidth: 0,
                  speaking: false,
                }
              }
              speechTrigger={speechTrigger}
            />

            {/* Bottom Call Control Bar */}
            <div className="bloom-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleToggleMute()}
                  className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-2 transition ${
                    micStatus === 'active'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : micStatus === 'denied'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-[#F4EEFF] text-[#171936] hover:bg-[#EAE0FF]'
                  }`}
                >
                  {micStatus === 'active' ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  <span>
                    {micStatus === 'active'
                      ? 'Mic Live (Tap to Mute)'
                      : micStatus === 'muted'
                      ? 'Muted (Tap to Unmute)'
                      : 'Allow / Enable Mic'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => void toggleCamera()}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition ${
                    cameraOn
                      ? 'bg-[#171936] text-white border-[#171936]'
                      : 'bg-white border-[#DFD2FF] text-[#171936] hover:bg-[#FAF8FF]'
                  }`}
                >
                  {cameraOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
                  <span>{cameraOn ? 'Camera On' : 'Camera Off'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (wsRef.current?.readyState === WebSocket.OPEN) {
                      setIsProcessing(true);
                      wsRef.current.send(JSON.stringify({ type: 'repeat_last' }));
                    }
                  }}
                  disabled={wsStatus !== 'connected'}
                  className="px-3.5 py-2 rounded-full bg-white border border-[#DFD2FF] text-[#171936] text-xs font-bold hover:bg-[#FAF8FF] inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Repeat className="w-3.5 h-3.5 text-[#6540D7]" />
                  <span>Repeat Question</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCaptions((v) => !v)}
                  className={`px-3.5 py-2 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 ${
                    showCaptions
                      ? 'bg-[#EDE5FF] border-[#7555D9]/40 text-[#5E3AC4]'
                      : 'bg-white border-[#DFD2FF] text-[#5B5E7B]'
                  }`}
                >
                  <Captions className="w-3.5 h-3.5" />
                  <span>Captions {showCaptions ? 'On' : 'Off'}</span>
                </button>

                {(wsStatus === 'error' || wsStatus === 'closed') && audioEngineRef.current && (
                  <button
                    type="button"
                    onClick={() => connectLiveAudioSocket(session.id, audioEngineRef.current!)}
                    className="px-3.5 py-2 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reconnect Audio</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => void handleCompleteInterview(false)}
                disabled={finishingInterview}
                className="text-xs font-bold text-[#5E3AC4] hover:underline disabled:opacity-50"
              >
                {finishingInterview ? 'Generating Evaluation...' : 'Finish & View Evaluation →'}
              </button>
            </div>
          </div>

          {/* Right: Student Camera Preview + Live Voice Input Monitor + Live Call Log */}
          <div className="lg:col-span-4 space-y-3 flex flex-col">
            {/* Student Webcam Preview */}
            <div className="bloom-card overflow-hidden">
              <div className="px-3.5 py-2 border-b border-[#EFEAFF] flex items-center justify-between text-xs font-bold text-[#171936]">
                <span>You ({user?.full_name || user?.username})</span>
                <span className={`text-[10.5px] ${cameraOn ? 'text-emerald-600' : 'text-slate-400'}`}>
                  {cameraOn ? 'Camera Active' : 'Camera Off'}
                </span>
              </div>
              <div className="h-36 bg-[#171936] flex items-center justify-center relative">
                {cameraOn ? (
                  <video ref={studentVideoRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
                ) : (
                  <div className="text-center space-y-1.5">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8B65F8] to-[#6540D7] text-white font-black text-lg flex items-center justify-center mx-auto">
                      {(user?.full_name || user?.username || 'S').slice(0, 1).toUpperCase()}
                    </div>
                    <div className="text-[11px] text-[#C8CAE8]">Enable camera for full video simulation</div>
                  </div>
                )}
              </div>
            </div>

            {/* Live Microphone Input & Status Card */}
            <div className="bloom-card p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold text-[#171936] flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 text-[#6540D7]" />
                  <span>Continuous Audio Stream</span>
                </h3>
                <span
                  className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full ${
                    micStatus === 'active'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : micStatus === 'muted'
                      ? 'bg-slate-100 text-slate-600'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  {micStatus === 'active'
                    ? studentVoiceActive
                      ? 'Listening to you...'
                      : 'Microphone active'
                    : micStatus === 'muted'
                    ? 'Muted'
                    : 'Permission required'}
                </span>
              </div>

              {/* Real Live Microphone Level Meter */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10.5px] text-[#5B5E7B]">
                  <span className="truncate max-w-[180px]">{micDeviceLabel || 'Browser Audio Input'}</span>
                  <span className="font-mono">{micLevel}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#F1ECFF] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-75 ${
                      micLevel > 12 ? 'bg-emerald-500' : 'bg-[#8B65F8]/50'
                    }`}
                    style={{ width: `${micLevel}%` }}
                  />
                </div>
              </div>

              <p className="text-[11px] text-[#5B5E7B] leading-snug">
                Your voice streams continuously to Alex via Gemini 3.8 Live. Speak naturally — no need to click the mic between answers.
              </p>

              {/* Quiet Text Fallback if microphone hardware is absent or student prefers typing code */}
              <div className="pt-2 border-t border-[#EFEAFF] flex items-center gap-2">
                <input
                  type="text"
                  value={fallbackText}
                  onChange={(e) => setFallbackText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendTextFallback();
                  }}
                  placeholder="Optional: type fallback note or code answer..."
                  className="flex-1 rounded-xl border border-[#E2D6FF] bg-[#FAF8FF] px-3 py-1.5 text-xs text-[#171936] focus:outline-none focus:ring-2 focus:ring-[#7555D9]/30"
                />
                <button
                  type="button"
                  onClick={handleSendTextFallback}
                  disabled={!fallbackText.trim() || submittingAnswer || wsStatus !== 'connected'}
                  aria-label="Send fallback text"
                  className="p-2 rounded-xl bloom-btn-primary disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Compact Turn Transcript Log */}
            <div className="bloom-card p-3.5 max-h-44 overflow-y-auto space-y-2 flex-1">
              <div className="text-[11px] font-extrabold text-[#5B5E7B] uppercase tracking-wide">
                Live Spoken Conversation ({turns.length} turns)
              </div>
              {turns.length === 0 ? (
                <p className="text-[11px] text-[#5B5E7B]">
                  {wsStatus === 'connected' ? 'Alex is greeting you now...' : 'Connecting live audio channel...'}
                </p>
              ) : (
                turns.map((t) => (
                  <div key={t.id} className="text-xs leading-snug">
                    <span className={`font-bold ${t.speaker === 'interviewer' ? 'text-[#5E3AC4]' : 'text-emerald-700'}`}>
                      {t.speaker === 'interviewer' ? 'Alex: ' : 'You: '}
                    </span>
                    <span className="text-[#171936]">{t.content}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== SCREEN 1: AI LIVE INTERVIEW DASHBOARD (SETUP) ====================
  const aiReady = config?.capabilities.aiBrain.configured ?? false;
  const avatarReady = config?.capabilities.videoAvatar.configured ?? false;

  return (
    <div className="space-y-6">
      {/* Intro Hero Banner matching CodeBloom's existing visual style */}
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-sm p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 border border-[#DFD2FF] text-[#5E3AC4] text-xs font-extrabold">
            <Video className="w-3.5 h-3.5" />
            <span>AI Live Interview Studio</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#171936]">Prepare for Your Real Interviews</h1>
          <p className="text-sm text-[#4A4969] leading-relaxed">
            Practise real-world technical and HR interviews with your AI interviewer. Build confidence, improve communication and get ready for your next opportunity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              void loadHistory();
              setView('history');
            }}
            className="px-4 py-2.5 rounded-full bg-white border border-[#DFD2FF] text-xs sm:text-sm font-bold text-[#171936] hover:border-[#7555D9] inline-flex items-center gap-2 shadow-xs"
          >
            <History className="w-4 h-4 text-[#6540D7]" />
            <span>Interview History ({history?.sessions.length ?? 0})</span>
          </button>
        </div>
      </div>

      {/* Honest Provider Capabilities & Setup Strip */}
      <div className="bloom-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                aiReady
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}
            >
              {aiReady ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
              <span>
                Real-Time Voice:{' '}
                {config?.capabilities.realtimeAudio?.configured
                  ? `Active (${config.capabilities.realtimeAudio.model} PCM Audio)`
                  : aiReady
                  ? `Active (${config?.capabilities.aiBrain.provider?.toUpperCase()})`
                  : 'Not Configured'}
              </span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                avatarReady
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>
                Video Avatar:{' '}
                {avatarReady
                  ? config?.capabilities.videoAvatar.providerLabel
                  : 'Audio-Driven Corporate Canvas Presenter (External WebRTC Key Optional)'}
              </span>
            </span>
          </div>

          {!avatarReady && (
            <button
              type="button"
              onClick={() => setShowAvatarSetup((v) => !v)}
              className="text-xs font-bold text-[#5E3AC4] hover:underline inline-flex items-center gap-1"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>{showAvatarSetup ? 'Hide WebRTC Video Setup Guide' : 'Configure Live Human Video Avatar'}</span>
            </button>
          )}
        </div>

        {showAvatarSetup && !avatarReady && (
          <div className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#E2D6FF] text-xs text-[#2D2F52] space-y-2">
            <div className="font-extrabold text-[#171936]">
              External Streaming Video Avatar Setup (HeyGen / D-ID WebRTC Integration Ready)
            </div>
            <p>
              Real-time photorealistic human video with server-synthesized lip-sync uses{' '}
              <strong>HeyGen Streaming Avatar</strong> or <strong>D-ID Talks Streams</strong> over WebRTC. The
              integration endpoints and WebRTC player are wired and ready; configure one provider in your{' '}
              <code>server .env</code>:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              {(config?.capabilities.videoAvatar.setupInstructions || []).map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
            <p className="text-[#5B5E7B]">
              Until those external credentials are added, CodeBloom runs in <strong>Interactive Studio Presenter Mode</strong>{' '}
              with real Gemini conversation, Web Speech synthesis &amp; recognition, animated studio lip-sync, and optional student webcam preview.
            </p>
          </div>
        )}
      </div>

      {setupError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
          {setupError}
        </div>
      )}

      {loadingConfig ? (
        <div className="bloom-card p-10 text-center text-sm text-[#5B5E7B]">Loading curriculum &amp; interview options...</div>
      ) : (
        <>
          {/* B. 4 Interview Option Cards */}
          <section className="space-y-3">
            <h2 className="text-base font-extrabold text-[#171936]">1. Choose Interview Format</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {INTERVIEW_TYPES.map((t) => {
                const active = interviewType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setInterviewType(t.id)}
                    className={`bloom-card p-5 text-left transition flex flex-col justify-between gap-3 ${
                      active ? 'ring-2 ring-[#6540D7] border-[#7555D9] bg-[#FBF9FF]' : 'hover:border-[#CFC0FF]'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.accent}`}>{t.icon}</div>
                        {active && (
                          <span className="text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#6540D7] text-white">
                            Selected
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-extrabold text-[#171936]">{t.title}</h3>
                      <p className="text-xs text-[#5B5E7B] leading-relaxed">{t.description}</p>
                    </div>
                    <div className="text-[11px] font-bold text-[#5E3AC4] pt-2 border-t border-[#F0EAFF]">{t.rounds}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* C, D, E, F: Course, Difficulty, Topics & Configuration */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Course, Difficulty & Topic Selection */}
            <div className="lg:col-span-8 bloom-card p-6 space-y-6">
              {/* C. Actual CodeBloom Courses Only */}
              <div className="space-y-2.5">
                <h2 className="text-sm font-extrabold text-[#171936] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#6540D7]" />
                  <span>2. Select Available CodeBloom Course</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {(config?.courses || []).map((c) => {
                    const active = courseSlug === c.slug;
                    const doneCount = c.topics.filter((t) => t.completed).length;
                    return (
                      <button
                        key={c.slug}
                        type="button"
                        onClick={() => setCourseSlug(c.slug)}
                        className={`p-3.5 rounded-2xl border text-left transition ${
                          active
                            ? 'border-[#6540D7] bg-[#F5F0FF] ring-1 ring-[#6540D7]'
                            : 'border-[#EDE6FF] bg-[#FAF8FF] hover:border-[#CFC0FF]'
                        }`}
                      >
                        <div className="text-xs font-extrabold text-[#171936]">{c.title}</div>
                        <div className="text-[11px] text-[#5B5E7B] mt-1">
                          {doneCount}/{c.topics.length} topics completed
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* D. Difficulty Selection */}
              <div className="space-y-2.5">
                <h2 className="text-sm font-extrabold text-[#171936] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#6540D7]" />
                  <span>3. Select Practice Difficulty</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                  {DIFFICULTIES.map((d) => {
                    const active = difficulty === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDifficulty(d.id)}
                        className={`p-3 rounded-2xl border text-left transition ${
                          active
                            ? 'border-[#6540D7] bg-[#F5F0FF] ring-1 ring-[#6540D7]'
                            : 'border-[#EDE6FF] bg-[#FAF8FF] hover:border-[#CFC0FF]'
                        }`}
                      >
                        <div className="text-xs font-extrabold text-[#171936]">{d.label}</div>
                        <div className="text-[10.5px] text-[#5B5E7B] mt-0.5 leading-snug">{d.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* E. Topic Selection (Distinguishing Completed vs Uncompleted Curriculum Topics) */}
              {interviewType !== 'hr' && selectedCourse && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-[#171936] flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#6540D7]" />
                      <span>4. Curriculum Topics ({completedTopics.length} Completed / {uncompletedTopics.length} Remaining)</span>
                    </h2>

                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'all_completed', label: 'All Completed Topics' },
                          { id: 'single', label: 'Specific Topic' },
                          { id: 'multiple', label: 'Multiple Topics' },
                        ] as const
                      ).map((modeBtn) => (
                        <button
                          key={modeBtn.id}
                          type="button"
                          onClick={() => {
                            setTopicMode(modeBtn.id);
                            if (modeBtn.id === 'single' && selectedTopicSlugs.length > 1) {
                              setSelectedTopicSlugs(selectedTopicSlugs.slice(0, 1));
                            }
                          }}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                            topicMode === modeBtn.id
                              ? 'bg-[#6540D7] text-white'
                              : 'bg-[#F4EEFF] text-[#5E3AC4] hover:bg-[#EAE0FF]'
                          }`}
                        >
                          {modeBtn.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {completedTopics.length === 0 && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                      You haven&apos;t marked any lessons completed in <strong>{selectedCourse.title}</strong> yet.{' '}
                      Using <strong>All Completed Topics</strong> will safely begin from your course&apos;s starter topics, or complete lessons in{' '}
                      <Link to="/courses" className="underline font-bold">Learn Python</Link> to unlock targeted drills.
                    </div>
                  )}

                  {topicMode !== 'all_completed' && (
                    <div className="max-h-52 overflow-y-auto pr-1 space-y-3">
                      {completedTopics.length > 0 && (
                        <div>
                          <div className="text-[11px] font-bold text-emerald-700 mb-1.5">
                            Completed Topics (Selectable)
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {completedTopics.map((topic) => {
                              const picked = selectedTopicSlugs.includes(topic.slug);
                              return (
                                <button
                                  key={topic.slug}
                                  type="button"
                                  onClick={() => {
                                    if (topicMode === 'single') {
                                      setSelectedTopicSlugs([topic.slug]);
                                    } else {
                                      setSelectedTopicSlugs((prev) =>
                                        prev.includes(topic.slug)
                                          ? prev.filter((s) => s !== topic.slug)
                                          : [...prev, topic.slug]
                                      );
                                    }
                                  }}
                                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1 ${
                                    picked
                                      ? 'bg-[#6540D7] text-white border-[#6540D7]'
                                      : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:border-[#6540D7]'
                                  }`}
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>{topic.title}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {uncompletedTopics.length > 0 && (
                        <div>
                          <div className="text-[11px] font-bold text-[#5B5E7B] mb-1.5">
                            Uncompleted Topics (Complete in Learn Python first)
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {uncompletedTopics.slice(0, 18).map((topic) => (
                              <span
                                key={topic.slug}
                                className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500 border border-slate-200"
                              >
                                {topic.title}
                              </span>
                            ))}
                            {uncompletedTopics.length > 18 && (
                              <span className="px-2.5 py-1 text-[11px] text-slate-500">
                                +{uncompletedTopics.length - 18} more uncompleted
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* F. Duration, Briefing & Start Interview */}
            <div className="lg:col-span-4 bloom-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <h2 className="text-sm font-extrabold text-[#171936] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#6540D7]" />
                  <span>5. Duration &amp; Briefing</span>
                </h2>

                <div>
                  <div className="text-xs font-semibold text-[#5B5E7B] mb-2">Interview Duration</div>
                  <div className="grid grid-cols-4 gap-2">
                    {[10, 15, 20, 30].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDurationMinutes(mins)}
                        className={`py-2 rounded-xl text-xs font-extrabold border transition ${
                          durationMinutes === mins
                            ? 'bg-[#6540D7] text-white border-[#6540D7]'
                            : 'bg-[#FAF8FF] text-[#171936] border-[#EDE6FF] hover:border-[#7555D9]'
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pre-Interview Briefing */}
                <div className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#E5DCFF] space-y-2 text-xs text-[#2D2F52]">
                  <div className="font-extrabold text-[#171936]">Interview Briefing</div>
                  <div className="flex justify-between">
                    <span className="text-[#5B5E7B]">Format:</span>
                    <span className="font-bold capitalize">{interviewType.replace('_', ' ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5B5E7B]">Course:</span>
                    <span className="font-bold text-right">{selectedCourse?.title || 'Python'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5B5E7B]">Difficulty:</span>
                    <span className="font-bold capitalize">{difficulty.replace('_', '-')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5B5E7B]">Interviewer:</span>
                    <span className="font-bold">Alex Rivera</span>
                  </div>
                  <p className="text-[11px] text-[#5B5E7B] pt-1 border-t border-[#E9E2FF]">
                    Speak naturally via your microphone (or type). Alex listens carefully, reacts, asks follow-ups, and generates a full score report at the end.
                  </p>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#4A4969] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 rounded border-[#CFC0FF] text-[#6540D7]"
                  />
                  <span>
                    <ShieldCheck className="w-3.5 h-3.5 inline text-[#6540D7] mr-1" />
                    I consent to voice transcription and storing my interview feedback privately in my CodeBloom account.
                  </span>
                </label>
              </div>

              <button
                type="button"
                onClick={() => void handleStartInterview()}
                disabled={starting || !aiReady}
                className="w-full bloom-btn-primary py-3 px-5 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>{starting ? 'Preparing Interview Room...' : 'Start Interview'}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
