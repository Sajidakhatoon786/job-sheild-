import crypto from 'node:crypto';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { deleteScanById, getStats, insertScan, listScans } from './server/db.ts';
import {
  analyzeJobMessage,
  GeminiServiceError,
  isGeminiKeyConfigured,
} from './server/gemini.ts';
import type { ScanRecord, SourceType } from './src/types.ts';

dotenv.config();

const ALLOWED_SOURCE_TYPES: SourceType[] = [
  'Job Offer',
  'Email',
  'WhatsApp / Chat',
  'Recruiter Message',
];

const MIN_MESSAGE_LENGTH = 20;
const MAX_MESSAGE_LENGTH = 12000;

function makePreview(text: string): string {
  const singleLine = text.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= 120) return singleLine;
  return `${singleLine.slice(0, 117)}...`;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  // Enforce strict payload size limits to prevent oversized request abuse
  app.use(express.json({ limit: '32kb' }));

  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err) {
      res.status(400).json({
        error: 'Invalid JSON request payload.',
        errorCode: 'INVALID_JSON',
      });
      return;
    }
    if (typeof err === 'object' && err !== null && 'type' in err && (err as { type: string }).type === 'entity.too.large') {
      res.status(413).json({
        error: 'Submitted text exceeds the 32KB request size limit.',
        errorCode: 'PAYLOAD_TOO_LARGE',
      });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: isGeminiKeyConfigured(),
    });
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      const body = req.body as { message?: unknown; sourceType?: unknown };

      if (typeof body?.message !== 'string') {
        res.status(400).json({
          error: 'Please provide a text message to analyze.',
          errorCode: 'VALIDATION_ERROR',
        });
        return;
      }

      const trimmedMessage = body.message.trim();

      if (trimmedMessage.length < MIN_MESSAGE_LENGTH) {
        res.status(400).json({
          error: `Please paste at least ${MIN_MESSAGE_LENGTH} characters so the AI has enough context to evaluate.`,
          errorCode: 'MESSAGE_TOO_SHORT',
        });
        return;
      }

      if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
        res.status(400).json({
          error: `Message exceeds the maximum allowed length of ${MAX_MESSAGE_LENGTH.toLocaleString()} characters.`,
          errorCode: 'MESSAGE_TOO_LONG',
        });
        return;
      }

      const sourceType: SourceType =
        typeof body.sourceType === 'string' &&
        ALLOWED_SOURCE_TYPES.includes(body.sourceType as SourceType)
          ? (body.sourceType as SourceType)
          : 'Job Offer';

      const analysis = await analyzeJobMessage(trimmedMessage, sourceType);

      const scan: ScanRecord = {
        id: crypto.randomUUID(),
        messageText: trimmedMessage,
        messagePreview: makePreview(trimmedMessage),
        sourceType,
        riskScore: analysis.risk_score,
        riskCategory: analysis.risk_category,
        redFlags: analysis.red_flags,
        suspiciousKeywords: analysis.suspicious_keywords,
        explanation: analysis.explanation,
        recommendations: analysis.recommendations,
        uncertaintyNote: analysis.uncertainty_note,
        createdAt: new Date().toISOString(),
      };

      insertScan(scan);

      res.status(201).json({ scan });
    } catch (error) {
      if (error instanceof GeminiServiceError) {
        res.status(error.statusCode).json({
          error: error.message,
          errorCode: error.errorCode,
          help: error.help,
        });
        return;
      }

      console.error('Analyze endpoint error:', error);
      res.status(500).json({
        error: 'An unexpected server error occurred while analyzing the message.',
        errorCode: 'INTERNAL_ERROR',
      });
    }
  });

  app.get('/api/history', (req, res) => {
    try {
      const category =
        typeof req.query.category === 'string' ? req.query.category : undefined;
      const search =
        typeof req.query.search === 'string' ? req.query.search : undefined;

      const scans = listScans(category, search);
      const stats = getStats();

      res.json({ scans, stats });
    } catch (error) {
      console.error('History endpoint error:', error);
      res.status(500).json({
        error: 'Failed to retrieve scan history from SQLite.',
        errorCode: 'DB_READ_ERROR',
      });
    }
  });

  app.delete('/api/history/:id', (req, res) => {
    try {
      const { id } = req.params;
      if (!id || !/^[0-9a-fA-F-]{8,64}$/.test(id)) {
        res.status(400).json({
          error: 'Invalid scan identifier.',
          errorCode: 'INVALID_ID',
        });
        return;
      }

      const deleted = deleteScanById(id);
      if (!deleted) {
        res.status(404).json({
          error: 'Scan record not found.',
          errorCode: 'NOT_FOUND',
        });
        return;
      }

      res.json({ deleted: true, id });
    } catch (error) {
      console.error('Delete history endpoint error:', error);
      res.status(500).json({
        error: 'Failed to delete scan record.',
        errorCode: 'DB_DELETE_ERROR',
      });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`JobShield AI server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start JobShield AI server:', err);
  process.exit(1);
});
