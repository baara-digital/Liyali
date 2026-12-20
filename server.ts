import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  buildTtsCacheKey,
  formatTtsStylePrompt,
  getLruEntry,
  isValidArabicSpeechText,
  normalizeArabicSpeechText,
  setLruEntry,
} from './src/utils/audioCacheLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Audio generation requires v1beta (SDK 3.0+ defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SERVER_CACHE_MAX_ITEMS = 300;
const serverAudioCache = new Map<string, Buffer>();
const inFlightRequests = new Map<string, Promise<Buffer>>();

function isRetryableStatus(err: unknown): boolean {
  const status = (err as { status?: number; statusCode?: number })?.status ??
    (err as { statusCode?: number })?.statusCode;
  if (status === 429) {
    return false;
  }
  if (status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = String((err as { message?: string })?.message ?? '');
  if (/RESOURCE_EXHAUSTED|quota|rate limit/i.test(msg)) {
    return false;
  }
  return /ETIMEDOUT|ECONNRESET|EAI_AGAIN|fetch failed|overloaded|unavailable/i.test(msg);
}

function getHttpStatus(err: unknown): number {
  const rawStatus =
    (err as { status?: number; statusCode?: number })?.status ??
    (err as { statusCode?: number })?.statusCode;
  if (typeof rawStatus === 'number' && rawStatus >= 400 && rawStatus <= 599) {
    return rawStatus;
  }
  const msg = String((err as { message?: string })?.message ?? '');
  if (/API_KEY_INVALID|invalid.*key/i.test(msg)) return 401;
  if (/PERMISSION_DENIED/i.test(msg)) return 403;
  if (/RESOURCE_EXHAUSTED|quota|rate limit/i.test(msg)) return 429;
  if (/NOT_FOUND/i.test(msg)) return 404;
  return 502;
}

function formatErrorMessage(err: unknown): string {
  const status = getHttpStatus(err);
  if (status === 401 || status === 403) {
    return "La clé API Gemini n'est pas valide ou n'a pas l'autorisation nécessaire.";
  }
  if (status === 429) {
    return 'Limite de requêtes audio atteinte. Réessaie dans quelques instants.';
  }
  const msg = (err as { message?: string })?.message;
  if (typeof msg === 'string' && msg.trim().length > 0 && msg.length < 220) {
    return msg.trim();
  }
  return 'Impossible de générer la prononciation audio arabe.';
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateArabicWav(text: string, slow: boolean): Promise<Buffer> {
  const stylePrompt = formatTtsStylePrompt(text, slow);
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await Promise.race([
        audioAi.interactions.create({
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'text',
              text,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: stylePrompt,
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              {
                language: 'ar-SA',
                voice: 'Kore',
              },
            ],
          },
          store: false,
        }),
        new Promise<never>((_, reject) => {
          setTimeout(() => {
            const timeoutErr = new Error('Délai dépassé lors de la génération audio.');
            (timeoutErr as { status?: number }).status = 504;
            reject(timeoutErr);
          }, 15000);
        }),
      ]);

      const audio = interaction.output_audio;
      if (!audio?.data) {
        throw new Error('Aucun audio retourné par le service TTS.');
      }

      // Unary Gemini 3.8 TTS returns a complete WAV file (RIFF header, 24kHz mono 16-bit).
      return Buffer.from(audio.data, 'base64');
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts && isRetryableStatus(err)) {
        await sleep(350 * attempt);
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post(['/api/tts', '/Liyali/api/tts'], async (req, res) => {
    const rawText = req.body?.text;
    const slow = Boolean(req.body?.slow);

    if (!isValidArabicSpeechText(rawText)) {
      res.status(400).json({
        error: 'Texte arabe invalide ou trop long (max 240 caractères).',
        code: 'INVALID_TEXT',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Service audio non configuré sur le serveur.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const text = normalizeArabicSpeechText(rawText);
    const cacheKey = buildTtsCacheKey(text, slow);

    const cached = getLruEntry(serverAudioCache, cacheKey);
    if (cached) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
      res.setHeader('X-Audio-Cache', 'HIT');
      res.send(cached);
      return;
    }

    try {
      let pending = inFlightRequests.get(cacheKey);
      if (!pending) {
        pending = generateArabicWav(text, slow).then((buf) => {
          setLruEntry(serverAudioCache, cacheKey, buf, SERVER_CACHE_MAX_ITEMS);
          return buf;
        });
        inFlightRequests.set(cacheKey, pending);
        pending.finally(() => {
          if (inFlightRequests.get(cacheKey) === pending) {
            inFlightRequests.delete(cacheKey);
          }
        });
      }

      const wavBuffer = await pending;
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
      res.setHeader('X-Audio-Cache', 'MISS');
      res.send(wavBuffer);
    } catch (err) {
      const status = getHttpStatus(err);
      console.error('[TTS]', status, (err as { message?: string })?.message ?? err);
      res.status(status).json({
        error: formatErrorMessage(err),
        code: status === 429 ? 'RATE_LIMITED' : 'TTS_FAILED',
      });
    }
  });

  app.use((req, res, next) => {
    if (req.path === '/sw.js' || req.path === '/Liyali/sw.js') {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Service-Worker-Allowed', req.path.startsWith('/Liyali/') ? '/Liyali/' : '/');
    } else if (req.path === '/manifest.json' || req.path === '/Liyali/manifest.json') {
      res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    }
    next();
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.get('/', (_req, res) => {
      res.redirect(302, '/Liyali/');
    });
    app.use('/Liyali', express.static(distDir));
    app.get(['/Liyali', '/Liyali/*'], (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output missing. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Layali server listening on http://localhost:${PORT} (${IS_PROD ? 'prod' : 'dev'})`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
