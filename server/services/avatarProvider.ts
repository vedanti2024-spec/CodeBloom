export type AvatarProviderName = 'heygen' | 'did';

export interface AvatarCapabilities {
  configured: boolean;
  provider: AvatarProviderName | null;
  providerLabel: string;
  missingEnv: string[];
  setupInstructions: string[];
}

export class AvatarConfigurationError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 503) {
    super(message);
    this.name = 'AvatarConfigurationError';
    this.statusCode = statusCode;
  }
}

export function getAvatarCapabilities(): AvatarCapabilities {
  const heygenKey = (process.env.HEYGEN_API_KEY || '').trim();
  const didKey = (process.env.DID_API_KEY || '').trim();

  if (heygenKey) {
    return {
      configured: true,
      provider: 'heygen',
      providerLabel: 'HeyGen Streaming Avatar (WebRTC)',
      missingEnv: [],
      setupInstructions: [],
    };
  }

  if (didKey) {
    return {
      configured: true,
      provider: 'did',
      providerLabel: 'D-ID Real-Time Presenter Stream (WebRTC)',
      missingEnv: [],
      setupInstructions: [],
    };
  }

  return {
    configured: false,
    provider: null,
    providerLabel: 'Interactive Studio Presenter (Local Voice + Lip-Sync)',
    missingEnv: ['HEYGEN_API_KEY', 'HEYGEN_AVATAR_ID'],
    setupInstructions: [
      'Create an account with HeyGen (https://app.heygen.com) and generate a Streaming Avatar API key, OR configure D-ID Streaming API credentials.',
      'Add HEYGEN_API_KEY=<your_key> and optional HEYGEN_AVATAR_ID=<avatar_id> (or DID_API_KEY and DID_SOURCE_URL) to your server .env file.',
      'Restart the CodeBloom backend server. The Interview Room will automatically upgrade from Studio Presenter Mode to live WebRTC video avatar streaming.',
    ],
  };
}

function getHeygenKey(): string {
  const key = (process.env.HEYGEN_API_KEY || '').trim();
  if (!key) {
    throw new AvatarConfigurationError(
      'External live streaming video avatar is not configured. Set HEYGEN_API_KEY in server .env to enable real-time WebRTC human avatar video.',
      503
    );
  }
  return key;
}

export async function createAvatarStreamingSession(): Promise<{
  provider: AvatarProviderName;
  externalSessionId: string;
  sdpOffer: RTCSessionDescriptionInit | { type: string; sdp: string };
  iceServers: unknown[];
  didSessionId?: string;
}> {
  const heygenKey = (process.env.HEYGEN_API_KEY || '').trim();
  const didKey = (process.env.DID_API_KEY || '').trim();

  if (heygenKey) {
    const avatarId = (process.env.HEYGEN_AVATAR_ID || 'Wayne_20240711').trim();
    const voiceId = (process.env.HEYGEN_VOICE_ID || '').trim();
    const resp = await fetch('https://api.heygen.com/v1/streaming.new', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': heygenKey,
      },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        quality: 'medium',
        avatar_name: avatarId,
        ...(voiceId ? { voice: { voice_id: voiceId } } : {}),
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new AvatarConfigurationError(`HeyGen streaming.new failed (${resp.status}): ${errText.slice(0, 200)}`, 502);
    }

    const json = (await resp.json()) as {
      data?: { session_id?: string; sdp?: { type: string; sdp: string }; ice_servers2?: unknown[]; ice_servers?: unknown[] };
    };
    const sessionId = json.data?.session_id;
    const sdpOffer = json.data?.sdp;
    if (!sessionId || !sdpOffer) {
      throw new AvatarConfigurationError('HeyGen returned incomplete WebRTC session offer.', 502);
    }

    return {
      provider: 'heygen',
      externalSessionId: sessionId,
      sdpOffer,
      iceServers: json.data?.ice_servers2 || json.data?.ice_servers || [{ urls: 'stun:stun.l.google.com:19302' }],
    };
  }

  if (didKey) {
    const sourceUrl = (process.env.DID_SOURCE_URL || 'https://create-images-results.d-id.com/DefaultPresenters/Noelle_f/image.jpeg').trim();
    const resp = await fetch('https://api.d-id.com/talks/streams', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${didKey}`,
      },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ source_url: sourceUrl }),
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new AvatarConfigurationError(`D-ID talks/streams failed (${resp.status}): ${errText.slice(0, 200)}`, 502);
    }

    const json = (await resp.json()) as {
      id?: string;
      session_id?: string;
      offer?: { type: string; sdp: string };
      ice_servers?: unknown[];
    };
    if (!json.id || !json.offer) {
      throw new AvatarConfigurationError('D-ID returned incomplete WebRTC offer.', 502);
    }

    return {
      provider: 'did',
      externalSessionId: json.id,
      didSessionId: json.session_id,
      sdpOffer: json.offer,
      iceServers: json.ice_servers || [{ urls: 'stun:stun.l.google.com:19302' }],
    };
  }

  throw new AvatarConfigurationError(
    'External live video avatar requires HEYGEN_API_KEY or DID_API_KEY in server .env.',
    503
  );
}

export async function startAvatarStreamingSession(params: {
  provider: AvatarProviderName;
  externalSessionId: string;
  sdpAnswer: unknown;
  didSessionId?: string;
}): Promise<void> {
  if (params.provider === 'heygen') {
    const key = getHeygenKey();
    const resp = await fetch('https://api.heygen.com/v1/streaming.start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Key': key },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        session_id: params.externalSessionId,
        sdp: params.sdpAnswer,
      }),
    });
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new AvatarConfigurationError(`HeyGen streaming.start failed (${resp.status}): ${errText.slice(0, 180)}`, 502);
    }
    return;
  }

  const didKey = (process.env.DID_API_KEY || '').trim();
  if (!didKey) throw new AvatarConfigurationError('D-ID API key missing.', 503);
  const resp = await fetch(`https://api.d-id.com/talks/streams/${encodeURIComponent(params.externalSessionId)}/sdp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${didKey}` },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ answer: params.sdpAnswer, session_id: params.didSessionId }),
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new AvatarConfigurationError(`D-ID sdp start failed (${resp.status}): ${errText.slice(0, 180)}`, 502);
  }
}

