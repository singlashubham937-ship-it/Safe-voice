const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const authMiddleware = require('../middleware/auth');

// Apply auth to all routes
router.use(authMiddleware);

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    // Allow images, audio, video, pdf, doc, etc.
    const allowed = /jpeg|jpg|png|gif|webp|pdf|mp3|wav|ogg|mp4|mov|doc|docx|txt/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    if (ext) return cb(null, true);
    cb(new Error('File type not supported'));
  },
});

// GET /api/attachments/sessions/:sessionId/attachments
router.get('/sessions/:sessionId/attachments', (req, res) => {
  try {
    // Check session ownership
    const session = db.prepare('SELECT id FROM sessions WHERE id = ? AND user_id = ?').get(req.params.sessionId, req.user.id);
    if (!session) return res.status(404).json({ error: 'Session not found or unauthorized' });

    const attachments = db.prepare(
      'SELECT * FROM attachments WHERE session_id = ? ORDER BY created_at ASC'
    ).all(req.params.sessionId);
    res.json(attachments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sessions/:sessionId/attachments
router.post('/sessions/:sessionId/attachments', upload.single('file'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    // Verify session ownership
    const session = db.prepare('SELECT id FROM sessions WHERE id = ? AND user_id = ?').get(req.params.sessionId, req.user.id);
    if (!session) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({ error: 'Session not found or unauthorized' });
    }

    const id = uuidv4();
    const now = new Date().toISOString();
    const tag = req.body.tag || 'evidence';
    const event_id = req.body.event_id || null;
    const collection_location = req.body.collection_location || null;

    db.prepare(`
      INSERT INTO attachments (id, session_id, filename, original_name, mime_type, size, tag, event_id, collection_location, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.params.sessionId, req.file.filename, req.file.originalname, req.file.mimetype, req.file.size, tag, event_id, collection_location, now);

    const attachment = db.prepare('SELECT * FROM attachments WHERE id = ?').get(id);
    res.status(201).json(attachment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/attachments/:id
router.delete('/:id', (req, res) => {
  try {
    const att = db.prepare(`
      SELECT a.* FROM attachments a
      JOIN sessions s ON a.session_id = s.id
      WHERE a.id = ? AND s.user_id = ?
    `).get(req.params.id, req.user.id);
    
    if (!att) return res.status(404).json({ error: 'Attachment not found or unauthorized' });
    
    const filePath = path.join(UPLOADS_DIR, att.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    db.prepare('DELETE FROM attachments WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
