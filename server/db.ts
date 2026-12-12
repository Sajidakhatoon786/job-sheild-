import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { DashboardStats, RiskCategory, ScanRecord, SourceType } from '../src/types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'jobshield.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS scans (
    id TEXT PRIMARY KEY,
    message_text TEXT NOT NULL,
    message_preview TEXT NOT NULL,
    source_type TEXT NOT NULL DEFAULT 'Job Offer',
    risk_score INTEGER NOT NULL,
    risk_category TEXT NOT NULL,
    red_flags_json TEXT NOT NULL,
    suspicious_keywords_json TEXT NOT NULL,
    explanation TEXT NOT NULL,
    recommendations_json TEXT NOT NULL,
    uncertainty_note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_scans_created_at ON scans(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_scans_category ON scans(risk_category);
`);

interface ScanRow {
  id: string;
  message_text: string;
  message_preview: string;
  source_type: string;
  risk_score: number;
  risk_category: string;
  red_flags_json: string;
  suspicious_keywords_json: string;
  explanation: string;
  recommendations_json: string;
  uncertainty_note: string;
  created_at: string;
}

function safeParseArray(jsonText: string): string[] {
  try {
    const parsed = JSON.parse(jsonText);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
    return [];
  } catch {
    return [];
  }
}

function mapRow(row: ScanRow): ScanRecord {
  const category: RiskCategory =
    row.risk_category === 'High Risk' ||
    row.risk_category === 'Medium Risk' ||
    row.risk_category === 'Low Risk'
      ? row.risk_category
      : 'Medium Risk';

  const sourceType: SourceType =
    row.source_type === 'Job Offer' ||
    row.source_type === 'Email' ||
    row.source_type === 'WhatsApp / Chat' ||
    row.source_type === 'Recruiter Message'
      ? row.source_type
      : 'Job Offer';

  return {
    id: row.id,
    messageText: row.message_text,
    messagePreview: row.message_preview,
    sourceType,
    riskScore: row.risk_score,
    riskCategory: category,
    redFlags: safeParseArray(row.red_flags_json),
    suspiciousKeywords: safeParseArray(row.suspicious_keywords_json),
    explanation: row.explanation,
    recommendations: safeParseArray(row.recommendations_json),
    uncertaintyNote: row.uncertainty_note,
    createdAt: row.created_at,
  };
}

const insertStmt = db.prepare(`
  INSERT INTO scans (
    id,
    message_text,
    message_preview,
    source_type,
    risk_score,
    risk_category,
    red_flags_json,
    suspicious_keywords_json,
    explanation,
    recommendations_json,
    uncertainty_note,
    created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const selectAllStmt = db.prepare(`
  SELECT
    id,
    message_text,
    message_preview,
    source_type,
    risk_score,
    risk_category,
    red_flags_json,
    suspicious_keywords_json,
    explanation,
    recommendations_json,
    uncertainty_note,
    created_at
  FROM scans
  ORDER BY created_at DESC
  LIMIT 200
`);

const selectByCategoryStmt = db.prepare(`
  SELECT
    id,
    message_text,
    message_preview,
    source_type,
    risk_score,
    risk_category,
    red_flags_json,
    suspicious_keywords_json,
    explanation,
    recommendations_json,
    uncertainty_note,
    created_at
  FROM scans
  WHERE risk_category = ?
  ORDER BY created_at DESC
  LIMIT 200
`);

const selectByIdStmt = db.prepare(`
  SELECT
    id,
    message_text,
    message_preview,
    source_type,
    risk_score,
    risk_category,
    red_flags_json,
    suspicious_keywords_json,
    explanation,
    recommendations_json,
    uncertainty_note,
    created_at
  FROM scans
  WHERE id = ?
`);

const deleteByIdStmt = db.prepare(`DELETE FROM scans WHERE id = ?`);

const statsStmt = db.prepare(`
  SELECT
    COUNT(*) AS total_scans,
    COALESCE(SUM(CASE WHEN risk_category = 'High Risk' THEN 1 ELSE 0 END), 0) AS high_risk_count,
    COALESCE(SUM(CASE WHEN risk_category = 'Medium Risk' THEN 1 ELSE 0 END), 0) AS medium_risk_count,
    COALESCE(SUM(CASE WHEN risk_category = 'Low Risk' THEN 1 ELSE 0 END), 0) AS low_risk_count,
    COALESCE(ROUND(AVG(risk_score)), 0) AS avg_score
  FROM scans
`);

export function insertScan(record: ScanRecord): ScanRecord {
  insertStmt.run(
    record.id,
    record.messageText,
    record.messagePreview,
    record.sourceType,
    record.riskScore,
    record.riskCategory,
    JSON.stringify(record.redFlags),
    JSON.stringify(record.suspiciousKeywords),
    record.explanation,
    JSON.stringify(record.recommendations),
    record.uncertaintyNote,
    record.createdAt
  );
  return record;
}

export function listScans(category?: string, search?: string): ScanRecord[] {
  const rows =
    category && ['Low Risk', 'Medium Risk', 'High Risk'].includes(category)
      ? (selectByCategoryStmt.all(category) as unknown as ScanRow[])
      : (selectAllStmt.all() as unknown as ScanRow[]);

  const mapped = rows.map(mapRow);
  const query = search?.trim().toLowerCase();
  if (!query) {
    return mapped;
  }

  return mapped.filter((item) => {
    return (
      item.messageText.toLowerCase().includes(query) ||
      item.explanation.toLowerCase().includes(query) ||
      item.suspiciousKeywords.some((kw) => kw.toLowerCase().includes(query)) ||
      item.redFlags.some((flag) => flag.toLowerCase().includes(query))
    );
  });
}

export function getScanById(id: string): ScanRecord | null {
  const row = selectByIdStmt.get(id) as unknown as ScanRow | undefined;
  return row ? mapRow(row) : null;
}

export function deleteScanById(id: string): boolean {
  const result = deleteByIdStmt.run(id);
  return Number(result.changes) > 0;
}

export function getStats(): DashboardStats {
  const row = statsStmt.get() as unknown as {
    total_scans: number;
    high_risk_count: number;
    medium_risk_count: number;
    low_risk_count: number;
    avg_score: number;
  };

  return {
    totalScans: Number(row?.total_scans ?? 0),
    highRiskCount: Number(row?.high_risk_count ?? 0),
    mediumRiskCount: Number(row?.medium_risk_count ?? 0),
    lowRiskCount: Number(row?.low_risk_count ?? 0),
    averageRiskScore: Number(row?.avg_score ?? 0),
  };
}
