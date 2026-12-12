import { jsPDF } from 'jspdf';
import type { ScanRecord } from '../types.ts';

export function formatScanDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function buildPlainTextReport(scan: ScanRecord): string {
  const lines: string[] = [
    'JOBSHIELD AI — RECRUITMENT THREAT ASSESSMENT REPORT',
    '====================================================',
    `Scan ID: ${scan.id}`,
    `Analyzed At: ${formatScanDate(scan.createdAt)}`,
    `Message Channel: ${scan.sourceType}`,
    `Risk Score: ${scan.riskScore} / 100`,
    `Risk Category: ${scan.riskCategory}`,
    '',
    'AI EXPLANATION',
    '--------------',
    scan.explanation,
    '',
    'DETECTED RED FLAGS',
    '------------------',
    ...(scan.redFlags.length > 0
      ? scan.redFlags.map((flag, idx) => `${idx + 1}. ${flag}`)
      : ['None detected in submitted message.']),
    '',
    'SUSPICIOUS KEYWORDS',
    '-------------------',
    scan.suspiciousKeywords.length > 0
      ? scan.suspiciousKeywords.join(', ')
      : 'None flagged.',
    '',
    'SAFETY RECOMMENDATIONS',
    '----------------------',
    ...scan.recommendations.map((rec, idx) => `${idx + 1}. ${rec}`),
    '',
    'VERIFICATION NOTICE',
    '-------------------',
    scan.uncertaintyNote ||
      'AI assessment evaluates message patterns only and cannot independently confirm employer authenticity.',
    '',
    'SUBMITTED MESSAGE EXCERPT',
    '-------------------------',
    scan.messageText,
  ];

  return lines.join('\n');
}

export function downloadScanPdf(scan: ScanRecord): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 52;
    }
  };

  // Header band
  doc.setFillColor(11, 18, 33);
  doc.rect(0, 0, pageWidth, 86, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('JobShield AI', margin, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text('Recruitment Fraud & Threat Assessment Report', margin, 56);
  doc.text(`Generated: ${formatScanDate(scan.createdAt)}`, pageWidth - margin, 56, {
    align: 'right',
  });

  y = 114;

  // Risk summary row
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, maxWidth, 64, 6, 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(`Risk Category: ${scan.riskCategory}`, margin + 16, y + 25);
  doc.text(`Channel: ${scan.sourceType}`, margin + 16, y + 45);

  doc.setFontSize(18);
  if (scan.riskCategory === 'High Risk') {
    doc.setTextColor(220, 38, 38);
  } else if (scan.riskCategory === 'Medium Risk') {
    doc.setTextColor(217, 119, 6);
  } else {
    doc.setTextColor(22, 163, 74);
  }
  doc.text(`${scan.riskScore} / 100`, pageWidth - margin - 16, y + 38, {
    align: 'right',
  });

  y += 88;

  const writeSectionTitle = (title: string) => {
    ensureSpace(32);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 64, 175);
    doc.text(title, margin, y);
    y += 16;
  };

  const writeParagraph = (text: string, color: [number, number, number] = [30, 41, 59]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(16);
      doc.text(line, margin, y);
      y += 14;
    }
    y += 8;
  };

  writeSectionTitle('AI Explanation');
  writeParagraph(scan.explanation);

  writeSectionTitle('Detected Red Flags');
  if (scan.redFlags.length === 0) {
    writeParagraph('No overt scam patterns were identified in the submitted text.');
  } else {
    for (const flag of scan.redFlags) {
      writeParagraph(`• ${flag}`);
    }
  }

  writeSectionTitle('Suspicious Keywords');
  writeParagraph(
    scan.suspiciousKeywords.length > 0
      ? scan.suspiciousKeywords.join('  |  ')
      : 'None flagged.'
  );

  writeSectionTitle('Safety Recommendations');
  for (let i = 0; i < scan.recommendations.length; i++) {
    writeParagraph(`${i + 1}. ${scan.recommendations[i]}`);
  }

  writeSectionTitle('Verification & Uncertainty Notice');
  writeParagraph(
    scan.uncertaintyNote ||
      'This report evaluates textual patterns only and cannot independently verify recruiter or employer identity.',
    [71, 85, 105]
  );

  writeSectionTitle('Submitted Message');
  writeParagraph(scan.messageText.slice(0, 2500), [71, 85, 105]);

  const shortId = scan.id.slice(0, 8);
  doc.save(`jobshield-report-${shortId}.pdf`);
}
