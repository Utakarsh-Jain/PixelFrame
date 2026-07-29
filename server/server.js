import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import routes from './routes/upload.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root or server directory
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, './.env') });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  })
);
app.use(express.json());

// ── Routes ─────────────────────────────────────────────────
app.use('/', routes);

// ── Global error handler (catches Multer errors etc.) ──────
app.use((err, _req, res, _next) => {
  console.error('Global error:', err);

  // Multer-specific errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      message: 'File too large. Maximum allowed size is 100 MB.',
    });
  }

  if (err.message && err.message.startsWith('Invalid file type')) {
    return res.status(415).json({
      success: false,
      message: err.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// ── Start ──────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀  PixelFrame API running at http://localhost:${PORT}`);
  console.log(`   Health check → http://localhost:${PORT}/health\n`);
  console.log(`   AWS Region: ${process.env.AWS_REGION || 'not set'}`);
  console.log(`   AWS Bucket: ${process.env.AWS_BUCKET_NAME || 'not set'}\n`);
});
