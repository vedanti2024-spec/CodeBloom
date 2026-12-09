import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Bug,
  Check,
  Code2,
  Compass,
  Copy,
  HelpCircle,
  MessageSquarePlus,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { CodeBloomMascot } from '@/components/Mascot';

type TutorMode = 'learn' | 'explain' | 'debug' | 'practice' | 'project';

const AI_MODES: Array<{ id: TutorMode; label: string; icon: React.ReactNode; promptPrefix: string }> = [
  { id: 'learn', label: 'Learn a Concept', icon: <BookOpen className="w-3.5 h-3.5" />, promptPrefix: 'Explain this Python concept clearly: ' },
  { id: 'explain', label: 'Explain My Code', icon: <Code2 className="w-3.5 h-3.5" />, promptPrefix: 'Explain my attached Python code line-by-line.' },
  { id: 'debug', label: 'Debug My Code', icon: <Bug className="w-3.5 h-3.5" />, promptPrefix: 'Help me debug my attached code with hints first.' },
  { id: 'practice', label: 'Practice Python', icon: <Sparkles className="w-3.5 h-3.5" />, promptPrefix: 'Give me a beginner-friendly Python practice question.' },
  { id: 'project', label: 'Project Guidance', icon: <Compass className="w-3.5 h-3.5" />, promptPrefix: 'Guide me step by step on structuring this Python project.' },
];

interface ConversationSummary {
  conversation_id: string;
  title: string;
  last_message_at: string;
  message_count: number;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at?: string;
}

const SUGGESTED_QUESTIONS = [
  'Explain Python list vs tuple with a real-life example',
  'Why does my for loop skip the last number in range(1, 5)?',
  'Explain Python decorators step-by-step for beginners',
  'Generate 3 beginner Python practice questions on dictionaries',
];

const MessageContent: React.FC<{ content: string }> = ({ content }) => {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {parts.map((part, idx) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const lines = part.slice(3, -3).split('\n');
          const firstLine = lines[0]?.trim();
          const code = firstLine === 'python' || firstLine === 'py' ? lines.slice(1).join('\n') : lines.join('\n');
          return (
            <div key={idx} className="relative rounded-xl bg-[#19163B] text-white p-3.5 font-mono text-xs overflow-x-auto">
              <button
                onClick={() => {
                  void navigator.clipboard.writeText(code);
                  setCopiedIdx(idx);
                  setTimeout(() => setCopiedIdx(null), 1500);
                }}
                className="absolute top-2 right-2 px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[10.5px] inline-flex items-center gap-1 text-violet-200"
              >
                {copiedIdx === idx ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
              </button>
              <pre className="pr-14 whitespace-pre-wrap">{code.trim()}</pre>
            </div>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-wrap">
            {part}
          </p>
        );
      })}
    </div>
  );
};

