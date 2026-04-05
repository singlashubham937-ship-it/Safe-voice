const PDFDocument = require('pdfkit');

function generatePDF(session, report, attachments, res) {
  const doc = new PDFDocument({ margin: 60, size: 'A4', bufferPages: true });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="SafeVoice_Report_${session.id.slice(0, 8)}.pdf"`);
  doc.pipe(res);

  const colors = {
    primary: '#2D6A4F',
    accent: '#52B788',
    light: '#D8F3DC',
    dark: '#1B4332',
    text: '#1A1A2E',
    muted: '#6B7280',
    warning: '#D97706',
  };

  // Header
  doc.rect(0, 0, doc.page.width, 100).fill(colors.dark);
  doc.fillColor('white').fontSize(22).font('Helvetica-Bold').text('SafeVoice', 60, 28);
  doc.fontSize(10).font('Helvetica').fillColor('#B7E4C7').text('Trauma Narrative Documentation System', 60, 56);
  doc.fillColor('white').fontSize(9).text(`CONFIDENTIAL — Report generated: ${new Date().toLocaleString()}`, 60, 72);

  doc.moveDown(2.5);

  // Title
  doc.fillColor(colors.dark).fontSize(18).font('Helvetica-Bold').text(session.title || 'Untitled Session');
  doc.moveDown(0.3);
  doc.fillColor(colors.muted).fontSize(9).font('Helvetica').text(`Session ID: ${session.id}   |   Created: ${new Date(session.created_at).toLocaleDateString()}   |   Status: ${session.status?.toUpperCase()}`);

  doc.moveDown(1);
  doc.moveTo(60, doc.y).lineTo(540, doc.y).strokeColor(colors.accent).lineWidth(1.5).stroke();
  doc.moveDown(1);

  // Confidence Badge
  const conf = report.confidenceOverall ?? 0;
  const badgeColor = conf >= 0.7 ? colors.primary : conf >= 0.4 ? colors.warning : '#DC2626';
  doc.roundedRect(60, doc.y, 180, 36, 6).fill(badgeColor);
  doc.fillColor('white').fontSize(10).font('Helvetica-Bold').text('Overall Confidence', 72, doc.y - 30);
  doc.fontSize(16).text(`${Math.round(conf * 100)}%`, 72, doc.y - 15);
  doc.moveDown(2);

  // Summary
  sectionHeader(doc, 'Executive Summary', colors);
  doc.fillColor(colors.text).fontSize(10).font('Helvetica').text(report.summary || 'No summary available.', { align: 'justify' });
  doc.moveDown(1.2);

  // Timeline
  if (report.timeline && report.timeline.length > 0) {
    sectionHeader(doc, 'Timeline of Events', colors);
    report.timeline.forEach((evt, i) => {
      const confPct = Math.round((evt.confidence || 0) * 100);
      doc.fillColor(colors.dark).fontSize(10).font('Helvetica-Bold').text(`${i + 1}. ${evt.date}${evt.time ? ' · ' + evt.time : ''}`, { continued: false });
      if (evt.location) {
        doc.fillColor(colors.muted).fontSize(9).font('Helvetica').text(`📍 ${evt.location}`);
      }
      doc.fillColor(colors.text).fontSize(10).text(evt.description, { indent: 12 });
      doc.fillColor(confColor(confPct)).fontSize(8).text(`Confidence: ${confPct}%`, { indent: 12 });
      doc.moveDown(0.6);
    });
    doc.moveDown(0.5);
  }

  // Key Details
  if (report.keyDetails) {
    sectionHeader(doc, 'Key Details', colors);
    const kd = report.keyDetails;
    tableRow(doc, 'Timeframe', kd.timeframe || 'Unknown', colors);
    tableRow(doc, 'People Involved', (kd.people || []).join(', ') || 'None identified', colors);
    tableRow(doc, 'Locations', (kd.places || []).join(', ') || 'None identified', colors);
    tableRow(doc, 'Reported Date', kd.reportedDate || 'Not specified', colors);
    doc.moveDown(1);
  }

  // Emotions
  if (report.emotions && report.emotions.length > 0) {
    sectionHeader(doc, 'Emotional Profile', colors);
    report.emotions.forEach((e) => {
      const intensityColor = e.intensity === 'high' ? '#DC2626' : e.intensity === 'medium' ? colors.warning : colors.muted;
      doc.fillColor(intensityColor).fontSize(10).font('Helvetica-Bold').text(`${e.label}`, { continued: true });
      doc.fillColor(colors.muted).font('Helvetica').fontSize(9).text(`  [${e.intensity}]  —  ${e.context || ''}`);
    });
    doc.moveDown(1);
  }

  // Evidence Needs
  if (report.evidenceNeeds && report.evidenceNeeds.length > 0) {
    sectionHeader(doc, 'Suggested Evidence', colors);
    report.evidenceNeeds.forEach((e) => {
      doc.fillColor(colors.text).fontSize(10).font('Helvetica').text(`• ${e}`);
    });
    doc.moveDown(1);
  }

  // Legal Assessment (IPC / BNS)
  if (report.legalAssessment && report.legalAssessment.length > 0) {
    sectionHeader(doc, 'Applicable Legal Sections (IPC / BNS)', colors);
    report.legalAssessment.forEach((l, i) => {
      doc.fillColor(colors.dark).fontSize(10).font('Helvetica-Bold').text(`${i + 1}. ${l.law}`);
      doc.fillColor(colors.text).fontSize(9).font('Helvetica').text(`   Crime: ${l.crime}`, { indent: 12 });
      doc.fillColor(colors.muted).fontSize(9).text(`   Punishment: ${l.punishment}`, { indent: 12 });
      doc.moveDown(0.4);
    });
    doc.moveDown(0.5);
  }

  // Inconsistencies
  if (report.inconsistencies && report.inconsistencies.length > 0) {
    sectionHeader(doc, 'Notes & Inconsistencies', colors);
    report.inconsistencies.forEach((note) => {
      doc.fillColor(colors.warning).fontSize(10).font('Helvetica').text(`⚠ ${note}`);
    });
    doc.moveDown(1);
  }

  // Attachments
  if (attachments && attachments.length > 0) {
    sectionHeader(doc, 'Tagged Evidence Attachments', colors);
    attachments.forEach((att) => {
      doc.fillColor(colors.text).fontSize(10).font('Helvetica').text(`📎 ${att.original_name}  (${att.tag})  —  ${formatBytes(att.size)}`);
    });
    doc.moveDown(1);
  }

  // Raw Narrative
  if (session.raw_narrative) {
    sectionHeader(doc, 'Original Narrative (Verbatim)', colors);
    doc.fillColor(colors.muted).fontSize(9).font('Helvetica').text(session.raw_narrative, { align: 'justify' });
    doc.moveDown(1);
  }

  // Anonymized Narrative
  if (report.anonymizedNarrative && report.anonymizedNarrative !== session.raw_narrative) {
    sectionHeader(doc, 'Anonymized Narrative', colors);
    doc.fillColor(colors.text).fontSize(9).font('Helvetica').text(report.anonymizedNarrative, { align: 'justify' });
    doc.moveDown(1);
  }

  // Footer
  const pageRange = doc.bufferedPageRange();
  for (let i = pageRange.start; i < pageRange.start + pageRange.count; i++) {
    doc.switchToPage(i);
    doc.fillColor(colors.muted).fontSize(8).text(
      'This document is confidential. Generated by SafeVoice — Trauma Narrative Documentation System.',
      60, doc.page.height - 40, { align: 'center', width: doc.page.width - 120 }
    );
  }

  doc.end();
}

function sectionHeader(doc, title, colors) {
  doc.fillColor(colors.primary).fontSize(12).font('Helvetica-Bold').text(title.toUpperCase());
  doc.moveTo(60, doc.y + 2).lineTo(540, doc.y + 2).strokeColor(colors.accent).lineWidth(0.75).stroke();
  doc.moveDown(0.6);
}

function tableRow(doc, label, value, colors) {
  doc.fillColor(colors.muted).fontSize(9).font('Helvetica-Bold').text(label + ':', { continued: true, width: 120 });
  doc.fillColor(colors.text).font('Helvetica').text('  ' + value);
}

function confColor(pct) {
  if (pct >= 70) return '#059669';
  if (pct >= 40) return '#D97706';
  return '#DC2626';
}

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

module.exports = { generatePDF };
