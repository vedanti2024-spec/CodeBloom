import type { Server as HttpServer, IncomingMessage } from 'node:http';
import type { Duplex } from 'node:stream';
import { WebSocketServer, WebSocket, type RawData } from 'ws';
import { db, uuid } from '../db.ts';
import { verifyToken } from './auth.ts';

interface LiveSessionRow {
  id: string;
  user_id: string;
  interview_type: string;
  course_slug: string;
  course_title: string;
  difficulty: string;
  selected_topics: string;
  duration_minutes: number;
  current_round: string;
  status: string;
}

function buildLiveInterviewerSystemInstruction(params: {
  studentName: string;
  session: LiveSessionRow;
  selectedTopics: string[];
}): string {
  const firstName = (params.studentName || 'there').split(' ')[0];
  const { session, selectedTopics } = params;

  const roundMap: Record<string, string> = {
    technical: 'Introduction (brief greeting) -> Technical Questions -> Practical Debugging & Scenarios -> Follow-up cross-questions -> Professional closing',
    hr: 'Warm Greeting -> HR Behavioral Questions (strengths, weaknesses, teamwork, conflict, goals) -> Follow-up probing -> Closing',
    complete: 'Round 1 Introduction -> Round 2 Core Technical -> Round 3 Practical Problem Solving -> Round 4 HR Behavioral -> Professional closing',
    topic_practice: 'Brief greeting -> Deep targeted technical, output-prediction, debugging, and scenario questions across the selected topics with follow-ups',
  };

  const diffMap: Record<string, string> = {
    beginner: 'Keep questions foundational and clear, ask one focused question at a time, give encouraging reactions, and if the student does not know say warmly: "That is alright, let us move to the next question."',
    intermediate: 'Ask conceptual comparisons, code behavior, and real-world usage questions with natural follow-up probing ("Can you give an example?", "Why choose X over Y?").',
    advanced: 'Probe deep Python internals, memory/mutability, decorators, async/concurrency, edge cases, and debugging trade-offs.',
    job_ready: 'Conduct a realistic company technical interview bar: crisp cross-questioning, real-world debugging & architecture scenarios, and HR readiness.',
  };

  return [
    `You are Alex Rivera, a calm, professional Senior Technical Interviewer conducting a real-time spoken voice/video interview with ${firstName} at CodeBloom.`,
    `Course: ${session.course_title} | Format: ${session.interview_type} | Difficulty: ${session.difficulty} | Target Duration: ${session.duration_minutes} minutes.`,
    selectedTopics.length > 0
      ? `Curriculum Topics to assess strictly: ${selectedTopics.slice(0, 14).join(', ')}. Do NOT invent questions outside Python or unrelated to this course.`
      : 'Focus strictly on Python curriculum fundamentals.',
    `Interview Progression: ${roundMap[session.interview_type] || roundMap.complete}`,
    `Difficulty Guidance: ${diffMap[session.difficulty] || diffMap.beginner}`,
    'CONVERSATION RULES FOR LIVE VOICE:',
    '- Speak naturally like a real corporate interviewer on a video call: keep responses concise (1-3 natural spoken sentences), clear, and easy to follow without markdown bullets or reading punctuation marks aloud.',
    '- Ask ONLY ONE question per turn, then listen patiently until the student finishes speaking.',
    '- Wait until the student finishes their thought before replying; acknowledge what they got right or partially right, and ask relevant follow-up or cross-questions based on their actual spoken words.',
    '- Do NOT reveal full answers during realistic assessment unless the student is completely stuck.',
    '- Never repeat a question you have already asked in this session.',
  ].join('\n');
}

function sendJson(ws: WebSocket, payload: Record<string, unknown>): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

