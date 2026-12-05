import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const COMMENTS_FILE = path.join(DATA_DIR, 'comments.json');
const CONTACT_FILE = path.join(DATA_DIR, 'contact_messages.json');

interface StoredComment {
  id: string;
  articleId: string;
  name: string;
  text: string;
  createdAt: string;
  likes: number;
}

interface StoredContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

function ensureDataFiles(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(COMMENTS_FILE)) {
    fs.writeFileSync(COMMENTS_FILE, '[]', 'utf8');
  }
  if (!fs.existsSync(CONTACT_FILE)) {
    fs.writeFileSync(CONTACT_FILE, '[]', 'utf8');
  }
}

function readComments(): StoredComment[] {
  ensureDataFiles();
  try {
    const raw = fs.readFileSync(COMMENTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeComments(comments: StoredComment[]): void {
  ensureDataFiles();
  fs.writeFileSync(COMMENTS_FILE, JSON.stringify(comments, null, 2), 'utf8');
}

function readContacts(): StoredContactMessage[] {
  ensureDataFiles();
  try {
    const raw = fs.readFileSync(CONTACT_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeContacts(messages: StoredContactMessage[]): void {
  ensureDataFiles();
  fs.writeFileSync(CONTACT_FILE, JSON.stringify(messages, null, 2), 'utf8');
}

function formatArabicDateTime(): string {
  try {
    return new Date().toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'الآن';
  }
}

async function startServer(): Promise<void> {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/comments', (req, res) => {
    const articleId = typeof req.query.articleId === 'string' ? req.query.articleId.trim() : '';
    const comments = readComments();
    const filtered = articleId
      ? comments.filter((item) => item.articleId === articleId)
      : comments;
    res.json({ comments: filtered });
  });

  app.post('/api/comments', (req, res) => {
    const { articleId, name, text } = req.body ?? {};
    const cleanArticleId = typeof articleId === 'string' ? articleId.trim() : '';
    const cleanName = typeof name === 'string' ? name.trim().slice(0, 60) : '';
    const cleanText = typeof text === 'string' ? text.trim().slice(0, 1000) : '';

    if (!cleanArticleId || !cleanName || !cleanText) {
      res.status(400).json({ error: 'الاسم ونص التعليق ومعرف الخبر مطلوبة' });
      return;
    }

    const newComment: StoredComment = {
      id: `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      articleId: cleanArticleId,
      name: cleanName,
      text: cleanText,
      createdAt: formatArabicDateTime(),
      likes: 0,
    };

    const all = readComments();
    all.unshift(newComment);
    writeComments(all);

    res.status(201).json({ comment: newComment });
  });

  app.post('/api/comments/:id/like', (req, res) => {
    const { id } = req.params;
    const all = readComments();
    const index = all.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'التعليق غير موجود' });
      return;
    }
    all[index] = {
      ...all[index],
      likes: (all[index].likes || 0) + 1,
    };
    writeComments(all);
    res.json({ comment: all[index] });
  });

  app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body ?? {};
    const cleanName = typeof name === 'string' ? name.trim().slice(0, 80) : '';
    const cleanEmail = typeof email === 'string' ? email.trim().slice(0, 120) : '';
    const cleanMessage = typeof message === 'string' ? message.trim().slice(0, 1000) : '';

    if (!cleanName || !cleanEmail || !cleanMessage) {
      res.status(400).json({ error: 'يرجى استيفاء جميع الحقول' });
      return;
    }

    const all = readContacts();
    const entry: StoredContactMessage = {
      id: `msg_${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
      createdAt: new Date().toISOString(),
    };
    all.unshift(entry);
    writeContacts(all);

    res.status(201).json({ ok: true });
  });

  const UPLOADED_VIDEO_FILE = path.join(DATA_DIR, 'article-video.mp4');

  app.get('/api/video/status', (_req, res) => {
    res.json({ available: fs.existsSync(UPLOADED_VIDEO_FILE) });
  });

  app.post(
    '/api/video',
    express.raw({
      type: ['video/mp4', 'video/quicktime', 'video/webm', 'application/octet-stream'],
      limit: '200mb',
    }),
    (req, res) => {
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ error: 'ملف الفيديو غير صالح أو فارغ' });
        return;
      }
      ensureDataFiles();
      fs.writeFileSync(UPLOADED_VIDEO_FILE, req.body);
      res.status(201).json({ ok: true, url: `/api/video?v=${Date.now()}` });
    }
  );

  app.get('/api/video', (req, res) => {
    if (!fs.existsSync(UPLOADED_VIDEO_FILE)) {
      res.status(404).end();
      return;
    }
    const stat = fs.statSync(UPLOADED_VIDEO_FILE);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = Number.parseInt(parts[0], 10);
      const rawEnd = parts[1] ? Number.parseInt(parts[1], 10) : fileSize - 1;
      const end = Math.min(rawEnd, fileSize - 1);
      if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start >= fileSize || start > end) {
        res.status(416).set('Content-Range', `bytes */${fileSize}`).end();
        return;
      }
      const chunkSize = end - start + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': 'video/mp4',
      });
      fs.createReadStream(UPLOADED_VIDEO_FILE, { start, end }).pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Accept-Ranges': 'bytes',
        'Content-Type': 'video/mp4',
      });
      fs.createReadStream(UPLOADED_VIDEO_FILE).pipe(res);
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