export async function sendAvatarIceCandidate(params: {
  provider: AvatarProviderName;
  externalSessionId: string;
  candidate: unknown;
  didSessionId?: string;
}): Promise<void> {
  if (params.provider === 'heygen') {
    const key = getHeygenKey();
    await fetch('https://api.heygen.com/v1/streaming.ice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Key': key },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        session_id: params.externalSessionId,
        candidate: params.candidate,
      }),
    });
    return;
  }

  const didKey = (process.env.DID_API_KEY || '').trim();
  if (!didKey) return;
  const cand = params.candidate as { candidate?: string; sdpMid?: string; sdpMLineIndex?: number } | null;
  await fetch(`https://api.d-id.com/talks/streams/${encodeURIComponent(params.externalSessionId)}/ice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${didKey}` },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      candidate: cand?.candidate,
      sdpMid: cand?.sdpMid,
      sdpMLineIndex: cand?.sdpMLineIndex,
      session_id: params.didSessionId,
    }),
  });
}

export async function speakAvatarText(params: {
  provider: AvatarProviderName;
  externalSessionId: string;
  text: string;
  didSessionId?: string;
}): Promise<void> {
  if (params.provider === 'heygen') {
    const key = getHeygenKey();
    const resp = await fetch('https://api.heygen.com/v1/streaming.task', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Key': key },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        session_id: params.externalSessionId,
        text: params.text,
        task_type: 'repeat',
      }),
    });
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new AvatarConfigurationError(`HeyGen streaming.task failed (${resp.status}): ${errText.slice(0, 180)}`, 502);
    }
    return;
  }

  const didKey = (process.env.DID_API_KEY || '').trim();
  if (!didKey) throw new AvatarConfigurationError('D-ID API key missing.', 503);
  const resp = await fetch(`https://api.d-id.com/talks/streams/${encodeURIComponent(params.externalSessionId)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${didKey}` },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      script: { type: 'text', input: params.text },
      session_id: params.didSessionId,
    }),
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new AvatarConfigurationError(`D-ID speak failed (${resp.status}): ${errText.slice(0, 180)}`, 502);
  }
}

export async function stopAvatarStreamingSession(params: {
  provider: AvatarProviderName;
  externalSessionId: string;
  didSessionId?: string;
}): Promise<void> {
  if (params.provider === 'heygen') {
    const key = (process.env.HEYGEN_API_KEY || '').trim();
    if (!key) return;
    await fetch('https://api.heygen.com/v1/streaming.stop', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Key': key },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ session_id: params.externalSessionId }),
    }).catch(() => {});
    return;
  }

  const didKey = (process.env.DID_API_KEY || '').trim();
  if (!didKey) return;
  await fetch(`https://api.d-id.com/talks/streams/${encodeURIComponent(params.externalSessionId)}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${didKey}` },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({ session_id: params.didSessionId }),
  }).catch(() => {});
}
