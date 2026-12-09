import { useCallback, useEffect, useRef, useState } from 'react';
import { apiRequest, ApiError, buildApiUrl } from '@/lib/api';

export type RunnerConsoleState = 'idle' | 'running' | 'waiting_input' | 'completed' | 'stopped' | 'error';

export function useInteractivePython(defaultSource = 'lesson_practice') {
  const [consoleState, setConsoleState] = useState<RunnerConsoleState>('idle');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [exitInfo, setExitInfo] = useState<{ exitCode: number; executionTimeMs: number } | null>(null);

  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    return () => {
      esRef.current?.close();
    };
  }, []);

  const reset = useCallback(() => {
    esRef.current?.close();
    setSessionId(null);
    setConsoleState('idle');
    setStdout('');
    setStderr('');
    setErrorMsg('');
    setExitInfo(null);
  }, []);

  const stop = useCallback(async () => {
    if (sessionId) {
      await apiRequest(`/playground/session/${sessionId}/stop`, { method: 'POST' }).catch(() => {});
    }
    esRef.current?.close();
    setSessionId(null);
    setConsoleState('stopped');
  }, [sessionId]);

  const run = useCallback(
    async (code: string, stdin = '', source = defaultSource) => {
      esRef.current?.close();
      setStdout('');
      setStderr('');
      setErrorMsg('');
      setExitInfo(null);
      setConsoleState('running');

      try {
        const { sessionId: newId, streamToken } = await apiRequest<{ sessionId: string; streamToken: string }>(
          '/playground/session/start',
          {
            method: 'POST',
            body: JSON.stringify({ code, stdin, source }),
          }
        );
        setSessionId(newId);

        const es = new EventSource(
          buildApiUrl(`/playground/session/${newId}/stream?st=${encodeURIComponent(streamToken)}`)
        );
        esRef.current = es;

        es.onmessage = (event) => {
          const msg = JSON.parse(event.data) as {
            type: 'stdout' | 'stderr' | 'input_request' | 'exit' | 'stopped';
            text?: string;
            exitCode?: number;
            executionTimeMs?: number;
          };
          if (msg.type === 'stdout' && msg.text) {
            setStdout((prev) => prev + msg.text);
          } else if (msg.type === 'stderr' && msg.text) {
            setStderr((prev) => prev + msg.text);
          } else if (msg.type === 'input_request') {
            setConsoleState('waiting_input');
          } else if (msg.type === 'stopped') {
            setStderr((prev) => prev + (msg.text || '\n[Execution stopped]'));
            setConsoleState('stopped');
          } else if (msg.type === 'exit') {
            const exitCode = msg.exitCode ?? 0;
            setExitInfo({ exitCode, executionTimeMs: msg.executionTimeMs ?? 0 });
            setConsoleState((prev) => (prev === 'stopped' ? 'stopped' : exitCode === 0 ? 'completed' : 'error'));
            setSessionId(null);
            es.close();
          }
        };

        es.onerror = () => {
          es.close();
          setSessionId(null);
          setConsoleState((prev) => (prev === 'running' || prev === 'waiting_input' ? 'error' : prev));
        };
      } catch (err) {
        setErrorMsg(err instanceof ApiError ? err.message : 'Python execution failed.');
        setConsoleState('error');
      }
    },
    [defaultSource]
  );

  const sendInput = useCallback(
    async (value: string) => {
      if (!sessionId || consoleState !== 'waiting_input') return;
      setConsoleState('running');
      await apiRequest(`/playground/session/${sessionId}/input`, {
        method: 'POST',
        body: JSON.stringify({ value }),
      });
    },
    [sessionId, consoleState]
  );

  return {
    consoleState,
    running: consoleState === 'running' || consoleState === 'waiting_input',
    waitingForInput: consoleState === 'waiting_input',
    stdout,
    stderr,
    errorMsg,
    exitInfo,
    run,
    stop,
    sendInput,
    reset,
  };
}
