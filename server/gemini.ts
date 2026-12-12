import { GoogleGenAI, Type } from '@google/genai';
import type { RiskCategory, SourceType } from '../src/types.ts';

export interface GeminiAnalysisOutput {
  risk_score: number;
  risk_category: RiskCategory;
  red_flags: string[];
  suspicious_keywords: string[];
  explanation: string;
  recommendations: string[];
  uncertainty_note: string;
}

export class GeminiServiceError extends Error {
  statusCode: number;
  errorCode: string;
  help: string;

  constructor(
    message: string,
    statusCode: number,
    errorCode: string,
    help: string
  ) {
    super(message);
    this.name = 'GeminiServiceError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.help = help;
  }
}

const SYSTEM_INSTRUCTION = `You are JobShield AI, a specialized recruitment fraud and employment cybersecurity analyst.
Your task is to evaluate job descriptions, recruiter emails, WhatsApp/Telegram messages, and employment offers for signs of fraud, phishing, advance-fee scams, identity theft, or task-scam patterns.

CRITICAL ANALYSIS RULES:
1. Evaluate the ENTIRE context holistically. Do NOT treat high salaries, remote work, or work-from-home offers as automatically fraudulent. Legitimate senior roles, tech positions, and remote companies frequently offer competitive pay and flexible arrangements.
2. Look for genuine fraud indicators and behavioral combinations such as:
   - Advance-fee requests (registration fees, training deposits, laptop/equipment purchase before reimbursement, visa processing fees, crypto/gift card deposits).
   - Off-platform or unverified communication pressure (rushing interviews solely on Telegram, WhatsApp, or Signal; refusing video/verified corporate calls).
   - Domain and identity mismatches (free webmail like @gmail.com / @outlook.com claiming to represent a Fortune 500 HR department; lookalike typosquatted domains).
   - Premature sensitive data collection (asking for SSN, Aadhaar, passport scans, bank routing numbers, or OTPs prior to a verified offer).
   - Task scams / pay-per-click / fake check scams (guaranteed daily payouts for liking posts, completing app reviews, or cashing a check to buy supplies).
   - Unrealistic urgency, skipped interviews ("you are hired immediately without an interview"), or vague job duties paired with extraordinary pay.
3. Explain WHY the message is risky or benign. Reference concrete phrases, structural clues, and patterns from the submitted text rather than giving generic boilerplate.
4. Clearly communicate uncertainty. Never state that a company, recruiter, or offer is "100% verified" or "confirmed legitimate" unless independent external verification exists (which you do not have from pasted text alone). Use calibrated phrasing such as "No overt scam indicators were found in the text, though you should still verify the sender's official domain."
5. Keep risk_score strictly between 0 and 100:
   - 0 to 34 -> "Low Risk"
   - 35 to 69 -> "Medium Risk"
   - 70 to 100 -> "High Risk"
6. Return clean, well-structured JSON matching the response schema.`;

export function isGeminiKeyConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return false;
  if (key === 'MY_GEMINI_API_KEY' || key === 'YOUR_GEMINI_API_KEY_HERE') {
    return false;
  }
  return true;
}

