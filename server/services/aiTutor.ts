export class AIConfigurationError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 503) {
    super(message);
    this.name = 'AIConfigurationError';
    this.statusCode = statusCode;
  }
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export type TutorMode = 'learn' | 'explain' | 'debug' | 'practice' | 'project';

const MODE_INSTRUCTIONS: Record<TutorMode, string> = {
  learn:
    'Mode: Learn a Concept. Teach for beginner through advanced Python learners: start with plain-English intuition, give a relatable real-life analogy, show clean Python syntax with expected output, and end with 1 quick comprehension question.',
  explain:
    'Mode: Explain My Code. Break down the student’s Python code strictly line-by-line, explain what variables, loops, functions, and control flow do at each step, show expected output, and highlight edge cases.',
  debug:
    'Mode: Debug My Code. Diagnose SyntaxError, IndentationError, TypeError, NameError, IndexError, KeyError, AttributeError, ValueError, or logical bugs. Explain what caused the error clearly and give a targeted hint first instead of dumping the complete fixed code immediately (unless the user explicitly asks for the fixed solution).',
  practice:
    'Mode: Practice Python. Generate 1–3 interactive Python practice questions appropriate for beginner, intermediate, or advanced Python, encourage the student to attempt first, and evaluate their solution constructively.',
  project:
    'Mode: Project Guidance. Help break down project requirements into clean Python functions/classes and edge cases without writing the entire assignment at once.',
};

export function getTutorStatus(): {
  configured: boolean;
  provider: 'gemini' | 'openai' | null;
  model: string | null;
  missingEnv: string[];
  message: string;
} {
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (geminiKey) {
    const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
    return { configured: true, provider: 'gemini', model, missingEnv: [], message: `AI Tutor active (${model})` };
  }
  if (openaiKey) {
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    return { configured: true, provider: 'openai', model, missingEnv: [], message: `AI Tutor active (${model})` };
  }
  return {
    configured: false,
    provider: null,
    model: null,
    missingEnv: ['GEMINI_API_KEY', 'OPENAI_API_KEY'],
    message: 'AI Tutor needs GEMINI_API_KEY (recommended) or OPENAI_API_KEY in server .env to generate real responses.',
  };
}

function extractUpstreamError(errBody: string): string {
  try {
    const parsed = JSON.parse(errBody) as { error?: { message?: string } };
    if (parsed?.error?.message) return parsed.error.message.slice(0, 220);
  } catch {
    // plain text fallback
  }
  return errBody.slice(0, 220);
}

export async function generateTutorReply(params: {
  messages: ChatTurn[];
  language: 'en' | 'hi';
  contextCode?: string;
  mode?: TutorMode;
}): Promise<{ reply: string; provider: 'gemini' | 'openai' }> {
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();

  if (!geminiKey && !openaiKey) {
    throw new AIConfigurationError(
      'AI Coding Tutor is not configured on the server. Set GEMINI_API_KEY (recommended) or OPENAI_API_KEY in the server .env file and restart the backend.',
      503
    );
  }

  const langInstruction =
    params.language === 'hi'
      ? 'Respond in clear, beginner-friendly Hindi (with English Python keywords and code blocks formatted properly in markdown).'
      : 'Respond in clear, encouraging, beginner-friendly English with well-formatted Python markdown code blocks.';

  const modeInstruction = MODE_INSTRUCTIONS[params.mode || 'learn'] || MODE_INSTRUCTIONS.learn;

  const systemPrompt = [
    'You are the CodeBloom AI Python Coding Tutor ("Learn • Code • Grow").',
    'You teach ONLY Python programming (beginner syntax, intermediate OOP/modules, advanced async/architecture, standard library & popular Python libraries, debugging, and exercises).',
    'Never provide non-Python language solutions unless politely redirecting back to Python.',
    modeInstruction,
    langInstruction,
    params.contextCode ? `\nStudent's attached Python snippet:\n\`\`\`python\n${params.contextCode}\n\`\`\`` : '',
  ]
    .filter(Boolean)
    .join('\n');

  if (geminiKey) {
    const requestedModel = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
    const candidateModels = Array.from(
      new Set([requestedModel, 'gemini-3.5-flash-lite', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'])
    );

    const contents = params.messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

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
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature: 0.4, maxOutputTokens: 1200 },
          }),
        });
      } catch (err) {
        const isTimeout = err instanceof Error && err.name === 'TimeoutError';
        throw new AIConfigurationError(
          isTimeout ? 'AI Tutor request timed out reaching Gemini API. Please retry.' : 'Network error reaching Gemini API. Please retry.',
          502
        );
      }

      if (!resp.ok) {
        const errBody = await resp.text().catch(() => '');
        lastStatus = resp.status;
        lastReason = extractUpstreamError(errBody);
        // Only try next fallback model when current model ID is unavailable (404)
        if (resp.status === 404) {
          continue;
        }
        const hint = resp.status === 400 || resp.status === 403 ? ' Check that GEMINI_API_KEY is valid.' : '';
        throw new AIConfigurationError(`Gemini API error (${resp.status}): ${lastReason}.${hint}`, 502);
      }

      const data = (await resp.json()) as {
        candidates?: Array<{ finishReason?: string; content?: { parts?: Array<{ text?: string }> } }>;
      };
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!reply) {
        throw new AIConfigurationError('Gemini API returned an empty response. Please rephrase and retry.', 502);
      }
      return { reply, provider: 'gemini' };
    }

    throw new AIConfigurationError(`Gemini API error (${lastStatus}): ${lastReason}`, 502);
  }

  // OpenAI fallback when OPENAI_API_KEY is configured
  const openaiModel = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  let resp: Response;
  try {
    resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openaiKey}`,
      },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        model: openaiModel,
        temperature: 0.4,
        messages: [
          { role: 'system', content: systemPrompt },
          ...params.messages.map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'TimeoutError';
    throw new AIConfigurationError(
      isTimeout ? 'AI Tutor request timed out reaching OpenAI API. Please retry.' : 'Network error reaching OpenAI API. Please retry.',
      502
    );
  }

  if (!resp.ok) {
    const errBody = await resp.text().catch(() => '');
    const reason = extractUpstreamError(errBody);
    const hint = resp.status === 401 ? ' Check that OPENAI_API_KEY is valid.' : '';
    throw new AIConfigurationError(`OpenAI API error (${resp.status}): ${reason}.${hint}`, 502);
  }

  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const reply = data.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new AIConfigurationError('OpenAI API returned an empty response. Please retry.', 502);
  }
  return { reply, provider: 'openai' };
}
