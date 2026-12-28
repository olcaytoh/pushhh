import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FIREBASE_APPLET_API_KEY: string = (() => {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8');
    const parsed = JSON.parse(raw);
    return typeof parsed?.apiKey === 'string' ? parsed.apiKey : '';
  } catch {
    return '';
  }
})();

const ADMIN_NOTIFY_EMAIL = (process.env.ADMIN_NOTIFY_EMAIL || 'olcaytoh@gmail.com').trim();
const ACCESS_EMAIL_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes per (uid, deviceId)
const accessEmailSentAtByKey = new Map<string, number>();
let hourlyAccessEmailCount = 0;
let hourlyAccessEmailWindowStart = Date.now();

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function verifyFirebaseIdTokenViaLookup(idToken: string): Promise<{
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
} | null> {
  if (!idToken || !FIREBASE_APPLET_API_KEY) return null;
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_APPLET_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return null;
    const data: any = await res.json();
    const user = Array.isArray(data?.users) ? data.users[0] : null;
    if (!user || !user.localId || !user.email) return null;
    return {
      uid: String(user.localId),
      email: String(user.email).trim().toLowerCase(),
      displayName: String(user.displayName || 'Kullanıcı').trim().slice(0, 100),
      emailVerified: Boolean(user.emailVerified),
    };
  } catch {
    return null;
  }
}

async function sendAccessRequestNotificationEmail(params: {
  requesterEmail: string;
  requesterName: string;
  deviceId: string;
  deviceLabel: string;
  note: string;
  appOrigin: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const shortCode = `CHZ-${params.deviceId.replace(/^dev_/i, '').toUpperCase().slice(0, 6)}`;
  const subject = `[Giriş İzni Talebi] ${params.requesterName} (${params.requesterEmail}) - ${shortCode}`;
  const safeOrigin = /^https?:\/\/[a-zA-Z0-9._:-]+$/.test(params.appOrigin)
    ? params.appOrigin
    : '';

  const textBody = [
    'Siteye Google hesabı ile giriş izni talebi geldi:',
    '',
    `Ad Soyad: ${params.requesterName}`,
    `Gmail Hesabı: ${params.requesterEmail}`,
    `Cihaz: ${params.deviceLabel}`,
    `Cihaz Kodu: ${shortCode} (${params.deviceId})`,
    params.note ? `Kullanıcı Notu: ${params.note}` : '',
    '',
    'Bu hesabı sadece bu cihaz için onaylamak veya reddetmek için sitede olcaytoh@gmail.com hesabınızla Google Bulut menüsündeki "Giriş İzinleri" panelini açabilirsiniz.',
    safeOrigin ? `Site Adresi: ${safeOrigin}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:20px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:14px;color:#0f172a;">
      <h2 style="margin:0 0 12px;color:#1d4ed8;">Yeni Google Giriş İzni Talebi</h2>
      <p style="margin:0 0 14px;font-size:14px;line-height:1.5;">
        Bir kullanıcı aşağıdaki Google hesabı ve cihaz için siteye giriş izni istedi:
      </p>
      <table style="width:100%;border-collapse:collapse;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;font-size:14px;">
        <tr><td style="padding:8px 12px;font-weight:bold;color:#475569;border-bottom:1px solid #e2e8f0;">Ad Soyad</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;">${escapeHtml(params.requesterName)}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:bold;color:#475569;border-bottom:1px solid #e2e8f0;">Gmail Hesabı</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(params.requesterEmail)}</strong></td></tr>
        <tr><td style="padding:8px 12px;font-weight:bold;color:#475569;border-bottom:1px solid #e2e8f0;">Cihaz</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;">${escapeHtml(params.deviceLabel)}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:bold;color:#475569;border-bottom:1px solid #e2e8f0;">Cihaz Kodu</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;"><code>${escapeHtml(shortCode)}</code></td></tr>
        ${params.note ? `<tr><td style="padding:8px 12px;font-weight:bold;color:#475569;">Not</td><td style="padding:8px 12px;">${escapeHtml(params.note)}</td></tr>` : ''}
      </table>
      <p style="margin:14px 0 0;font-size:13px;color:#334155;line-height:1.5;">
        Onay verirseniz bu hesap <strong>yalnızca bu cihazdan</strong> Google ile giriş yapabilecektir. Onaylamak veya reddetmek için sitede <strong>olcaytoh@gmail.com</strong> ile giriş yapıp Google Bulut menüsündeki <strong>Giriş İzinleri</strong> bölümünü açın.
      </p>
      ${safeOrigin ? `<p style="margin:14px 0 0;"><a href="${escapeHtml(safeOrigin)}" style="display:inline-block;padding:10px 16px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;font-size:13px;">Siteyi Aç ve Onayla</a></p>` : ''}
    </div>
  `;

  // Option 1: Resend API (if RESEND_API_KEY is configured)
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    const fromAddr = (process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev').trim();
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddr,
        to: [ADMIN_NOTIFY_EMAIL],
        reply_to: params.requesterEmail,
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });
    if (res.ok) {
      return { sent: true };
    }
    return { sent: false, reason: 'resend_error' };
  }

  // Option 2: Standard SMTP (e.g. Gmail App Password via SMTP_USER + SMTP_PASS)
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  if (smtpUser && smtpPass) {
    const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
    const port = Number(process.env.SMTP_PORT || 465);
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
    await transporter.sendMail({
      from: `"Giriş İzni Sistemi" <${smtpUser}>`,
      to: ADMIN_NOTIFY_EMAIL,
      replyTo: params.requesterEmail,
      subject,
      text: textBody,
      html: htmlBody,
    });
    return { sent: true };
  }

  return { sent: false, reason: 'email_not_configured' };
}

