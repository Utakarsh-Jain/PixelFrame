import { Router } from 'express';
import upload from '../middleware/uploadMiddleware.js';
import { handleUpload, handleListFiles, handleGetMedia } from '../controllers/uploadController.js';
import { logToCloudWatch } from '../services/cloudwatchService.js';

const router = Router();

// GET / — Root API welcome endpoint
router.get('/', (_req, res) => {
  res.status(200).json({
    name: 'PixelFrame API Server',
    status: 'Running',
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    message: 'To view the PixelFrame Web UI, please open http://localhost:5173 in your browser.',
    endpoints: {
      health: 'GET /health',
      files: 'GET /files',
      media: 'GET /files/media/*',
      upload: 'POST /upload (multipart/form-data)',
    },
  });
});

// GET /files/media/* — stream media object from S3
router.get('/files/media/*', handleGetMedia);

// POST /upload — upload a single file
router.post('/upload', upload.single('file'), handleUpload);

// GET /files — list uploaded files
router.get('/files', handleListFiles);

// GET /health — health check
router.get('/health', async (_req, res) => {
  const statusInfo = {
    success: true,
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    awsServices: {
      s3: 'Connected (SDK v3)',
      cloudWatch: 'Active (/pixelframe/backend-logs)',
      iamRole: process.env.AWS_ACCESS_KEY_ID ? 'Explicit Credentials (.env)' : 'EC2 IAM Instance Profile',
    },
  };

  await logToCloudWatch('INFO', 'Health check pinged', { status: 'OK' });

  res.status(200).json(statusInfo);
});

export default router;