export const AITutorPage: React.FC = () => {
  const { user } = useAuth();
  const [mode, setMode] = useState<TutorMode>('learn');
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [contextCode, setContextCode] = useState('');
  const [showCodeBox, setShowCodeBox] = useState(false);
  const [language, setLanguage] = useState<'en' | 'hi'>(user?.preferred_language || 'en');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [failedPrompt, setFailedPrompt] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<{ configured: boolean; provider: string | null; message: string } | null>(null);
  const [listening, setListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [voiceNote, setVoiceNote] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<{ stop: () => void; abort: () => void } | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
  };

  const speakMessage = (msgId: string, rawText: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setVoiceNote('Text-to-Speech is not supported in this browser.');
      return;
    }
    if (speakingMsgId === msgId) {
      stopSpeaking();
      return;
    }
    setVoiceNote('');
    window.speechSynthesis.cancel();
    const cleanText = rawText.replace(/```[\s\S]*?```/g, ' Code block provided in chat. ').replace(/[`*_#]/g, ' ');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    utterance.rate = 0.98;
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const toggleVoiceInput = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNote('Voice microphone input is not supported in this browser. Please type your question or use Chrome/Edge.');
      return;
    }

    setVoiceNote('');
    try {
      const rec = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
        onerror: ((ev: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
        abort: () => void;
      };
      rec.lang = language === 'hi' ? 'hi-IN' : 'en-US';
      rec.interimResults = true;
      rec.continuous = false;
      const baseText = input.trim();
      rec.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript;
        }
        setInput(baseText ? `${baseText} ${transcript}`.trim() : transcript.trim());
      };
      rec.onerror = (ev) => {
        setListening(false);
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setVoiceNote('Microphone permission denied. Enable microphone access in your browser to use Voice Tutor.');
        } else if (ev.error && ev.error !== 'aborted') {
          setVoiceNote(`Voice recognition stopped (${ev.error}).`);
        }
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      setVoiceNote('Unable to start microphone input in this environment.');
    }
  };

  const loadConversations = async () => {
    const res = await apiRequest<{ conversations: ConversationSummary[] }>('/ai/conversations');
    setConversations(res.conversations);
  };

  useEffect(() => {
    void loadConversations();
    apiRequest<{ configured: boolean; provider: string | null; message: string }>('/ai/status')
      .then(setAiStatus)
      .catch(() => {});
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const openConversation = async (convId: string) => {
    setActiveConvId(convId);
    setError('');
    setFailedPrompt(null);
    const res = await apiRequest<{ messages: ChatMessage[] }>(`/ai/conversations/${convId}`);
    setMessages(res.messages);
  };

  const handleNewChat = () => {
    setActiveConvId(undefined);
    setMessages([]);
    setError('');
    setFailedPrompt(null);
  };

  const handleClearConversation = async () => {
    if (!activeConvId) {
      setMessages([]);
      return;
    }
    await apiRequest(`/ai/conversations/${activeConvId}`, { method: 'DELETE' });
    setActiveConvId(undefined);
    setMessages([]);
    setFailedPrompt(null);
    void loadConversations();
  };

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || sending) return;
    setError('');
    setFailedPrompt(null);
    setSending(true);
    if (!promptText) setInput('');

    const optimisticId = `tmp-${Date.now()}`;
    setMessages((prev) => [...prev, { id: optimisticId, role: 'user', content: text }]);

    try {
      const res = await apiRequest<{ conversationId: string; reply: string }>('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          conversationId: activeConvId,
          message: text,
          language,
          mode,
          contextCode: contextCode.trim() || undefined,
        }),
      });
      setActiveConvId(res.conversationId);
      setMessages((prev) => [...prev, { id: `ai-${Date.now()}`, role: 'assistant', content: res.reply }]);
      void loadConversations();
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      setFailedPrompt(text);
      setError(err instanceof ApiError ? err.message : 'Unable to reach AI Coding Tutor.');
    } finally {
      setSending(false);
    }
  };

  const mascotExpr = sending ? 'thinking' : mode === 'debug' ? 'hint' : 'explaining';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[75vh]">
      <div className="lg:col-span-3 bloom-card p-4 flex flex-col max-h-[80vh]">
        <button
          onClick={handleNewChat}
          className="bloom-btn-primary w-full py-2.5 px-4 text-xs inline-flex items-center justify-center gap-2"
        >
          <MessageSquarePlus className="w-4 h-4" /> New Conversation
        </button>

        <div className="mt-4 text-[11px] font-bold uppercase text-[#6E6B8F] px-1">Chat History</div>
        <div className="mt-2 flex-1 overflow-y-auto space-y-1.5">
          {conversations.length === 0 ? (
            <div className="text-xs text-[#5B5E7B] p-3 text-center">No saved chats yet.</div>
          ) : (
            conversations.map((c) => (
              <button
                key={c.conversation_id}
                onClick={() => openConversation(c.conversation_id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition border ${
                  activeConvId === c.conversation_id
                    ? 'bg-[#EDE5FF] border-[#7555D9] text-[#171936] font-bold shadow-sm'
                    : 'border-transparent hover:bg-[#FAF8FF] text-[#5B5E7B] hover:text-[#171936]'
                }`}
              >
                <div className="truncate">{c.title}</div>
                <div className="text-[10px] text-[#8D89A9] mt-0.5">{c.message_count} messages</div>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="lg:col-span-9 bloom-card flex flex-col max-h-[80vh] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#F0EAFF] bloom-hero-gradient space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CodeBloomMascot expression={mascotExpr} size="xs" animate={false} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-black text-[#171936] text-base flex items-center gap-1.5">
                    <Bot className="w-4 h-4 text-[#6540D7]" /> AI Coding Tutor
                  </h1>
                  {aiStatus && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                        aiStatus.configured
                          ? 'bg-[#E2F6EA] text-emerald-700'
                          : 'bg-[#FFF3DC] text-amber-800'
                      }`}
                    >
                      {aiStatus.configured ? `${aiStatus.provider?.toUpperCase()} Live` : 'API Key Required'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#524E78]">
                  Python-only personal companion: learn concepts, debug with hints, or get project guidance
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {speakingMsgId && (
                <button
                  onClick={stopSpeaking}
                  className="px-3 py-1.5 rounded-full bg-rose-100 text-rose-700 hover:bg-rose-200 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Square className="w-3 h-3 fill-current" /> Stop Speaking
                </button>
              )}
              <button
                onClick={() => setShowCodeBox((v) => !v)}
                className={`px-3 py-1.5 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  showCodeBox
                    ? 'bg-[#EDE5FF] border-[#7555D9] text-[#5B3CC4]'
                    : 'bg-white border-[#DFD2FF] text-[#5B5E7B] hover:border-[#8B65F8] hover:text-[#171936]'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" /> Attach Python Code
              </button>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'hi')}
                className="px-3 py-1.5 rounded-full bg-white border border-[#DFD2FF] text-xs font-bold text-[#171936]"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
              {messages.length > 0 && (
                <button
                  onClick={handleClearConversation}
                  className="px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold inline-flex items-center gap-1 transition"
                  title="Clear conversation"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {AI_MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setMode(m.id);
                  if (m.id === 'explain' || m.id === 'debug') setShowCodeBox(true);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  mode === m.id
                    ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                    : 'bg-white border border-[#DFD2FF] text-[#5B5E7B] hover:border-[#8B65F8] hover:text-[#171936]'
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {showCodeBox && (
          <div className="px-5 py-3 bg-[#FAF8FF] border-b border-[#EDE6FF]">
            <textarea
              rows={3}
              value={contextCode}
              onChange={(e) => setContextCode(e.target.value)}
              placeholder="Paste Python code here so the AI Tutor can explain or debug it line by line..."
              className="w-full p-2.5 rounded-xl font-mono text-xs"
            />
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FFFDFB]">
          {messages.length === 0 ? (
            <div className="py-6 max-w-xl mx-auto text-center space-y-4">
              <div className="flex justify-center">
                <CodeBloomMascot
                  expression="explaining"
                  size="md"
                  message="Pick a mode above and ask any Python question!"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => handleSend(q)}
                    className="p-3 rounded-2xl bg-[#FAF8FF] border border-[#E5DBFF] hover:border-[#8B65F8] hover:bg-[#F5F0FF] text-xs font-semibold text-[#171936] transition flex items-start gap-2"
                  >
                    <HelpCircle className="w-4 h-4 text-[#6540D7] shrink-0 mt-0.5" />
                    <span>{q}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                      : 'bg-[#FAF8FF] text-[#171936] border border-[#EDE6FF]'
                  }`}
                >
                  <MessageContent content={m.content} />
                  {m.role === 'assistant' && (
                    <div className="mt-2 pt-2 border-t border-[#EDE6FF] flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => speakMessage(m.id, m.content)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition ${
                          speakingMsgId === m.id
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-white border border-[#E5DBFF] text-[#6540D7] hover:bg-[#F5F0FF]'
                        }`}
                      >
                        {speakingMsgId === m.id ? (
                          <>
                            <Square className="w-3 h-3 fill-current" /> Stop
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" /> Listen
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex justify-start items-center gap-2">
              <CodeBloomMascot expression="thinking" size="xs" animate={false} />
              <div className="px-4 py-2.5 rounded-2xl bg-[#F5F0FF] border border-[#E2D6FF] text-xs text-[#6540D7] font-semibold animate-pulse">
                CodeBloom AI Tutor is thinking...
              </div>
            </div>
          )}

          {voiceNote && (
            <div className="p-3 rounded-xl bg-[#F5F0FF] border border-[#E2D6FF] text-[#5B3CC4] text-xs flex items-center justify-between gap-2">
              <span>{voiceNote}</span>
              <button type="button" onClick={() => setVoiceNote('')} className="text-[11px] font-bold text-[#6540D7] underline">
                Dismiss
              </button>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-[#FFF8EC] border border-[#F6DFB8] text-amber-800 text-xs flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start gap-2 flex-1 min-w-[200px]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                <span>{error}</span>
              </div>
              {failedPrompt && (
                <button
                  type="button"
                  onClick={() => void handleSend(failedPrompt)}
                  className="bloom-btn-primary px-3 py-1 text-xs shrink-0"
                >
                  Retry
                </button>
              )}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
          className="p-4 border-t border-[#F0EAFF] flex items-center gap-2.5 bg-white"
        >
          <button
            type="button"
            onClick={toggleVoiceInput}
            title={listening ? 'Stop Voice Input' : 'Speak Python Question'}
            className={`p-2.5 rounded-full border transition shrink-0 ${
              listening
                ? 'bg-rose-500 border-rose-500 text-white animate-pulse'
                : 'bg-[#FAF8FF] border-[#E5DBFF] text-[#6540D7] hover:bg-[#F5F0FF]'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              listening
                ? 'Listening... speak your Python question'
                : language === 'hi'
                ? 'अपना पायथन प्रश्न पूछें...'
                : `Ask in ${AI_MODES.find((x) => x.id === mode)?.label} mode...`
            }
            className="flex-1 px-4 py-2.5 rounded-full text-sm"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="bloom-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Send className="w-4 h-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
};