const IS_PROD = process.env.NODE_ENV === 'production';
const PORT = IS_PROD ? Number(process.env.PORT || 3000) : 3000;

type VoicePersona = 'kadin' | 'erkek';
type SpeechLang = 'tr' | 'en';
type SpeechKind = 'hece' | 'kelime' | 'cumle' | 'harf';

const EDGE_VOICE_MAP: Record<SpeechLang, Record<VoicePersona, string>> = {
  tr: {
    kadin: 'tr-TR-EmelNeural',
    erkek: 'tr-TR-AhmetNeural',
  },
  en: {
    kadin: 'en-US-JennyNeural',
    erkek: 'en-US-GuyNeural',
  },
};

const CACHE_DIR = path.join(__dirname, '.tts-cache');
const CUSTOM_AUDIO_ROOT = path.join(__dirname, 'public', 'sesler');
const MEMORY_CACHE_LIMIT = 800;
const memoryCache = new Map<string, { buffer: Buffer; mimeType: string }>();
const inFlightMap = new Map<string, Promise<{ buffer: Buffer; mimeType: string }>>();

function ensureCacheDir() {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
  } catch {
    // ignore cache dir creation errors
  }
}

function toSafeAudioSlug(text: string): string {
  const lower = text
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/[.!?,;:'"()[\]{}]/g, '')
    .replace(/\s+/g, '_');
  // Strict allowlist: Turkish + ASCII letters, digits, underscore, hyphen (prevents path traversal)
  return lower.replace(/[^a-z0-9çğıöşü_-]/g, '').slice(0, 64);
}

function findCustomLocalAudio(
  lang: SpeechLang,
  voice: VoicePersona,
  text: string
): { buffer: Buffer; mimeType: string } | null {
  const slug = toSafeAudioSlug(text);
  if (!slug) return null;

  // Priority: 1) Teacher custom override in public/sesler/{lang}/{slug}.mp3
  //           2) Voice-specific static pack in public/sesler/{lang}/{voice}/{slug}.mp3
  const searchDirs = [
    path.join(CUSTOM_AUDIO_ROOT, lang),
    path.join(CUSTOM_AUDIO_ROOT, lang, voice),
  ];

  const candidates: Array<{ ext: string; mime: string }> = [
    { ext: '.mp3', mime: 'audio/mpeg' },
    { ext: '.wav', mime: 'audio/wav' },
    { ext: '.ogg', mime: 'audio/ogg' },
  ];

  for (const dir of searchDirs) {
    const resolvedDir = path.resolve(dir);
    for (const { ext, mime } of candidates) {
      const filePath = path.join(dir, `${slug}${ext}`);
      const resolved = path.resolve(filePath);
      if (!resolved.startsWith(resolvedDir + path.sep)) continue;
      try {
        if (fs.existsSync(resolved)) {
          const buf = fs.readFileSync(resolved);
          if (buf.length > 100) {
            return { buffer: buf, mimeType: mime };
          }
        }
      } catch {
        // ignore read errors
      }
    }
  }
  return null;
}

function inferSpeechKind(text: string, rawKind: string | null): SpeechKind {
  if (rawKind === 'hece' || rawKind === 'kelime' || rawKind === 'cumle' || rawKind === 'harf') {
    return rawKind;
  }
  const trimmed = text.trim();
  if (trimmed.length === 1) return 'harf';
  if (trimmed.includes(' ') || /[.!?]/.test(trimmed)) return 'cumle';
  if (trimmed.length <= 3) return 'hece';
  return 'kelime';
}

function setMemoryCache(key: string, value: { buffer: Buffer; mimeType: string }) {
  if (memoryCache.size >= MEMORY_CACHE_LIMIT) {
    const oldest = memoryCache.keys().next().value;
    if (oldest) memoryCache.delete(oldest);
  }
  memoryCache.set(key, value);
}

function isSingleSyllableTurkish(word: string): boolean {
  if (word.includes(' ')) return false;
  const vowels = word.toLocaleLowerCase('tr-TR').match(/[aeıioöuü]/g);
  return (vowels ? vowels.length : 0) <= 1;
}

function isClosedSingleSyllableTurkish(word: string): boolean {
  if (!word || word.includes(' ')) return false;
  const clean = word.trim().toLocaleLowerCase('tr-TR').replace(/[.,!?]+$/, '');
  const vowels = clean.match(/[aeıioöuü]/g);
  if ((vowels ? vowels.length : 0) !== 1) return false;
  if (clean.length < 2 || clean.length > 4) return false;
  return /[bcçdfgğhjklmnprsştvyz]$/.test(clean);
}

const VALID_EDGE_RATE_RE = /^(x-slow|slow|medium|fast|[+-]\d{1,2}%)$/;
const VALID_EDGE_PITCH_RE = /^(x-low|low|medium|high|x-high|[+-]\d{1,2}Hz)$/;

function sanitizeEdgeRate(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  return VALID_EDGE_RATE_RE.test(trimmed) ? trimmed : undefined;
}

function sanitizeEdgePitch(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  return VALID_EDGE_PITCH_RE.test(trimmed) ? trimmed : undefined;
}

const EDGE_TR_PHONETIC_OVERRIDES: Record<string, string> = {
  aş: 'aaş',
  os: 'oos',
  me: 'meğ',
  mo: 'moğ',
  to: 'toğ',
  co: 'coğ',
  civ: 'ciiv',
  saj: 'saaj',
  vuz: 'vuuz',
  vuç: 'vuuç',
  elli: 'el li',
  elle: 'el le',
};

const GOOGLE_TR_ACCURACY_OVERRIDES = new Set<string>([
  'dü',
  'ja',
  'je',
  'ji',
  'jı',
  'jo',
  'jö',
  'ju',
  'jü',
]);

// AhmetNeural çift 'll' ünsüzünü tek 'l' ('eli', 'ele') gibi yuttuğu için erkek seste Google Türkçe TTS kullan
const GOOGLE_TR_ERKEK_OVERRIDES = new Set<string>(['elli', 'elle']);

function pickNeuralProsody(
  text: string,
  lang: SpeechLang,
  kind: SpeechKind,
  voice: VoicePersona,
  override?: { rate?: string; pitch?: string }
): { rate: string; pitch: string } {
  const clean = text.trim();
  const isClosedShort = lang === 'tr' && isClosedSingleSyllableTurkish(clean);
  const isShortSingle = lang === 'tr' && !clean.includes(' ') && (clean.length <= 4 || isSingleSyllableTurkish(clean));

  let rate: string;
  let pitch: string;

  if (voice === 'erkek') {
    if (isClosedShort) {
      rate = 'slow';
      pitch = '+4Hz';
    } else if (isShortSingle || kind === 'hece' || kind === 'harf') {
      rate = '-4%';
      pitch = '+2Hz';
    } else {
      rate = '-3%';
      pitch = '+2Hz';
    }
  } else {
    // Kadın öğretmen (EmelNeural): 'can', 'çay', 'iç' gibi kısa kapalı heceleri 'x-slow' ve +12Hz ile sıcak ve vurgulu oku
    if (isClosedShort) {
      rate = 'x-slow';
      pitch = '+12Hz';
    } else if (isShortSingle || kind === 'hece' || kind === 'harf') {
      rate = '-6%';
      pitch = '+11Hz';
    } else if (kind === 'kelime') {
      rate = '-3%';
      pitch = '+10Hz';
    } else {
      rate = '-2%';
      pitch = '+9Hz';
    }
  }

  return {
    rate: override?.rate || rate,
    pitch: override?.pitch || pitch,
  };
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function prepareTtsInput(
  text: string,
  lang: SpeechLang,
  _voice: VoicePersona,
  kind: SpeechKind
): string {
  let clean = text.trim();
  if (lang === 'tr') {
    const lower = clean.toLocaleLowerCase('tr-TR');
    if (EDGE_TR_PHONETIC_OVERRIDES[lower]) {
      return `${EDGE_TR_PHONETIC_OVERRIDES[lower]},`;
    }
    if (!clean.includes(' ') && clean.length <= 3) {
      // Prevent uppercase 1-3 letter Turkish syllables (e.g. "AL", "EL", "İK") from being spelled out as acronyms ("a-le", "i-ke")
      clean = lower;
    }
    // Prevent Edge Neural Turkish abbreviation expander from misreading word-ending periods
    // (e.g. "al." -> "a-le-ve", "bak." -> "bakınız") while keeping natural sentence pause & intonation
    clean = clean.replace(/([a-zA-ZçğıöşüÇĞİÖŞÜ]+)\.(?=\s|$)/g, '$1 .');

    // Soft trailing comma on standalone 1-syllable Turkish words/syllables ("can", "çay", "iç", "al")
    // gives warm slightly elongated teacher intonation and prevents clipped endings or extra vowels ("cana", "a-a")
    const isShortSingle = !clean.includes(' ') && (clean.length <= 4 || isSingleSyllableTurkish(clean));
    if ((kind === 'hece' || isShortSingle) && !/[.,!?]$/.test(clean)) {
      clean = `${clean},`;
    }
  }
  return clean;
}

// Persistent pooled Edge Neural clients per voice to avoid per-request cold WebSocket handshakes
const edgeClientPool = new Map<string, Promise<MsEdgeTTS>>();

function evictEdgeClient(edgeVoice: string) {
  const existing = edgeClientPool.get(edgeVoice);
  edgeClientPool.delete(edgeVoice);
  if (existing) {
    existing
      .then((client) => {
        try {
          client.close();
        } catch {
          // ignore close errors
        }
      })
      .catch(() => {
        // ignore
      });
  }
}

function getPooledEdgeClient(edgeVoice: string): Promise<MsEdgeTTS> {
  const existing = edgeClientPool.get(edgeVoice);
  if (existing) return existing;

  const initPromise = (async () => {
    const tts = new MsEdgeTTS({ connectionTimeoutMs: 7000, synthesisTimeoutMs: 9000 });
    await Promise.race([
      tts.setMetadata(edgeVoice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Edge TTS metadata timeout')), 7500)
      ),
    ]);
    return tts;
  })();

  edgeClientPool.set(edgeVoice, initPromise);
  initPromise.catch(() => {
    if (edgeClientPool.get(edgeVoice) === initPromise) {
      edgeClientPool.delete(edgeVoice);
    }
  });
  return initPromise;
}

async function synthesizeWithEdgeNeural(
  text: string,
  lang: SpeechLang,
  voice: VoicePersona,
  kind: SpeechKind,
  prosodyOverride?: { rate?: string; pitch?: string }
): Promise<{ buffer: Buffer; mimeType: string }> {
  const edgeVoice = EDGE_VOICE_MAP[lang]?.[voice] || EDGE_VOICE_MAP.tr.kadin;
  const prosody = pickNeuralProsody(text, lang, kind, voice, prosodyOverride);
  const prepared = escapeXml(prepareTtsInput(text, lang, voice, kind));

  const runOnce = async (): Promise<Buffer> => {
    const tts = await getPooledEdgeClient(edgeVoice);
    const { audioStream } = tts.toStream(prepared, prosody);
    const chunks: Buffer[] = [];
    const streamPromise = (async () => {
      for await (const chunk of audioStream) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      return Buffer.concat(chunks);
    })();

    const buf = (await Promise.race([
      streamPromise,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Edge TTS stream timeout')), 8500)
      ),
    ])) as Buffer;

    if (buf.length < 200) {
      throw new Error('Edge TTS returned empty audio');
    }
    return buf;
  };

  let lastErr: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const buffer = await runOnce();
      return { buffer, mimeType: 'audio/mpeg' };
    } catch (err) {
      lastErr = err;
      evictEdgeClient(edgeVoice);
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 150));
      }
    }
  }
  throw lastErr || new Error('Edge Neural TTS failed');
}

