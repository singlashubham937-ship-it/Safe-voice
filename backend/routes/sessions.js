const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { analyzeNarrative } = require('../services/ai');
const { generatePDF } = require('../services/pdf');
const authMiddleware = require('../middleware/auth');

// ============================
// PUBLIC ROUTES (no auth needed)
// ============================

// GET /api/sessions/community - public survivor stories
router.get('/community', (req, res) => {
  try {
    const stories = db.prepare(`
      SELECT s.id, s.user_id, s.title, s.anonymized_narrative, s.created_at, s.updated_at,
             u.name as user_name, u.identifier as user_identifier
      FROM sessions s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.is_public = 1 AND s.anonymized_narrative IS NOT NULL
      ORDER BY s.updated_at DESC
    `).all();
    res.json(stories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sessions/community/:id - public survivor story by ID
router.get('/community/:id', (req, res) => {
  try {
    // ---- MOCK STORIES with full AI-style reports ----
    if (req.params.id === 'mock1') {
      return res.json({
        id: 'mock1', user_id: 'sys',
        title: 'Finding My Voice After 5 Years',
        raw_narrative: "For years I thought it was my fault. I worked in a corporate office where my manager would consistently belittle me in front of colleagues, take credit for my projects, and threaten to fire me if I complained. It started small — snide remarks, exclusion from meetings — but escalated to shouting, intimidation, and even blocking my promotion twice. HR dismissed my complaints saying it was a personality clash. After five years I finally documented everything and reported it to the labor board. Speaking out was the hardest but most freeing thing I have ever done. If you are reading this, do not give up.",
        is_public: 1, created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
        user_identifier: 'anonymous_survivor_1', user_name: 'Anonymous',
        structured_report: {
          summary: "The survivor endured five years of systematic workplace harassment by a direct manager in a corporate office environment.\n\nThe abuse began with subtle psychological manipulation — exclusion from meetings, public belittling, and credit theft — before escalating to direct threats, intimidation, and deliberate career sabotage including two blocked promotions.\n\nHR failed to act, dismissing formal complaints as personality clashes. The survivor ultimately compiled comprehensive documentation and filed a formal report with the labor board, marking a turning point in their recovery journey.",
          timeline: [
            { id: "evt_1", date: "2021", time: null, description: "Harassment began with subtle exclusion from team meetings, snide remarks about competence, and public belittling in front of colleagues.", location: "Corporate Office", confidence: 0.9 },
            { id: "evt_2", date: "2022", time: null, description: "Manager began taking credit for the survivor's projects and presenting their work as his own to upper management.", location: "Corporate Office", confidence: 0.95 },
            { id: "evt_3", date: "2023", time: null, description: "First promotion was deliberately blocked by the manager despite outstanding performance reviews from peers.", location: "Corporate Office - HR", confidence: 0.9 },
            { id: "evt_4", date: "2023", time: null, description: "Survivor filed first formal complaint with HR. The complaint was dismissed as a personality clash with no investigation.", location: "HR Department", confidence: 0.95 },
            { id: "evt_5", date: "2024", time: null, description: "Behavior escalated to shouting, direct intimidation, and threats of termination. Second promotion blocked.", location: "Manager Cabin", confidence: 0.92 },
            { id: "evt_6", date: "2026", time: null, description: "Survivor compiled all documentation — emails, messages, witness statements — and reported to the labor board.", location: "Labor Board Office", confidence: 0.99 }
          ],
          keyDetails: {
            people: ["Survivor (Reporting)", "Manager (Perpetrator)", "HR Department (Failed to act)", "Colleagues (Witnesses)"],
            places: ["Corporate Office", "HR Department", "Manager Cabin", "Labor Board Office"],
            timeframe: "2021 - 2026 (5 Years)",
            reportedDate: new Date().toISOString().split("T")[0]
          },
          emotions: [
            { label: "Self-blame", intensity: "high", context: "Years of internalized guilt for the harassment" },
            { label: "Fear", intensity: "high", context: "Threats of termination if complaints were made" },
            { label: "Empowerment", intensity: "high", context: "Finally documenting and reporting the abuse" },
            { label: "Relief", intensity: "medium", context: "After filing the labor board complaint" }
          ],
          evidenceNeeds: [
            "Email correspondence showing credit theft and exclusion from meetings",
            "Performance review records showing discrepancy between peer and manager ratings",
            "HR complaint records and their dismissal responses",
            "Witness statements from colleagues who observed the belittling",
            "Promotion denial records and justification documents"
          ],
          legalAssessment: [
            { law: "IPC Section 503 / BNS Section 351", crime: "Criminal Intimidation", punishment: "Imprisonment up to 2 years, or fine, or both." },
            { law: "IPC Section 506 / BNS Section 351(2)", crime: "Criminal Intimidation (Threat to cause harm)", punishment: "Imprisonment up to 7 years if threat is to cause death or grievous hurt." },
            { law: "Sexual Harassment of Women at Workplace Act, 2013", crime: "Workplace Harassment / Hostile Work Environment", punishment: "Employer liable for failing to constitute ICC; fine up to 50,000 INR." },
            { law: "IPC Section 499-500 / BNS Section 356", crime: "Defamation (Public belittling)", punishment: "Imprisonment up to 2 years, or fine, or both." }
          ],
          inconsistencies: [],
          confidenceOverall: 0.93,
          notes: "Comprehensive 5-year documentation significantly strengthens the case. HR failure to act may constitute institutional negligence."
        },
        attachments: []
      });
    }

    if (req.params.id === 'mock2') {
      return res.json({
        id: 'mock2', user_id: 'sys',
        title: 'Anonymous: A Journey to Healing',
        raw_narrative: "When the incident happened, my mind went completely blank. I was walking home from the library around 9 PM when two men on a motorcycle stopped beside me. One grabbed my bag and when I resisted, the other pushed me to the ground. They took my phone, wallet, and laptop bag. I lay on the road for several minutes before a passerby helped me. I could not remember their faces clearly but I remember the bike was red and had no number plate. The police filed an FIR but said recovery was unlikely. Using this platform to document fragments of my memory eventually formed a clear picture and the legal report helped push the investigation forward.",
        is_public: 1, created_at: new Date(Date.now() - 86400000 * 12).toISOString(),
        user_identifier: 'anonymous_survivor_2', user_name: 'Anonymous',
        structured_report: {
          summary: "The survivor was the victim of a violent street robbery while returning home from a library at approximately 9 PM.\n\nTwo unidentified males on a red motorcycle without a number plate accosted the victim, forcibly snatching personal belongings including a phone, wallet, and laptop. Physical force was used when the victim resisted, resulting in being pushed to the ground.\n\nA passerby provided aid. Police filed an FIR but expressed pessimism about recovery. The survivor used the documentation platform to reconstruct fragmented memories, which aided the investigation.",
          timeline: [
            { id: "evt_1", date: "Recent", time: "9:00 PM", description: "Survivor was walking home from the library alone on a relatively empty road.", location: "Street near Public Library", confidence: 0.95 },
            { id: "evt_2", date: "Recent", time: "9:05 PM", description: "Two men on a red motorcycle (no number plate) stopped alongside the survivor.", location: "Street", confidence: 0.9 },
            { id: "evt_3", date: "Recent", time: "9:06 PM", description: "First assailant grabbed the bag. When survivor resisted, the second man pushed the survivor forcefully to the ground.", location: "Street", confidence: 0.92 },
            { id: "evt_4", date: "Recent", time: "9:07 PM", description: "Assailants fled with phone, wallet, and laptop bag on the motorcycle.", location: "Street", confidence: 0.9 },
            { id: "evt_5", date: "Recent", time: "9:15 PM", description: "A passerby found the survivor on the road and provided assistance, helping them to safety.", location: "Street", confidence: 0.85 },
            { id: "evt_6", date: "Next Day", time: "10:00 AM", description: "Survivor filed an FIR at the local police station. Officers expressed that recovery of stolen items was unlikely.", location: "Police Station", confidence: 0.95 }
          ],
          keyDetails: {
            people: ["Survivor (Victim)", "Assailant 1 (Bag snatcher)", "Assailant 2 (Used physical force)", "Passerby (Good Samaritan)", "Police Officers"],
            places: ["Street near Public Library", "Police Station"],
            timeframe: "9:00 PM - 9:15 PM (Incident), Next day (FIR)",
            reportedDate: new Date().toISOString().split("T")[0]
          },
          emotions: [
            { label: "Shock", intensity: "high", context: "Mind went completely blank during the robbery" },
            { label: "Fear", intensity: "high", context: "Being pushed to the ground by two men" },
            { label: "Helplessness", intensity: "high", context: "Police pessimism about recovery" },
            { label: "Gratitude", intensity: "medium", context: "Passerby who stopped to help" }
          ],
          evidenceNeeds: [
            "CCTV footage from the library exit and surrounding streets around 9 PM",
            "Red motorcycle without number plate — traffic camera records",
            "Passerby identification as a potential witness",
            "Mobile phone IMEI tracking for the stolen device",
            "FIR copy and police station records"
          ],
          legalAssessment: [
            { law: "IPC Section 392 / BNS Section 309(2)", crime: "Robbery (Theft + Hurt/Force)", punishment: "Rigorous imprisonment up to 10 years and fine." },
            { law: "IPC Section 323 / BNS Section 115(2)", crime: "Voluntarily Causing Hurt", punishment: "Imprisonment up to 1 year, or fine up to 1,000 INR, or both." },
            { law: "IPC Section 34 / BNS Section 3(5)", crime: "Acts done by several persons in furtherance of common intention", punishment: "Each person liable as if act done by them alone." },
            { law: "IPC Section 379 / BNS Section 303(2)", crime: "Theft", punishment: "Imprisonment up to 3 years, or fine, or both." }
          ],
          inconsistencies: [
            "Survivor could not clearly recall faces of assailants due to shock and poor lighting."
          ],
          confidenceOverall: 0.88,
          notes: "Strong temporal markers and physical evidence (red motorcycle, no plate) provide actionable leads. CCTV recovery is critical."
        },
        attachments: []
      });
    }

    if (req.params.id === 'mock3') {
      return res.json({
        id: 'mock3', user_id: 'sys',
        title: 'Breaking the Cycle',
        raw_narrative: "I documented everything in private for three months. My partner would come home drunk almost every night and shout at me and my children. It started with verbal abuse — calling me worthless, threatening to leave. Then it became physical. He broke my phone so I could not call anyone. One night he hit our 7-year-old son and that was my breaking point. I took the children and went to my parents house. I filed a complaint the next morning. It took me three months to finally share my story publicly. Knowing that my story is out there helping someone else recognize the signs of abuse is what gives me strength today.",
        is_public: 1, created_at: new Date(Date.now() - 86400000 * 20).toISOString(),
        user_identifier: 'anonymous_survivor_3', user_name: 'Anonymous',
        structured_report: {
          summary: "The survivor endured three months of escalating domestic violence from an alcoholic partner, progressing from verbal abuse to physical assault.\n\nThe perpetrator routinely came home intoxicated and subjected the survivor and children to verbal humiliation, threats of abandonment, and eventually physical violence. The perpetrator deliberately destroyed the survivor's phone to isolate them from outside help.\n\nThe breaking point was when the perpetrator physically struck the couple's 7-year-old son. The survivor immediately took both children to her parents' home and filed a police complaint the following morning.",
          timeline: [
            { id: "evt_1", date: "3 months ago", time: "Night", description: "Pattern of abuse began — partner returning home drunk nightly and subjecting the family to verbal abuse, shouting, and humiliation.", location: "Family Home", confidence: 0.95 },
            { id: "evt_2", date: "2 months ago", time: null, description: "Verbal abuse escalated to threats of abandonment and calling the survivor worthless. Emotional manipulation intensified.", location: "Family Home", confidence: 0.9 },
            { id: "evt_3", date: "6 weeks ago", time: null, description: "Physical violence began. Partner also deliberately broke the survivor's mobile phone to prevent them from contacting anyone for help.", location: "Family Home", confidence: 0.95 },
            { id: "evt_4", date: "1 month ago", time: "Night", description: "The perpetrator physically struck the 7-year-old son. This was the survivor's breaking point.", location: "Family Home", confidence: 0.99 },
            { id: "evt_5", date: "1 month ago", time: "Same Night", description: "Survivor took both children and fled to parents' house for safety.", location: "Parents' Residence", confidence: 0.95 },
            { id: "evt_6", date: "1 month ago", time: "Next Morning", description: "Survivor filed a formal police complaint and FIR against the partner.", location: "Police Station", confidence: 0.99 }
          ],
          keyDetails: {
            people: ["Survivor (Mother/Wife)", "Partner (Perpetrator/Husband)", "7-year-old Son (Child Victim)", "Other Children", "Survivor's Parents (Safe Haven)"],
            places: ["Family Home", "Parents' Residence", "Police Station"],
            timeframe: "3 months of abuse, 1 month since escape",
            reportedDate: new Date().toISOString().split("T")[0]
          },
          emotions: [
            { label: "Fear", intensity: "high", context: "Nightly verbal and physical abuse from intoxicated partner" },
            { label: "Helplessness", intensity: "high", context: "Phone destroyed, isolation from support network" },
            { label: "Maternal Rage", intensity: "high", context: "Breaking point when child was struck" },
            { label: "Determination", intensity: "high", context: "Decision to leave and file complaint" },
            { label: "Strength", intensity: "high", context: "Sharing the story publicly to help others" }
          ],
          evidenceNeeds: [
            "Medical examination records for the survivor and the 7-year-old child",
            "Broken mobile phone as physical evidence of isolation tactic",
            "Witness statements from parents about the condition of survivors upon arrival",
            "Neighbors who may have heard shouting or witnessed the abuse",
            "Police FIR copy and complaint records"
          ],
          legalAssessment: [
            { law: "IPC Section 498A / BNS Section 84", crime: "Cruelty by husband or relatives", punishment: "Imprisonment up to 3 years and fine." },
            { law: "IPC Section 323 / BNS Section 115(2)", crime: "Voluntarily causing hurt (to wife and child)", punishment: "Imprisonment up to 1 year, or fine up to 1,000 INR." },
            { law: "Protection of Women from Domestic Violence Act, 2005", crime: "Domestic Violence — Physical, Verbal, Emotional, and Economic abuse", punishment: "Protection orders, residence orders, monetary relief, custody orders." },
            { law: "IPC Section 506 / BNS Section 351(2)", crime: "Criminal Intimidation (Threats to leave/abandon)", punishment: "Imprisonment up to 2 years, or fine, or both." },
            { law: "Juvenile Justice Act, 2015 — Section 75", crime: "Cruelty to Child", punishment: "Imprisonment up to 3 years, or fine of 1 lakh INR, or both." }
          ],
          inconsistencies: [],
          confidenceOverall: 0.96,
          notes: "Extremely clear and detailed account. The escalation pattern (verbal → physical → child abuse) is textbook domestic violence. Strong case with multiple evidence sources available."
        },
        attachments: []
      });
    }

    // ---- REAL DB STORIES ----
    const session = db.prepare('SELECT s.*, u.name as user_name, u.identifier as user_identifier FROM sessions s LEFT JOIN users u ON s.user_id = u.id WHERE s.id = ? AND s.is_public = 1').get(req.params.id);
    if (!session) return res.status(404).json({ error: 'Public story not found' });
    
    if (session.structured_report) {
      session.structured_report = JSON.parse(session.structured_report);
    }
    
    // Mask sensitive PII
    session.victim_name = null;
    session.victim_phone = null;
    session.victim_email = null;
    session.raw_narrative = session.anonymized_narrative;
    session.title = session.title || 'Anonymous Survivor Story';

    const attachments = db.prepare('SELECT id, session_id, filename, original_name, mime_type, tag, event_id FROM attachments WHERE session_id = ? AND tag != "witness"').all(req.params.id);
    res.json({ ...session, attachments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================
// PROTECTED ROUTES (auth required)
// ============================
router.use(authMiddleware);

// GET /api/sessions - list all sessions
router.get('/', (req, res) => {
  try {
    const sessions = db.prepare(`
      SELECT s.id, s.title, s.raw_narrative, s.status, s.created_at, s.updated_at, s.is_public,
             u.name as user_name, u.identifier as user_identifier,
        CASE WHEN s.structured_report IS NOT NULL THEN 1 ELSE 0 END AS has_report
      FROM sessions s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.user_id = ?
      ORDER BY s.updated_at DESC
    `).all(req.user.id);
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const session = db.prepare('SELECT s.*, u.name as user_name, u.identifier as user_identifier FROM sessions s LEFT JOIN users u ON s.user_id = u.id WHERE s.id = ? AND s.user_id = ?').get(req.params.id, req.user.id);
    if (!session) return res.status(404).json({ error: 'Session not found or unauthorized' });
    if (session.structured_report) {
      session.structured_report = JSON.parse(session.structured_report);
    }
    const attachments = db.prepare('SELECT * FROM attachments WHERE session_id = ? ORDER BY created_at ASC').all(req.params.id);
    res.json({ ...session, attachments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sessions - create new session
router.post('/', (req, res) => {
  try {
    const { 
      title, raw_narrative, is_public,
      victim_name, victim_age, victim_gender, victim_phone, victim_email 
    } = req.body;
    const id = uuidv4();
    const now = new Date().toISOString();
    const publicFlag = is_public ? 1 : 0;
    db.prepare(`
      INSERT INTO sessions (
        id, user_id, title, raw_narrative, status, is_public,
        victim_name, victim_age, victim_gender, victim_phone, victim_email,
        created_at, updated_at
      )
      VALUES (?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      req.user.id,
      title || 'Untitled Session', 
      raw_narrative || '', 
      publicFlag,
      victim_name || null,
      victim_age || null,
      victim_gender || null,
      victim_phone || null,
      victim_email || null,
      now, 
      now
    );
    const session = db.prepare('SELECT * FROM sessions WHERE id = ? AND user_id = ?').get(id, req.user.id);
    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/sessions/:id
router.put('/:id', (req, res) => {
  try {
    const { 
      title, raw_narrative, status, is_public,
      victim_name, victim_age, victim_gender, victim_phone, victim_email
    } = req.body;
    const existing = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Session not found' });

    const now = new Date().toISOString();
    const publicFlag = typeof is_public !== 'undefined' ? (is_public ? 1 : 0) : existing.is_public;
    
    db.prepare(`
      UPDATE sessions SET
        title = COALESCE(?, title),
        raw_narrative = COALESCE(?, raw_narrative),
        status = COALESCE(?, status),
        is_public = ?,
        victim_name = COALESCE(?, victim_name),
        victim_age = COALESCE(?, victim_age),
        victim_gender = COALESCE(?, victim_gender),
        victim_phone = COALESCE(?, victim_phone),
        victim_email = COALESCE(?, victim_email),
        updated_at = ?
      WHERE id = ? AND user_id = ?
    `).run(
      title, raw_narrative, status, publicFlag,
      victim_name, victim_age, victim_gender, victim_phone, victim_email,
      now, req.params.id, req.user.id
    );

    const updated = db.prepare('SELECT * FROM sessions WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (updated.structured_report) updated.structured_report = JSON.parse(updated.structured_report);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/sessions/:id
router.delete('/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM sessions WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Session not found or unauthorized' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sessions/:id/analyze
router.post('/:id/analyze', async (req, res) => {
  try {
    const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    if (!session.raw_narrative || session.raw_narrative.trim().length < 10) {
      return res.status(400).json({ error: 'Narrative is too short to analyze. Please write more details.' });
    }

    const report = await analyzeNarrative(session.raw_narrative);
    const now = new Date().toISOString();

    // If the AI generated a cohesive rewritten story (especially after corrections), overwrite the raw narrative.
    let newRawNarrative = session.raw_narrative;
    if (report.rewrittenNarrative) {
      newRawNarrative = report.rewrittenNarrative;
      delete report.rewrittenNarrative; // Remove from report JSON so it isn't stored twice unnecessarily
    }

    db.prepare(`
      UPDATE sessions SET
        raw_narrative = ?,
        structured_report = ?,
        anonymized_narrative = ?,
        status = 'analyzed',
        updated_at = ?
      WHERE id = ? AND user_id = ?
    `).run(newRawNarrative, JSON.stringify(report), report.anonymizedNarrative || null, now, req.params.id, req.user.id);

    res.json({ success: true, report, raw_narrative: newRawNarrative });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sessions/:id/export-pdf
router.get('/:id/export-pdf', (req, res) => {
  try {
    const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const report = session.structured_report ? JSON.parse(session.structured_report) : null;
    if (!report) return res.status(400).json({ error: 'No AI report yet. Run analysis first.' });

    const attachments = db.prepare('SELECT * FROM attachments WHERE session_id = ?').all(req.params.id);
    generatePDF(session, report, attachments, res);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
