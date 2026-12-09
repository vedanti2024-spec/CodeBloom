import { API_BASE_URL, getAuthToken } from './api';

export interface LipSyncMetrics {
  amplitude: number; // 0..1 overall energy
  jawOpen: number;   // 0..1 vertical aperture (vocal fundamental + F1 band)
  lipWidth: number;  // 0..1 horizontal stretch (higher vocal formants)
  speaking: boolean;
}

export function buildLiveInterviewWsUrl(sessionId: string): string {
  const token = getAuthToken() || '';
  if (API_BASE_URL) {
    const wsBase = API_BASE_URL.replace(/^http:/i, 'ws:').replace(/^https:/i, 'wss:');
    return `${wsBase}/api/interviews/live-ws?sessionId=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(token)}`;
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/api/interviews/live-ws?sessionId=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(token)}`;
}

function downsampleTo16kPcmInt16(input: Float32Array, inputSampleRate: number): Int16Array {
  if (inputSampleRate === 16000) {
    const out = new Int16Array(input.length);
    for (let i = 0; i < input.length; i++) {
      const s = Math.max(-1, Math.min(1, input[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out;
  }
  const ratio = inputSampleRate / 16000;
  const newLen = Math.max(1, Math.round(input.length / ratio));
  const result = new Int16Array(newLen);
  for (let i = 0; i < newLen; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const s0 = input[idx] ?? 0;
    const s1 = input[Math.min(idx + 1, input.length - 1)] ?? s0;
    const sample = Math.max(-1, Math.min(1, s0 + (s1 - s0) * frac));
    result[i] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
  }
  return result;
}

function int16ToBase64(pcm: Int16Array): string {
  const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToFloat3224k(b64: string): Float32Array {
  const bin = atob(b64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

const WORKLET_CODE = `
class PcmCaptureProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const input = inputs[0];
    if (input && input[0] && input[0].length > 0) {
      // Copy buffer cleanly before posting off audio thread
      this.port.postMessage(new Float32Array(input[0]));
    }
    return true;
  }
}
registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
`;

export class LiveInterviewAudioEngine {
  private inputCtx: AudioContext | null = null;
  private outputCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBins: Uint8Array<ArrayBuffer> | null = null;
  private micStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private scriptNode: ScriptProcessorNode | null = null;
  private muted = false;
  private activePlaybackNodes = new Set<AudioBufferSourceNode>();
  private nextPlayTime = 0;
  private pcmBufferAccum: Float32Array[] = [];
  private pcmAccumLen = 0;
  private onAudioChunk: (base64Pcm16k: string) => void;
  private onMicLevel: (level: number, activeSpeech: boolean) => void;
  private onPlaybackStateChange: (isPlaying: boolean) => void;

  constructor(callbacks: {
    onAudioChunk: (base64Pcm16k: string) => void;
    onMicLevel: (level: number, activeSpeech: boolean) => void;
    onPlaybackStateChange: (isPlaying: boolean) => void;
  }) {
    this.onAudioChunk = callbacks.onAudioChunk;
    this.onMicLevel = callbacks.onMicLevel;
    this.onPlaybackStateChange = callbacks.onPlaybackStateChange;
  }

  async startMicrophone(): Promise<{ deviceLabel: string }> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Microphone access requires a modern browser over HTTPS or localhost.');
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
        video: false,
      });
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        throw new Error('Microphone permission was denied. Please allow microphone access in your browser site settings.');
      }
      if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        throw new Error('No microphone device found on this system.');
      }
      if (name === 'NotReadableError') {
        throw new Error('Microphone is currently in use by another application.');
      }
      throw new Error(err instanceof Error ? err.message : 'Unable to initialize microphone.');
    }

    this.micStream = stream;
    const track = stream.getAudioTracks()[0];
    const deviceLabel = track?.label || 'Default Microphone';

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const inputCtx = new AudioCtx();
    this.inputCtx = inputCtx;
    if (inputCtx.state === 'suspended') {
      await inputCtx.resume();
    }

    const source = inputCtx.createMediaStreamSource(stream);
    this.sourceNode = source;

    const handleFrame = (samples: Float32Array) => {
      if (this.muted) {
        this.onMicLevel(0, false);
        return;
      }

      // Compute RMS voice input meter (0..100)
      let sumSq = 0;
      for (let i = 0; i < samples.length; i++) {
        sumSq += samples[i] * samples[i];
      }
      const rms = Math.sqrt(sumSq / samples.length);
      const level = Math.min(100, Math.round(rms * 420));
      const activeSpeech = rms > 0.014;
      this.onMicLevel(level, activeSpeech);

      this.pcmBufferAccum.push(samples);
      this.pcmAccumLen += samples.length;

      // Batch ~100ms chunks at native sample rate before encoding to 16kHz PCM
      const targetNativeSamples = Math.max(1024, Math.round(inputCtx.sampleRate * 0.08));
      if (this.pcmAccumLen >= targetNativeSamples) {
        const merged = new Float32Array(this.pcmAccumLen);
        let offset = 0;
        for (const chunk of this.pcmBufferAccum) {
          merged.set(chunk, offset);
          offset += chunk.length;
        }
        this.pcmBufferAccum = [];
        this.pcmAccumLen = 0;

        const pcm16 = downsampleTo16kPcmInt16(merged, inputCtx.sampleRate);
        const b64 = int16ToBase64(pcm16);
        this.onAudioChunk(b64);
      }
    };

    // Silent sink so browser audio graph keeps pumping frames continuously
    const silentGain = inputCtx.createGain();
    silentGain.gain.value = 0;
    silentGain.connect(inputCtx.destination);

    if (inputCtx.audioWorklet && typeof Blob !== 'undefined') {
      try {
        const blob = new Blob([WORKLET_CODE], { type: 'application/javascript' });
        const blobUrl = URL.createObjectURL(blob);
        await inputCtx.audioWorklet.addModule(blobUrl);
        URL.revokeObjectURL(blobUrl);
        const worklet = new AudioWorkletNode(inputCtx, 'pcm-capture-processor');
        worklet.port.onmessage = (e: MessageEvent<Float32Array>) => {
          if (e.data) handleFrame(e.data);
        };
        source.connect(worklet);
        worklet.connect(silentGain);
        this.workletNode = worklet;
        return { deviceLabel };
      } catch {
        // Fall through cleanly to ScriptProcessorNode fallback
      }
    }

    const scriptNode = inputCtx.createScriptProcessor(2048, 1, 1);
    scriptNode.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      handleFrame(new Float32Array(inputData));
    };
    source.connect(scriptNode);
    scriptNode.connect(silentGain);
    this.scriptNode = scriptNode;

    return { deviceLabel };
  }

  ensureOutputContext(): AudioContext {
    if (!this.outputCtx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const outCtx = new AudioCtx({ sampleRate: 24000 });
      const analyser = outCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.55;
      analyser.connect(outCtx.destination);
      this.outputCtx = outCtx;
      this.analyser = analyser;
      this.freqBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    }
    if (this.outputCtx.state === 'suspended') {
      void this.outputCtx.resume();
    }
    return this.outputCtx;
  }

  enqueuePcm24kAudio(base64Pcm: string): void {
    const outCtx = this.ensureOutputContext();
    if (!this.analyser) return;

    const floatSamples = base64ToFloat3224k(base64Pcm);
    if (floatSamples.length === 0) return;

    const audioBuffer = outCtx.createBuffer(1, floatSamples.length, 24000);
    audioBuffer.getChannelData(0).set(floatSamples);

    const src = outCtx.createBufferSource();
    src.buffer = audioBuffer;
    src.connect(this.analyser);

    const now = outCtx.currentTime;
    const startAt = Math.max(now + 0.02, this.nextPlayTime);
    this.nextPlayTime = startAt + audioBuffer.duration;

    this.activePlaybackNodes.add(src);
    if (this.activePlaybackNodes.size === 1) {
      this.onPlaybackStateChange(true);
    }

    src.onended = () => {
      this.activePlaybackNodes.delete(src);
      if (this.activePlaybackNodes.size === 0) {
        this.onPlaybackStateChange(false);
      }
    };

    src.start(startAt);
  }

  clearPlaybackQueue(): void {
    for (const node of this.activePlaybackNodes) {
      try {
        node.stop();
      } catch {
        // already stopped
      }
    }
    this.activePlaybackNodes.clear();
    this.nextPlayTime = 0;
    this.onPlaybackStateChange(false);
  }

  getLipSyncMetrics(): LipSyncMetrics {
    const playing = this.activePlaybackNodes.size > 0;
    if (!playing || !this.analyser || !this.freqBins) {
      return { amplitude: 0, jawOpen: 0, lipWidth: 0, speaking: false };
    }
    this.analyser.getByteFrequencyData(this.freqBins);

    // Vocal fundamental + first formant (~150Hz - 950Hz) -> jaw opening
    // Upper vocal formants (~950Hz - 3200Hz) -> lip spread / articulation
    let lowSum = 0;
    let midSum = 0;
    let totalSum = 0;
    const bins = this.freqBins.length;
    for (let i = 1; i < bins; i++) {
      const val = this.freqBins[i] / 255;
      totalSum += val;
      if (i <= 12) lowSum += val;
      else if (i <= 38) midSum += val;
    }

    const amplitude = Math.min(1, (totalSum / Math.max(1, bins - 1)) * 2.4);
    const jawOpen = Math.min(1, (lowSum / 12) * 1.9);
    const lipWidth = Math.min(1, (midSum / 26) * 2.2);

    return {
      amplitude,
      jawOpen,
      lipWidth,
      speaking: amplitude > 0.03 || playing,
    };
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.micStream) {
      for (const track of this.micStream.getAudioTracks()) {
        track.enabled = !muted;
      }
    }
    if (muted) {
      this.onMicLevel(0, false);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  dispose(): void {
    this.clearPlaybackQueue();
    try {
      this.workletNode?.disconnect();
    } catch {}
    try {
      this.scriptNode?.disconnect();
    } catch {}
    try {
      this.sourceNode?.disconnect();
    } catch {}
    if (this.micStream) {
      for (const track of this.micStream.getTracks()) {
        track.stop();
      }
      this.micStream = null;
    }
    if (this.inputCtx) {
      void this.inputCtx.close().catch(() => {});
      this.inputCtx = null;
    }
    if (this.outputCtx) {
      void this.outputCtx.close().catch(() => {});
      this.outputCtx = null;
    }
    this.analyser = null;
    this.freqBins = null;
  }
}