async function synthesizeWithTranslateFallback(
  text: string,
  lang: SpeechLang
): Promise<{ buffer: Buffer; mimeType: string }> {
  const tl = lang === 'en' ? 'en' : 'tr';
  const clean =
    lang === 'tr' && !text.trim().includes(' ') && text.trim().length <= 3
      ? text.trim().toLocaleLowerCase('tr-TR')
      : text.trim();
  const encoded = encodeURIComponent(clean);
  const endpoints = [
    `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${tl}&q=${encoded}`,
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encoded}`,
  ];
  for (const url of endpoints) {
    try {
      const upstream = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        },
      });
      if (upstream.ok) {
        const ab = await upstream.arrayBuffer();
        if (ab.byteLength > 200) {
          return { buffer: Buffer.from(ab), mimeType: 'audio/mpeg' };
        }
      }
    } catch {
      // try next endpoint
    }
  }
  throw new Error('Fallback TTS unavailable');
}

const OPENAI_MARIN_INSTRUCTIONS_TR: Record<SpeechKind, string> = {
  harf:
    'Dil: Standart İstanbul Türkçesi. Konuşmacı: İlkokul 1. sınıf öğrencilerine okuma yazma öğreten çok sıcakkanlı, güleryüzlü, sevecen bir Türk kadın sınıf öğretmeni. Görev: Verilen tek Türkçe harf sesini net, yumuşak ve yabancı aksan olmadan oku.',
  hece:
    'Dil: Standart İstanbul Türkçesi. Konuşmacı: İlkokul 1. sınıf öğrencilerine okuma yazma öğreten çok sıcakkanlı, güleryüzlü, sevecen bir Türk kadın sınıf öğretmeni. Görev: Verilen Türkçe heceyi tek seferde, hecelemeden, net, tane tane ve sıcak bir tonla oku. Yabancı aksan kullanma.',
  kelime:
    'Dil: Standart İstanbul Türkçesi. Konuşmacı: İlkokul 1. sınıf öğrencilerine okuma yazma öğreten çok sıcakkanlı, güleryüzlü, sevecen bir Türk kadın sınıf öğretmeni. Görev: Verilen Türkçe kelimeyi doğal, sıcak, hafif vurgulu ve sonunu yutmadan net oku; çift ünsüzleri ("elli", "elle", "anne") belirgin telaffuz et. Yabancı aksan kullanma.',
  cumle:
    'Dil: Standart İstanbul Türkçesi. Konuşmacı: İlkokul 1. sınıf öğrencilerine okuma yazma öğreten çok sıcakkanlı, güleryüzlü, sevecen bir Türk kadın sınıf öğretmeni. Görev: Verilen Türkçe cümleyi güleryüzlü, akıcı, çocukların kolayca takip edeceği net bir sınıf temposuyla oku.',
};

async function synthesizeWithOpenAiMarin(
  text: string,
  lang: SpeechLang,
  kind: SpeechKind
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const apiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (!apiKey) return null;

  const instructions =
    lang === 'en'
      ? 'Accent/Affect: Warm, friendly, cheerful elementary school English teacher. Pacing: Clear and slightly unhurried.'
      : OPENAI_MARIN_INSTRUCTIONS_TR[kind];

  const res = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini-tts',
      voice: 'marin',
      input: text.trim(),
      instructions,
      response_format: 'mp3',
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI TTS HTTP ${res.status}`);
  }
  const ab = await res.arrayBuffer();
  const buffer = Buffer.from(ab);
  if (buffer.length < 200) {
    throw new Error('OpenAI TTS returned empty audio');
  }
  return { buffer, mimeType: 'audio/mpeg' };
}