export function attachLiveInterviewWs(httpServer: HttpServer): void {
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request: IncomingMessage, socket: Duplex, head: Buffer) => {
    const rawUrl = request.url || '';
    if (!rawUrl.startsWith('/api/interviews/live-ws')) {
      return;
    }

    const host = request.headers.host || 'localhost:3001';
    let parsed: URL;
    try {
      parsed = new URL(rawUrl, `http://${host}`);
    } catch {
      socket.destroy();
      return;
    }

    const token = parsed.searchParams.get('token') || '';
    const sessionId = parsed.searchParams.get('sessionId') || '';

    const payload = verifyToken(token);
    if (!payload || !sessionId) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }

    const session = db
      .prepare('SELECT * FROM interview_sessions WHERE id = ? AND user_id = ?')
      .get(sessionId, payload.sub) as LiveSessionRow | undefined;

    if (!session || session.status !== 'in_progress') {
      socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
      socket.destroy();
      return;
    }

    wss.handleUpgrade(request, socket, head, (clientWs) => {
      wss.emit('connection', clientWs, request, session, payload.sub);
    });
  });

  wss.on('connection', (clientWs: WebSocket, _req: IncomingMessage, session: LiveSessionRow, userId: string) => {
    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!geminiKey) {
      sendJson(clientWs, {
        type: 'error',
        code: 'AI_UNCONFIGURED',
        message: 'GEMINI_API_KEY is not configured on the backend server.',
      });
      clientWs.close(1011, 'GEMINI_API_KEY missing');
      return;
    }

    let selectedTopics: string[] = [];
    try {
      selectedTopics = JSON.parse(session.selected_topics || '[]');
    } catch {
      selectedTopics = [];
    }

    const profile = db.prepare('SELECT full_name, username FROM profiles WHERE id = ?').get(userId) as
      | { full_name?: string; username?: string }
      | undefined;
    const studentName = profile?.full_name || profile?.username || 'Student';

    const existingTurns = db
      .prepare('SELECT * FROM interview_turns WHERE session_id = ? ORDER BY turn_index ASC')
      .all(session.id) as Array<{ turn_index: number; speaker: string; content: string; round_name: string }>;

    let nextTurnIndex = existingTurns.length > 0 ? existingTurns[existingTurns.length - 1].turn_index + 1 : 1;
    let studentTranscriptBuf = '';
    let aiTranscriptBuf = '';
    let upstreamReady = false;
    let clientClosed = false;

    const candidateLiveModels = Array.from(
      new Set([
        (process.env.GEMINI_LIVE_MODEL || 'models/gemini-3.8-live').trim(),
        'models/gemini-3.8-live',
        'models/gemini-3.8-live-extended-thinking',
      ])
    );

    let modelAttemptIdx = 0;
    let geminiWs: WebSocket | null = null;
    const pendingAudioQueue: string[] = [];

    const flushTurnsToDb = () => {
      const cleanStudent = studentTranscriptBuf.replace(/\s+/g, ' ').trim();
      const cleanAi = aiTranscriptBuf.replace(/\s+/g, ' ').trim();
      studentTranscriptBuf = '';
      aiTranscriptBuf = '';

      if (cleanStudent) {
        const wordCount = cleanStudent.split(/\s+/).filter(Boolean).length;
        db.prepare(
          `INSERT INTO interview_turns (
            id, session_id, turn_index, round_name, question_category, speaker, content, input_mode, word_count
          ) VALUES (?, ?, ?, ?, 'live_voice', 'student', ?, 'voice', ?)`
        ).run(uuid(), session.id, nextTurnIndex++, session.current_round || 'technical', cleanStudent, wordCount);
      }

      if (cleanAi) {
        db.prepare(
          `INSERT INTO interview_turns (
            id, session_id, turn_index, round_name, question_category, speaker, content, input_mode
          ) VALUES (?, ?, ?, ?, 'live_voice', 'interviewer', ?, 'voice')`
        ).run(uuid(), session.id, nextTurnIndex++, session.current_round || 'technical', cleanAi);

        db.prepare('UPDATE interview_sessions SET question_count = question_count + 1 WHERE id = ?').run(session.id);
      }

      if (cleanStudent || cleanAi) {
        const allTurns = db
          .prepare('SELECT * FROM interview_turns WHERE session_id = ? ORDER BY turn_index ASC')
          .all(session.id);
        sendJson(clientWs, { type: 'turn_complete', turns: allTurns });
      } else {
        sendJson(clientWs, { type: 'turn_complete' });
      }
    };

    const connectUpstream = () => {
      if (clientClosed) return;
      const liveModel = candidateLiveModels[modelAttemptIdx] || 'models/gemini-3.8-live';
      const upstreamUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(geminiKey)}`;
      const gws = new WebSocket(upstreamUrl);
      geminiWs = gws;

      gws.on('open', () => {
        const systemText = buildLiveInterviewerSystemInstruction({ studentName, session, selectedTopics });
        const setupPayload = {
          setup: {
            model: liveModel,
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Puck' },
                },
              },
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            realtimeInputConfig: {
              automaticActivityDetection: {
                disabled: false,
                startOfSpeechSensitivity: 'START_SENSITIVITY_LOW',
                endOfSpeechSensitivity: 'END_SENSITIVITY_LOW',
                prefixPaddingMs: 250,
                silenceDurationMs: 1150,
              },
            },
            systemInstruction: {
              parts: [{ text: systemText }],
            },
          },
        };
        gws.send(JSON.stringify(setupPayload));
      });

      gws.on('message', (raw: RawData) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(raw.toString()) as Record<string, unknown>;
        } catch {
          return;
        }

        if (msg.setupComplete) {
          upstreamReady = true;
          sendJson(clientWs, {
            type: 'session_ready',
            model: liveModel,
            audioSampleRateOut: 24000,
            audioSampleRateIn: 16000,
          });

          // Inject prior turns if reconnecting, or prompt Alex to begin with a live spoken greeting
          if (existingTurns.length > 0) {
            gws.send(
              JSON.stringify({
                clientContent: {
                  turns: existingTurns.map((t) => ({
                    role: t.speaker === 'interviewer' ? 'model' : 'user',
                    parts: [{ text: t.content }],
                  })),
                  turnComplete: false,
                },
              })
            );
          } else {
            gws.send(
              JSON.stringify({
                clientContent: {
                  turns: [
                    {
                      role: 'user',
                      parts: [
                        {
                          text: `The student (${studentName.split(' ')[0]}) just connected to the live video interview for ${session.course_title}. Greet them warmly as Alex and ask your very first opening question now.`,
                        },
                      ],
                    },
                  ],
                  turnComplete: true,
                },
              })
            );
          }

          while (pendingAudioQueue.length > 0) {
            const chunk = pendingAudioQueue.shift();
            if (chunk) {
              gws.send(chunk);
            }
          }
          return;
        }

        const serverContent = msg.serverContent as
          | {
              modelTurn?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string }; text?: string }> };
              inputTranscription?: { text?: string };
              outputTranscription?: { text?: string };
              interrupted?: boolean;
              turnComplete?: boolean;
            }
          | undefined;

        if (!serverContent) return;

        // 1. Live student input speech transcription
        if (serverContent.inputTranscription?.text) {
          studentTranscriptBuf += serverContent.inputTranscription.text;
          sendJson(clientWs, {
            type: 'student_transcript',
            delta: serverContent.inputTranscription.text,
            text: studentTranscriptBuf.trim(),
          });
        }

        // 2. Live AI spoken audio chunks (24kHz PCM) — forward ALL parts cleanly
        if (serverContent.modelTurn?.parts) {
          for (const part of serverContent.modelTurn.parts) {
            if (part.inlineData?.data) {
              sendJson(clientWs, {
                type: 'ai_audio',
                data: part.inlineData.data,
                mimeType: part.inlineData.mimeType || 'audio/pcm;rate=24000',
              });
            }
          }
        }

        // 3. Live AI output speech transcription
        if (serverContent.outputTranscription?.text) {
          aiTranscriptBuf += serverContent.outputTranscription.text;
          sendJson(clientWs, {
            type: 'ai_transcript',
            delta: serverContent.outputTranscription.text,
            text: aiTranscriptBuf.trim(),
          });
        }

        // 4. Natural barge-in interruption signal
        if (serverContent.interrupted) {
          sendJson(clientWs, { type: 'interrupted' });
        }

        // 5. Turn complete — persist student & AI spoken turns cleanly
        if (serverContent.turnComplete) {
          flushTurnsToDb();
        }
      });

      gws.on('error', (err) => {
        console.error('[Gemini Live WS Error]', err.message);
      });

      gws.on('close', (code, reasonBuf) => {
        const reason = reasonBuf?.toString() || '';
        if (clientClosed) return;

        // Fallback to secondary live model if setup rejected cleanly
        if (!upstreamReady && modelAttemptIdx + 1 < candidateLiveModels.length) {
          modelAttemptIdx += 1;
          connectUpstream();
          return;
        }

        // Flush any buffered transcripts before closing client
        flushTurnsToDb();
        sendJson(clientWs, {
          type: 'error',
          code: `LIVE_WS_CLOSED_${code}`,
          message: reason || 'Live voice connection with Gemini ended.',
        });
        if (clientWs.readyState === WebSocket.OPEN) {
          clientWs.close(1000, 'Upstream closed');
        }
      });
    };

    connectUpstream();

    clientWs.on('message', (raw: RawData) => {
      let msg: {
        type?: string;
        data?: string;
        mimeType?: string;
        text?: string;
        elapsedSeconds?: number;
      };
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }

      if (typeof msg.elapsedSeconds === 'number' && msg.elapsedSeconds > 0) {
        db.prepare('UPDATE interview_sessions SET elapsed_seconds = MAX(elapsed_seconds, ?) WHERE id = ?').run(
          Math.round(msg.elapsedSeconds),
          session.id
        );
      }

      if (msg.type === 'audio_chunk' && msg.data) {
        const payload = JSON.stringify({
          realtimeInput: {
            audio: {
              data: msg.data,
              mimeType: msg.mimeType || 'audio/pcm;rate=16000',
            },
          },
        });
        if (upstreamReady && geminiWs?.readyState === WebSocket.OPEN) {
          geminiWs.send(payload);
        } else if (pendingAudioQueue.length < 40) {
          pendingAudioQueue.push(payload);
        }
      } else if (msg.type === 'audio_stream_end') {
        if (upstreamReady && geminiWs?.readyState === WebSocket.OPEN) {
          geminiWs.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
        }
      } else if (msg.type === 'text_input' && msg.text?.trim()) {
        if (upstreamReady && geminiWs?.readyState === WebSocket.OPEN) {
          studentTranscriptBuf = `${studentTranscriptBuf} ${msg.text.trim()}`.trim();
          geminiWs.send(
            JSON.stringify({
              realtimeInput: { text: msg.text.trim() },
            })
          );
        }
      } else if (msg.type === 'repeat_last') {
        if (upstreamReady && geminiWs?.readyState === WebSocket.OPEN) {
          geminiWs.send(
            JSON.stringify({
              realtimeInput: { text: 'Could you please repeat your last question clearly?' },
            })
          );
        }
      }
    });

    clientWs.on('close', () => {
      clientClosed = true;
      flushTurnsToDb();
      if (geminiWs && geminiWs.readyState === WebSocket.OPEN) {
        geminiWs.close(1000, 'Client disconnected');
      }
    });
  });
}