function normalizeCategory(score: number, rawCategory?: string): RiskCategory {
  if (score >= 70) return 'High Risk';
  if (score >= 35) return 'Medium Risk';
  if (rawCategory === 'High Risk' || rawCategory === 'Medium Risk' || rawCategory === 'Low Risk') {
    return rawCategory;
  }
  return 'Low Risk';
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function analyzeJobMessage(
  message: string,
  sourceType: SourceType
): Promise<GeminiAnalysisOutput> {
  if (!isGeminiKeyConfigured()) {
    throw new GeminiServiceError(
      'Gemini API key is not configured on the server.',
      503,
      'MISSING_API_KEY',
      'Set GEMINI_API_KEY in Settings > Secrets (in AI Studio) or in your local backend .env file, then restart the server.'
    );
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const prompt = `Analyze the following recruitment message submitted as "${sourceType}".

--- BEGIN SUBMITTED MESSAGE ---
${message}
--- END SUBMITTED MESSAGE ---

Provide a thorough, balanced cybersecurity fraud assessment with:
- risk_score (integer 0-100)
- risk_category ("Low Risk", "Medium Risk", or "High Risk")
- red_flags (concise list of specific suspicious patterns observed, or empty array if none)
- suspicious_keywords (exact words/phrases from the message that raise concern, or empty array if none)
- explanation (clear 3-5 sentence explanation of why this score was assigned based on the full context)
- recommendations (3-5 concrete, practical next steps for the user)
- uncertainty_note (1-2 sentences reminding the user what cannot be verified from text alone)`;

  let lastError: unknown = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              risk_score: {
                type: Type.INTEGER,
                description: 'Fraud likelihood score from 0 (safe patterns) to 100 (clear scam patterns).',
              },
              risk_category: {
                type: Type.STRING,
                description: 'Must be one of: "Low Risk", "Medium Risk", "High Risk".',
              },
              red_flags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Specific behavioral or linguistic red flags found in the message.',
              },
              suspicious_keywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exact words or short phrases extracted from the message that indicate risk.',
              },
              explanation: {
                type: Type.STRING,
                description: 'Detailed explanation of why the message is suspicious or appears benign, considering full context.',
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Practical safety recommendations for verifying or responding to this offer.',
              },
              uncertainty_note: {
                type: Type.STRING,
                description: 'Explicit statement about verification limits when analyzing text without external proof.',
              },
            },
            required: [
              'risk_score',
              'risk_category',
              'red_flags',
              'suspicious_keywords',
              'explanation',
              'recommendations',
              'uncertainty_note',
            ],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        throw new Error('Empty response returned by Gemini API.');
      }

      const parsed = JSON.parse(rawText) as Partial<GeminiAnalysisOutput>;
      const boundedScore = Math.max(
        0,
        Math.min(100, Math.round(Number(parsed.risk_score ?? 50)))
      );

      const category = normalizeCategory(boundedScore, parsed.risk_category);

      return {
        risk_score: boundedScore,
        risk_category: category,
        red_flags: Array.isArray(parsed.red_flags)
          ? parsed.red_flags.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          : [],
        suspicious_keywords: Array.isArray(parsed.suspicious_keywords)
          ? parsed.suspicious_keywords.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          : [],
        explanation:
          typeof parsed.explanation === 'string' && parsed.explanation.trim().length > 0
            ? parsed.explanation.trim()
            : 'Analysis completed, but no detailed narrative was provided.',
        recommendations: Array.isArray(parsed.recommendations)
          ? parsed.recommendations.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          : [
              'Verify the company domain independently via an official search engine.',
              'Never pay upfront fees or share sensitive banking/ID details before formal onboarding.',
            ],
        uncertainty_note:
          typeof parsed.uncertainty_note === 'string' && parsed.uncertainty_note.trim().length > 0
            ? parsed.uncertainty_note.trim()
            : 'Text analysis alone cannot confirm the identity of a recruiter or company without independent domain and directory verification.',
      };
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);

      if (
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('401') ||
        msg.includes('403')
      ) {
        throw new GeminiServiceError(
          'Your Gemini API key was rejected or lacks permission.',
          403,
          'INVALID_API_KEY',
          'Check that your GEMINI_API_KEY is valid in Settings > Secrets or your local .env file.'
        );
      }

      if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
        if (attempt === 0) {
          await sleep(800);
          continue;
        }
        throw new GeminiServiceError(
          'Gemini API rate limit or quota has been reached.',
          429,
          'QUOTA_EXCEEDED',
          'Wait a moment and try again, or verify your Gemini API billing/quota settings.'
        );
      }

      if (attempt === 0) {
        await sleep(500);
        continue;
      }
    }
  }

  const fallbackMessage =
    lastError instanceof Error ? lastError.message : 'Unexpected error communicating with Gemini API.';

  throw new GeminiServiceError(
    `AI analysis failed: ${fallbackMessage}`,
    502,
    'UPSTREAM_AI_ERROR',
    'Verify your internet connection and Gemini API key configuration, then try again.'
  );
}