async function generateNaturalSpeech(
  text: string,
  lang: SpeechLang,
  voice: VoicePersona,
  kind: SpeechKind,
  prosodyOverride?: { rate?: string; pitch?: string }
): Promise<{ buffer: Buffer; mimeType: string; source: 'edge-neural' | 'fallback-tts' }> {
  // If OPENAI_API_KEY is configured on server, prefer OpenAI gpt-4o-mini-tts (marin female voice)
  if ((process.env.OPENAI_API_KEY || '').trim()) {
    try {
      const marin = await synthesizeWithOpenAiMarin(text, lang, kind);
      if (marin) {
        return { ...marin, source: 'edge-neural' };
      }
    } catch (err) {
      console.warn('[TTS] OpenAI Marin failed, falling back to Edge Neural:', (err as Error)?.message);
    }
  }

  // Edge Neural's Turkish acoustic model misreads bare j-onset syllables ("je"->"de"), "dü"->"de ü", and Ahmet drops double-l in "elli"/"elle"
  const lowerTr = text.trim().toLocaleLowerCase('tr-TR');
  if (
    lang === 'tr' &&
    (GOOGLE_TR_ACCURACY_OVERRIDES.has(lowerTr) ||
      (voice === 'erkek' && GOOGLE_TR_ERKEK_OVERRIDES.has(lowerTr)))
  ) {
    try {
      const accurate = await synthesizeWithTranslateFallback(lowerTr, 'tr');
      return { ...accurate, source: 'edge-neural' };
    } catch {
      // fall through to Edge Neural
    }
  }
  try {
    const res = await synthesizeWithEdgeNeural(text, lang, voice, kind, prosodyOverride);
    return { ...res, source: 'edge-neural' };
  } catch (err) {
    console.warn('[TTS] Edge Neural temporarily failed, using emergency fallback:', (err as Error)?.message);
    const fallback = await synthesizeWithTranslateFallback(text, lang);
    return { ...fallback, source: 'fallback-tts' };
  }
}

