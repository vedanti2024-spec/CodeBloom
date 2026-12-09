import React, { useEffect, useRef, useState } from 'react';
import { Info, Loader2, Mic, Radio, Volume2, Wifi } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import type { LipSyncMetrics } from '@/lib/liveAudioEngine';

export interface AvatarCapabilitiesClient {
  configured: boolean;
  provider: 'heygen' | 'did' | null;
  providerLabel: string;
  missingEnv: string[];
  setupInstructions: string[];
}

interface InterviewAvatarStageProps {
  sessionId: string;
  capabilities: AvatarCapabilitiesClient;
  interviewerName?: string;
  roundLabel: string;
  currentCaption: string;
  studentCaption?: string;
  showCaptions: boolean;
  isSpeaking: boolean;
  isListening: boolean;
  isProcessing: boolean;
  micActive: boolean;
  micLevel: number;
  connectionStatus: 'connecting' | 'connected' | 'error' | 'closed';
  getLipSyncMetrics?: () => LipSyncMetrics;
  onWebRtcStatusChange?: (status: 'connecting' | 'connected' | 'studio' | 'error', detail?: string) => void;
  speechTrigger?: { id: number; text: string } | null;
}

export const InterviewAvatarStage: React.FC<InterviewAvatarStageProps> = ({
  sessionId,
  capabilities,
  interviewerName = 'Alex Rivera',
  roundLabel,
  currentCaption,
  studentCaption,
  showCaptions,
  isSpeaking,
  isListening,
  isProcessing,
  micActive,
  micLevel,
  connectionStatus,
  getLipSyncMetrics,
  onWebRtcStatusChange,
  speechTrigger,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const extSessionRef = useRef<{ provider: 'heygen' | 'did'; externalSessionId: string; didSessionId?: string } | null>(null);
  const [webrtcState, setWebrtcState] = useState<'idle' | 'connecting' | 'connected' | 'fallback'>('idle');
  const [webrtcError, setWebrtcError] = useState('');

  // Keep latest reactive flags accessible inside 60fps canvas animation loop without recreating RAF
  const stateRef = useRef({
    isSpeaking,
    isListening,
    isProcessing,
    getLipSyncMetrics,
  });
  useEffect(() => {
    stateRef.current = { isSpeaking, isListening, isProcessing, getLipSyncMetrics };
  }, [isSpeaking, isListening, isProcessing, getLipSyncMetrics]);

  // Connect live WebRTC stream ONLY when backend reports HeyGen or D-ID configured
  useEffect(() => {
    if (!capabilities.configured || !sessionId) {
      setWebrtcState('fallback');
      onWebRtcStatusChange?.('studio');
      return;
    }

    let cancelled = false;
    const connectStream = async () => {
      setWebrtcState('connecting');
      setWebrtcError('');
      onWebRtcStatusChange?.('connecting');
      try {
        const res = await apiRequest<{
          provider: 'heygen' | 'did';
          externalSessionId: string;
          sdpOffer: RTCSessionDescriptionInit;
          iceServers: RTCIceServer[];
          didSessionId?: string;
        }>(`/interviews/sessions/${sessionId}/avatar/session`, { method: 'POST' });

        if (cancelled) return;
        extSessionRef.current = {
          provider: res.provider,
          externalSessionId: res.externalSessionId,
          didSessionId: res.didSessionId,
        };

        const pc = new RTCPeerConnection({ iceServers: res.iceServers || [] });
        pcRef.current = pc;

        pc.ontrack = (event) => {
          if (videoRef.current && event.streams[0]) {
            videoRef.current.srcObject = event.streams[0];
          }
        };

        pc.onicecandidate = (event) => {
          if (event.candidate && extSessionRef.current) {
            void apiRequest(`/interviews/sessions/${sessionId}/avatar/ice`, {
              method: 'POST',
              body: JSON.stringify({
                ...extSessionRef.current,
                candidate: event.candidate,
              }),
            }).catch(() => {});
          }
        };

        await pc.setRemoteDescription(new RTCSessionDescription(res.sdpOffer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        await apiRequest(`/interviews/sessions/${sessionId}/avatar/start`, {
          method: 'POST',
          body: JSON.stringify({
            ...extSessionRef.current,
            sdpAnswer: answer,
          }),
        });

        if (!cancelled) {
          setWebrtcState('connected');
          onWebRtcStatusChange?.('connected');
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Unable to initialize WebRTC avatar stream.';
          setWebrtcError(msg);
          setWebrtcState('fallback');
          onWebRtcStatusChange?.('error', msg);
        }
      }
    };

    void connectStream();

    return () => {
      cancelled = true;
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      if (extSessionRef.current) {
        const payload = extSessionRef.current;
        extSessionRef.current = null;
        void apiRequest(`/interviews/sessions/${sessionId}/avatar/stop`, {
          method: 'POST',
          body: JSON.stringify(payload),
        }).catch(() => {});
      }
    };
  }, [capabilities.configured, sessionId]);

  useEffect(() => {
    if (!speechTrigger?.text || webrtcState !== 'connected' || !extSessionRef.current) return;
    void apiRequest(`/interviews/sessions/${sessionId}/avatar/speak`, {
      method: 'POST',
      body: JSON.stringify({
        ...extSessionRef.current,
        text: speechTrigger.text,
      }),
    }).catch(() => {});
  }, [speechTrigger?.id, webrtcState, sessionId]);

  // 60fps Audio-Driven Realistic Corporate Human Canvas Renderer
  useEffect(() => {
    if (webrtcState === 'connected') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let smoothJaw = 0;
    let smoothWidth = 0;
    let nextBlinkAt = performance.now() + 2600;
    let blinkEndAt = 0;

    const renderFrame = (now: number) => {
      const W = canvas.width;
      const H = canvas.height;
      const { isSpeaking: speakingNow, isListening: listeningNow, getLipSyncMetrics: readMetrics } = stateRef.current;

      // Sample live Web Audio AnalyserNode FFT vocal formants
      const metrics = readMetrics
        ? readMetrics()
        : { amplitude: speakingNow ? 0.35 : 0, jawOpen: speakingNow ? 0.35 : 0, lipWidth: 0.2, speaking: speakingNow };

      const targetJaw = metrics.speaking ? Math.min(1, metrics.jawOpen * 1.15) : 0;
      const targetWidth = metrics.speaking ? Math.min(1, metrics.lipWidth * 0.9) : 0;
      smoothJaw += (targetJaw - smoothJaw) * 0.36;
      smoothWidth += (targetWidth - smoothWidth) * 0.28;

      // Natural blinking timer
      if (now >= nextBlinkAt) {
        blinkEndAt = now + 150;
        nextBlinkAt = now + 2800 + Math.random() * 2400;
      }
      let blinkFactor = 0;
      if (now < blinkEndAt) {
        const p = 1 - (blinkEndAt - now) / 150;
        blinkFactor = Math.sin(p * Math.PI);
      }

      // Subtle breathing & attentive head nod/micro-movement
      const breathY = Math.sin(now * 0.0016) * 1.8;
      const nodAngle = listeningNow
        ? Math.sin(now * 0.0028) * 0.018
        : metrics.speaking
        ? Math.sin(now * 0.004) * 0.012
        : Math.sin(now * 0.001) * 0.005;
      const headOffsetX = Math.sin(now * 0.0009) * 2.2;
      const headOffsetY = listeningNow ? Math.sin(now * 0.0032) * 2.2 : breathY * 0.65;

      ctx.clearRect(0, 0, W, H);

      // 1. Clean Soft-Focus Neutral Corporate Office Background
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, '#D8DEE8');
      bgGrad.addColorStop(0.55, '#CBD4E1');
      bgGrad.addColorStop(1, '#AEB8C9');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.filter = 'blur(8px)';
      // Architectural daylight office window on left
      ctx.fillStyle = '#EEF3FA';
      ctx.fillRect(36, 28, 210, 290);
      ctx.fillStyle = '#BAC4D4';
      ctx.fillRect(136, 28, 12, 290);
      ctx.fillRect(36, 165, 210, 12);

      // Subtle framed minimalist wall art / bookcase on right
      ctx.fillStyle = '#B7C1D1';
      ctx.fillRect(545, 58, 130, 175);
      ctx.fillStyle = '#E5EAF2';
      ctx.fillRect(558, 72, 104, 146);
      // Soft blurred indoor plant edge bottom-left
      ctx.fillStyle = '#6A8372';
      ctx.beginPath();
      ctx.ellipse(90, 395, 58, 75, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle natural vignette so presenter pops like webcam depth-of-field
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.45, 110, W * 0.5, H * 0.5, W * 0.62);
      vig.addColorStop(0, 'rgba(255,255,255,0.06)');
      vig.addColorStop(1, 'rgba(18,24,38,0.28)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      const cx = W * 0.5;
      const bodyTop = H * 0.63 + breathY;

      // 2. Corporate Tailored Charcoal-Navy Suit, White Shirt & Tie
      // Outer shoulders & suit torso
      const suitGrad = ctx.createLinearGradient(cx - 170, bodyTop, cx + 170, H);
      suitGrad.addColorStop(0, '#273042');
      suitGrad.addColorStop(0.5, '#1D2432');
      suitGrad.addColorStop(1, '#121824');
      ctx.fillStyle = suitGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 188, H);
      ctx.quadraticCurveTo(cx - 168, bodyTop + 18, cx - 72, bodyTop - 6);
      ctx.lineTo(cx + 72, bodyTop - 6);
      ctx.quadraticCurveTo(cx + 168, bodyTop + 18, cx + 188, H);
      ctx.closePath();
      ctx.fill();

      // Crisp White Dress Shirt V
      const shirtGrad = ctx.createLinearGradient(cx - 42, bodyTop - 10, cx + 42, H);
      shirtGrad.addColorStop(0, '#F8FAFC');
      shirtGrad.addColorStop(1, '#DFE6F0');
      ctx.fillStyle = shirtGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 46, bodyTop - 8);
      ctx.lineTo(cx, H * 0.94 + breathY);
      ctx.lineTo(cx + 46, bodyTop - 8);
      ctx.closePath();
      ctx.fill();

      // Slate-Indigo Silk Tie
      const tieGrad = ctx.createLinearGradient(cx, bodyTop, cx, H);
      tieGrad.addColorStop(0, '#364673');
      tieGrad.addColorStop(1, '#222D4D');
      ctx.fillStyle = tieGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 12, bodyTop + 4);
      ctx.lineTo(cx + 12, bodyTop + 4);
      ctx.lineTo(cx + 16, H);
      ctx.lineTo(cx - 16, H);
      ctx.closePath();
      ctx.fill();

      // Tie knot + shirt collar flaps
      ctx.fillStyle = '#2B3960';
      ctx.beginPath();
      ctx.moveTo(cx - 15, bodyTop - 4);
      ctx.lineTo(cx + 15, bodyTop - 4);
      ctx.lineTo(cx + 10, bodyTop + 16);
      ctx.lineTo(cx - 10, bodyTop + 16);
      ctx.closePath();
      ctx.fill();

      // Suit Lapels
      ctx.fillStyle = '#151B27';
      ctx.beginPath();
      ctx.moveTo(cx - 72, bodyTop - 6);
      ctx.lineTo(cx - 44, bodyTop - 8);
      ctx.lineTo(cx - 6, H * 0.96 + breathY);
      ctx.lineTo(cx - 48, H * 0.94 + breathY);
      ctx.lineTo(cx - 82, bodyTop + 42);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx + 72, bodyTop - 6);
      ctx.lineTo(cx + 44, bodyTop - 8);
      ctx.lineTo(cx + 6, H * 0.96 + breathY);
      ctx.lineTo(cx + 48, H * 0.94 + breathY);
      ctx.lineTo(cx + 82, bodyTop + 42);
      ctx.closePath();
      ctx.fill();

      // 3. Neck with Natural Anatomical Shadow
      const neckGrad = ctx.createLinearGradient(cx, bodyTop - 65, cx, bodyTop + 12);
      neckGrad.addColorStop(0, '#BA8164');
      neckGrad.addColorStop(0.45, '#D79E7F');
      neckGrad.addColorStop(1, '#E6B497');
      ctx.fillStyle = neckGrad;
      ctx.beginPath();
      ctx.roundRect(cx - 34, bodyTop - 62, 68, 72, 22);
      ctx.fill();

      // 4. Head Transform Group (subtle nod + micro motion)
      const headPivotX = cx + headOffsetX;
      const headPivotY = 175 + headOffsetY;
      ctx.save();
      ctx.translate(headPivotX, headPivotY);
      ctx.rotate(nodAngle);

      // Ears (anatomical proportion aligned to eyes & nose)
      const earGrad = ctx.createRadialGradient(-78, 8, 3, -78, 8, 22);
      earGrad.addColorStop(0, '#D99E7F');
      earGrad.addColorStop(1, '#B87A5C');
      ctx.fillStyle = earGrad;
      ctx.beginPath();
      ctx.ellipse(-76, 8, 12, 22, -0.1, 0, Math.PI * 2);
      ctx.fill();

      const earGradR = ctx.createRadialGradient(78, 8, 3, 78, 8, 22);
      earGradR.addColorStop(0, '#D99E7F');
      earGradR.addColorStop(1, '#B87A5C');
      ctx.fillStyle = earGradR;
      ctx.beginPath();
      ctx.ellipse(76, 8, 12, 22, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Jaw displacement driven live by audio amplitude
      const jawDrop = smoothJaw * 11;

      // Realistic Head & Jaw Contour
      const skinGrad = ctx.createRadialGradient(-16, -24, 18, 0, 5, 118);
      skinGrad.addColorStop(0, '#F6CCB0');
      skinGrad.addColorStop(0.55, '#E4AD8D');
      skinGrad.addColorStop(0.88, '#CE906F');
      skinGrad.addColorStop(1, '#B87B5C');

      ctx.fillStyle = skinGrad;
      ctx.beginPath();
      ctx.moveTo(-74, -22);
      ctx.bezierCurveTo(-76, -104, 76, -104, 74, -22);
      ctx.bezierCurveTo(74, 24, 62, 58 + jawDrop * 0.4, 34, 82 + jawDrop * 0.7);
      ctx.quadraticCurveTo(0, 102 + jawDrop, -34, 82 + jawDrop * 0.7);
      ctx.bezierCurveTo(-62, 58 + jawDrop * 0.4, -74, 24, -74, -22);
      ctx.closePath();
      ctx.fill();

      // Soft Natural Cheek & Temple Shading (dimensional skin texture)
      ctx.fillStyle = 'rgba(196, 112, 92, 0.12)';
      ctx.beginPath();
      ctx.ellipse(-44, 18, 20, 13, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(44, 18, 20, 13, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Forehead gentle light sheen
      ctx.fillStyle = 'rgba(255, 244, 232, 0.16)';
      ctx.beginPath();
      ctx.ellipse(0, -52, 34, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hairline & Textured Short Corporate Hair (back + natural side taper + layered crown)
      const hairGrad = ctx.createLinearGradient(0, -116, 0, -25);
      hairGrad.addColorStop(0, '#382B24');
      hairGrad.addColorStop(0.6, '#261D18');
      hairGrad.addColorStop(1, '#1A1310');
      ctx.fillStyle = hairGrad;
      ctx.beginPath();
      ctx.moveTo(-76, -16);
      ctx.bezierCurveTo(-84, -84, -46, -118, 4, -116);
      ctx.bezierCurveTo(56, -115, 84, -78, 76, -16);
      ctx.quadraticCurveTo(72, -52, 52, -62);
      ctx.bezierCurveTo(28, -74, -8, -76, -34, -68);
      ctx.quadraticCurveTo(-64, -60, -76, -16);
      ctx.closePath();
      ctx.fill();

      // Natural Hair Texture Strands
      ctx.strokeStyle = 'rgba(92, 72, 60, 0.42)';
      ctx.lineWidth = 1.6;
      for (let i = -38; i <= 38; i += 12) {
        ctx.beginPath();
        ctx.moveTo(i, -108);
        ctx.quadraticCurveTo(i + 10, -86, i + 4, -70);
        ctx.stroke();
      }

      // Eyebrows (expressive attentive micro-lift)
      const browLift = listeningNow ? -2.2 : metrics.speaking ? -smoothJaw * 1.5 : 0;
      ctx.strokeStyle = '#2B201A';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-48, -22 + browLift);
      ctx.quadraticCurveTo(-30, -28 + browLift, -14, -22 + browLift);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(14, -22 + browLift);
      ctx.quadraticCurveTo(30, -28 + browLift, 48, -22 + browLift);
      ctx.stroke();

      // Realistic Human Eyes with Blinking & Direct Eye Contact
      const drawEye = (ex: number) => {
        const ey = -7;
        const eyeW = 15;
        const eyeH = 7.2 * (1 - blinkFactor * 0.94);

        // Eye socket shadow
        ctx.fillStyle = 'rgba(130, 82, 62, 0.18)';
        ctx.beginPath();
        ctx.ellipse(ex, ey - 1, eyeW + 4, 11, 0, 0, Math.PI * 2);
        ctx.fill();

        if (blinkFactor > 0.86) {
          // Closed natural eyelid crease
          ctx.strokeStyle = '#3B2820';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(ex - eyeW, ey + 1);
          ctx.quadraticCurveTo(ex, ey + 4, ex + eyeW, ey + 1);
          ctx.stroke();
          return;
        }

        // Sclera
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ex - eyeW, ey);
        ctx.quadraticCurveTo(ex, ey - eyeH * 1.45, ex + eyeW, ey);
        ctx.quadraticCurveTo(ex, ey + eyeH * 1.3, ex - eyeW, ey);
        ctx.closePath();
        ctx.clip();

        const scleraGrad = ctx.createRadialGradient(ex, ey, 2, ex, ey, eyeW);
        scleraGrad.addColorStop(0, '#FFFFFF');
        scleraGrad.addColorStop(1, '#DCE2EC');
        ctx.fillStyle = scleraGrad;
        ctx.fillRect(ex - eyeW, ey - 12, eyeW * 2, 24);

        // Detailed Hazel-Brown Iris & Pupil
        const irisGrad = ctx.createRadialGradient(ex, ey, 1.5, ex, ey, 7);
        irisGrad.addColorStop(0, '#6B4E35');
        irisGrad.addColorStop(0.65, '#4A3222');
        irisGrad.addColorStop(1, '#241811');
        ctx.fillStyle = irisGrad;
        ctx.beginPath();
        ctx.arc(ex, ey, 6.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0E0B0A';
        ctx.beginPath();
        ctx.arc(ex, ey, 3.1, 0, Math.PI * 2);
        ctx.fill();

        // Crisp Office Window Catchlights
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.arc(ex - 2.2, ey - 2.1, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Upper eyelash crease
        ctx.strokeStyle = '#2B1E18';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(ex - eyeW, ey);
        ctx.quadraticCurveTo(ex, ey - eyeH * 1.45, ex + eyeW, ey);
        ctx.stroke();
      };

      drawEye(-30);
      drawEye(30);

      // Realistic Nose Bridge & Nostrils Shading
      ctx.strokeStyle = 'rgba(155, 96, 70, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(3, 10, 6, 22);
      ctx.stroke();
      ctx.fillStyle = 'rgba(135, 76, 54, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-7, 25, 4.2, 2.3, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(7, 25, 4.2, 2.3, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Subtle Nasolabial Folds (realistic facial expression when smiling/speaking)
      ctx.strokeStyle = 'rgba(160, 100, 74, 0.2)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-18, 25);
      ctx.quadraticCurveTo(-28, 39, -24, 52 + jawDrop * 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(18, 25);
      ctx.quadraticCurveTo(28, 39, 24, 52 + jawDrop * 0.2);
      ctx.stroke();

      // 5. Audio-Driven Realistic Mouth & Lip Synchronization
      const mouthY = 47 + jawDrop * 0.28;
      const halfW = 21 + smoothWidth * 4.5;
      const openH = smoothJaw * 14.5;

      if (openH > 1.4) {
        // Open mouth interior cavity (dark oral cavity + natural upper teeth hint + subtle tongue)
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-halfW, mouthY);
        ctx.quadraticCurveTo(0, mouthY - 3.5, halfW, mouthY);
        ctx.quadraticCurveTo(0, mouthY + openH + 3.5, -halfW, mouthY);
        ctx.closePath();
        ctx.clip();

        ctx.fillStyle = '#381518';
        ctx.fillRect(-halfW - 4, mouthY - 8, halfW * 2 + 8, openH + 16);

        // Subtle natural upper teeth row
        ctx.fillStyle = '#EFECE7';
        ctx.beginPath();
        ctx.roundRect(-halfW * 0.72, mouthY - 1, halfW * 1.44, Math.min(4.8, openH * 0.45), 2);
        ctx.fill();

        // Natural tongue contour at bottom
        if (openH > 5) {
          ctx.fillStyle = '#9D5358';
          ctx.beginPath();
          ctx.ellipse(0, mouthY + openH + 1, halfW * 0.55, openH * 0.35, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Upper Lip (Natural Cupid's bow, non-bright realistic tone)
      ctx.fillStyle = '#B8726B';
      ctx.beginPath();
      ctx.moveTo(-halfW - 1, mouthY);
      ctx.quadraticCurveTo(-halfW * 0.4, mouthY - 5, -4, mouthY - 3.2);
      ctx.quadraticCurveTo(0, mouthY - 1.8, 4, mouthY - 3.2);
      ctx.quadraticCurveTo(halfW * 0.4, mouthY - 5, halfW + 1, mouthY);
      ctx.quadraticCurveTo(0, mouthY - (openH > 1.4 ? 1.5 : -1.5), -halfW - 1, mouthY);
      ctx.closePath();
      ctx.fill();

      // Lower Lip (moves down naturally with audio jaw aperture)
      const lowerLipY = mouthY + openH;
      ctx.fillStyle = '#C47D75';
      ctx.beginPath();
      ctx.moveTo(-halfW, mouthY + (openH > 1.4 ? 0.5 : 0));
      ctx.quadraticCurveTo(0, lowerLipY + 6.5, halfW, mouthY + (openH > 1.4 ? 0.5 : 0));
      ctx.quadraticCurveTo(0, lowerLipY + 1.5, -halfW, mouthY + (openH > 1.4 ? 0.5 : 0));
      ctx.closePath();
      ctx.fill();

      // Subtle lip center shadow when closed
      if (openH <= 1.4) {
        ctx.strokeStyle = 'rgba(110, 52, 48, 0.55)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-halfW + 1, mouthY + 0.5);
        ctx.quadraticCurveTo(0, mouthY + 2.8, halfW - 1, mouthY + 0.5);
        ctx.stroke();
      }

      // Natural chin highlight
      ctx.fillStyle = 'rgba(255, 232, 214, 0.14)';
      ctx.beginPath();
      ctx.ellipse(0, 74 + jawDrop * 0.78, 15, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [webrtcState]);

  const statusBadge =
    connectionStatus === 'error'
      ? { label: 'Connection Error', cls: 'bg-rose-500/25 border-rose-400/50 text-rose-100', dot: 'bg-rose-400' }
      : isSpeaking
      ? { label: 'AI Speaking', cls: 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100', dot: 'bg-emerald-400 animate-pulse' }
      : isProcessing
      ? { label: 'AI Processing', cls: 'bg-amber-500/25 border-amber-400/50 text-amber-100', dot: 'bg-amber-400 animate-pulse' }
      : isListening
      ? { label: 'Listening', cls: 'bg-sky-500/25 border-sky-400/50 text-sky-100', dot: 'bg-sky-400 animate-pulse' }
      : micActive
      ? { label: 'Microphone Active', cls: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-100', dot: 'bg-emerald-400' }
      : { label: 'Microphone Muted / Required', cls: 'bg-black/45 border-white/20 text-slate-200', dot: 'bg-slate-400' };

  return (
    <div className="relative rounded-2xl overflow-hidden bg-[#182032] border border-[#2C3652] shadow-xl min-h-[360px] sm:min-h-[420px] flex flex-col justify-between">
      {/* Top Status Overlay Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm border border-white/15 text-[11px] font-bold text-white">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>{interviewerName} • Engineering Interviewer</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#6540D7]/85 border border-white/15 text-[11px] font-bold text-white capitalize">
            {roundLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${statusBadge.cls}`}>
            <span className={`w-2 h-2 rounded-full ${statusBadge.dot}`} />
            {isSpeaking ? <Volume2 className="w-3.5 h-3.5" /> : isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{statusBadge.label}</span>
          </span>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/50 border border-white/15 text-[10.5px] font-semibold text-indigo-100">
            {webrtcState === 'connected' ? (
              <>
                <Wifi className="w-3 h-3 text-emerald-400" /> Live WebRTC Video
              </>
            ) : (
              <>
                <Radio className="w-3 h-3 text-emerald-400" /> Live Voice + Audio Lip-Sync
              </>
            )}
          </span>
        </div>
      </div>

      {/* Main Presenter Stage: External WebRTC Video OR 60fps Audio-Driven Corporate Canvas Presenter */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden">
        {webrtcState === 'connected' ? (
          <video ref={videoRef} autoPlay playsInline className="w-full h-full max-h-[380px] object-cover" />
        ) : (
          <canvas
            ref={canvasRef}
            width={720}
            height={420}
            className="w-full h-full max-h-[380px] object-cover block select-none"
          />
        )}

        {/* Live Microphone Audio Meter Pill inside bottom-left of video stage */}
        {micActive && (
          <div className="absolute bottom-3 left-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/15 text-white text-[10.5px] font-semibold">
            <Mic className={`w-3.5 h-3.5 ${micLevel > 10 ? 'text-emerald-400' : 'text-slate-300'}`} />
            <span>Mic Input</span>
            <div className="flex items-end gap-0.5 h-3">
              {[12, 26, 42, 60, 78].map((thresh, idx) => (
                <span
                  key={idx}
                  className={`w-1 rounded-full transition-all duration-75 ${
                    micLevel >= thresh ? 'bg-emerald-400' : 'bg-white/25'
                  }`}
                  style={{ height: `${5 + idx * 2}px` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Honest Provider Status Bar when external WebRTC video avatar isn't configured */}
      {!capabilities.configured && (
        <div className="relative z-20 mx-3 mb-2 px-3 py-1 rounded-xl bg-black/45 border border-white/15 text-[10.5px] text-slate-200 flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-sky-300 shrink-0" />
          <span>
            Gemini 3.8 Live voice streaming active. Corporate canvas presenter lip-sync is driven directly by AI audio waveform (add{' '}
            <code>HEYGEN_API_KEY</code> or <code>DID_API_KEY</code> in <code>.env</code> for external WebRTC photorealistic video).
          </span>
        </div>
      )}

      {webrtcError && (
        <div className="relative z-20 mx-3 mb-2 px-3 py-1 rounded-xl bg-rose-500/20 border border-rose-400/40 text-[11px] text-rose-100">
          WebRTC Avatar fallback: {webrtcError}
        </div>
      )}

      {/* Live Subtitles / Captions */}
      {showCaptions && (currentCaption || studentCaption) && (
        <div className="relative z-20 bg-black/80 backdrop-blur-md border-t border-white/10 px-4 py-2.5 text-center space-y-1">
          {currentCaption && (
            <p className="text-xs sm:text-sm font-medium text-white leading-snug max-w-3xl mx-auto">
              <span className="text-indigo-300 font-bold mr-1">Alex:</span>
              {currentCaption}
            </p>
          )}
          {studentCaption && (
            <p className="text-[11.5px] text-emerald-300 leading-snug max-w-3xl mx-auto">
              <span className="font-bold mr-1">You (hearing):</span>
              {studentCaption}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