async function createServer() {
  ensureCacheDir();
  const app = express();

  // Preserve Firebase Auth Google Sign-In popup <-> opener communication in Chrome
  app.use((_req, res, next) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
  });

  // WebP fallback for missing PNG/JPG assets in public/
  app.use((req, _res, next) => {
    const cleanUrl = (req.url || '').split('?')[0];
    if (/\.(png|jpe?g)$/i.test(cleanUrl)) {
      const localPath = path.join(__dirname, 'public', cleanUrl);
      if (!fs.existsSync(localPath)) {
        const webpUrl = cleanUrl.replace(/\.(png|jpe?g)$/i, '.webp');
        const localWebp = path.join(__dirname, 'public', webpUrl);
        if (fs.existsSync(localWebp)) {
          req.url = webpUrl;
        }
      }
    }
    next();
  });

  // Preserve existing video upload endpoint
  app.post('/api/upload-sivi-video', (req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => {
      try {
        const buffer = Buffer.concat(chunks);
        const targetDir = path.join(__dirname, 'public', 'sivi_oyunu');
        if (!fs.existsSync(targetDir)) {
          fs.mkdirSync(targetDir, { recursive: true });
        }
        const targetPath = path.join(targetDir, 'standart_olmayan_sivi_olcme.mp4');
        fs.writeFileSync(targetPath, buffer);
        res.status(200).json({ success: true, path: '/sivi_oyunu/standart_olmayan_sivi_olcme.mp4' });
      } catch (err: any) {
        res.status(500).json({ error: err?.message || 'Upload failed' });
      }
    });
  });

  // Authenticated device access request email notification -> olcaytoh@gmail.com
  app.post('/api/access-request/notify', express.json({ limit: '16kb' }), async (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '');
      if (!authHeader.startsWith('Bearer ')) {
        res.status(401).json({ sent: false, reason: 'unauthorized' });
        return;
      }
      const idToken = authHeader.slice(7).trim();
      const verified = await verifyFirebaseIdTokenViaLookup(idToken);
      if (!verified || !verified.emailVerified) {
        res.status(401).json({ sent: false, reason: 'invalid_token' });
        return;
      }

      const rawDeviceId = typeof req.body?.deviceId === 'string' ? req.body.deviceId.trim() : '';
      if (!/^[a-zA-Z0-9_-]{6,64}$/.test(rawDeviceId)) {
        res.status(400).json({ sent: false, reason: 'invalid_device' });
        return;
      }

      const deviceLabel =
        typeof req.body?.deviceLabel === 'string'
          ? req.body.deviceLabel.trim().slice(0, 80)
          : 'Tarayıcı';
      const note =
        typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 280) : '';
      const appOrigin =
        typeof req.body?.appOrigin === 'string' ? req.body.appOrigin.trim().slice(0, 120) : '';

      const now = Date.now();
      if (now - hourlyAccessEmailWindowStart > 3600000) {
        hourlyAccessEmailWindowStart = now;
        hourlyAccessEmailCount = 0;
      }
      if (hourlyAccessEmailCount >= 25) {
        res.status(429).json({ sent: false, reason: 'rate_limited' });
        return;
      }

      const rateKey = `${verified.uid}__${rawDeviceId}`;
      const lastSentAt = accessEmailSentAtByKey.get(rateKey) || 0;
      if (now - lastSentAt < ACCESS_EMAIL_COOLDOWN_MS) {
        res.status(200).json({ sent: false, reason: 'cooldown' });
        return;
      }

      const result = await sendAccessRequestNotificationEmail({
        requesterEmail: verified.email,
        requesterName: verified.displayName,
        deviceId: rawDeviceId,
        deviceLabel,
        note,
        appOrigin,
      });

      if (result.sent) {
        accessEmailSentAtByKey.set(rateKey, now);
        hourlyAccessEmailCount += 1;
      }

      res.status(200).json(result);
    } catch (err: any) {
      console.warn('[AccessRequestNotify] email dispatch error:', err?.message || 'unknown');
      res.status(200).json({ sent: false, reason: 'send_failed' });
    }
  });

  // Lightweight TTS readiness endpoint
  app.get('/api/tts/status', (_req, res) => {
    res.json({
      naturalVoiceAvailable: true,
      engine: 'neural-free',
      voices: [
        { id: 'kadin', label: 'Kadın Öğretmen (Emel)' },
        { id: 'erkek', label: 'Erkek Öğretmen (Ahmet)' },
      ],
    });
  });

  // Free Unlimited Natural Turkish & English TTS endpoint:
  // 1) Custom MP3/WAV Pack -> 2) RAM/Disk Cache -> 3) Edge Neural (Emel/Ahmet) -> 4) Emergency Translate MP3 Safety Net (never persisted)
  app.get('/api/tts', async (req, res) => {
    try {
      const rawQuery = typeof req.query.q === 'string' ? req.query.q : '';
      const text = rawQuery.trim().slice(0, 300);
      if (!text) {
        res.status(400).json({ error: 'Missing q parameter' });
        return;
      }

      const lang: SpeechLang = req.query.lang === 'en' ? 'en' : 'tr';
      const voice: VoicePersona = req.query.voice === 'erkek' ? 'erkek' : 'kadin';
      const kind = inferSpeechKind(text, typeof req.query.kind === 'string' ? req.query.kind : null);
      const requestedRate = sanitizeEdgeRate(req.query.prosodyRate);
      const requestedPitch = sanitizeEdgePitch(req.query.prosodyPitch);
      const hasCustomProsody = req.query.customProsody === '1' && Boolean(requestedRate || requestedPitch);
      const resolvedProsody = pickNeuralProsody(text, lang, kind, voice, {
        rate: requestedRate,
        pitch: requestedPitch,
      });

      // 1) Option 2: Check custom/static MP3/WAV pack in public/sesler/{lang}/ (skip if caller requested custom prosody)
      if (!hasCustomProsody) {
        const customAudio = findCustomLocalAudio(lang, voice, text);
        if (customAudio) {
          res.setHeader('Content-Type', customAudio.mimeType);
          res.setHeader('Content-Length', String(customAudio.buffer.length));
          res.setHeader('Cache-Control', 'public, max-age=86400');
          res.setHeader('X-TTS-Source', 'custom-pack');
          res.status(200).end(customAudio.buffer);
          return;
        }
      }

      const normalizedKeyText =
        lang === 'tr' && !text.includes(' ') && text.length <= 3
          ? text.toLocaleLowerCase('tr-TR')
          : text;

      // 2) Deterministic cache key (RAM -> Disk) — v8 adds elli/elle double-L fix + x-slow short-word prosody
      const cacheKey = crypto
        .createHash('sha256')
        .update(
          `v8-edge|${lang}|${voice}|${kind}|${resolvedProsody.rate}|${resolvedProsody.pitch}|${normalizedKeyText}`
        )
        .digest('hex');

      const memHit = memoryCache.get(cacheKey);
      if (memHit) {
        res.setHeader('Content-Type', memHit.mimeType);
        res.setHeader('Content-Length', String(memHit.buffer.length));
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.setHeader('X-TTS-Source', 'memory-cache');
        res.status(200).end(memHit.buffer);
        return;
      }

      const diskPath = path.join(CACHE_DIR, `${cacheKey}.mp3`);
      if (fs.existsSync(diskPath)) {
        try {
          const diskBuf = fs.readFileSync(diskPath);
          if (diskBuf.length > 100) {
            const entry = { buffer: diskBuf, mimeType: 'audio/mpeg' };
            setMemoryCache(cacheKey, entry);
            res.setHeader('Content-Type', entry.mimeType);
            res.setHeader('Content-Length', String(entry.buffer.length));
            res.setHeader('Cache-Control', 'public, max-age=86400');
            res.setHeader('X-TTS-Source', 'disk-cache');
            res.status(200).end(entry.buffer);
            return;
          }
        } catch {
          // fall through to regenerate
        }
      }

      // 3) Deduplicate concurrent identical TTS requests
      let pending = inFlightMap.get(cacheKey);
      let resolvedSource: 'edge-neural' | 'fallback-tts' = 'edge-neural';
      if (!pending) {
        pending = generateNaturalSpeech(text, lang, voice, kind, resolvedProsody)
          .then((result) => {
            resolvedSource = result.source;
            if (result.source === 'edge-neural') {
              setMemoryCache(cacheKey, { buffer: result.buffer, mimeType: result.mimeType });
              fs.writeFile(diskPath, result.buffer, () => {});
            }
            return { buffer: result.buffer, mimeType: result.mimeType };
          })
          .finally(() => {
            inFlightMap.delete(cacheKey);
          });
        inFlightMap.set(cacheKey, pending);
      }

      const generated = await pending;

      res.setHeader('Content-Type', generated.mimeType);
      res.setHeader('Content-Length', String(generated.buffer.length));
      res.setHeader(
        'Cache-Control',
        resolvedSource === 'edge-neural' ? 'public, max-age=86400' : 'no-store'
      );
      res.setHeader('X-TTS-Source', resolvedSource);
      res.status(200).end(generated.buffer);
    } catch (err: any) {
      res.status(502).json({
        error: err?.message || 'Speech synthesis unavailable',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
