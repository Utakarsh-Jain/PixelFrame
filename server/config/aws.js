import { S3Client } from '@aws-sdk/client-s3';
import { CloudWatchLogsClient } from '@aws-sdk/client-cloudwatch-logs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root or server directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const region = process.env.AWS_REGION || 'us-east-1';

// Build S3 / CloudWatch Client configuration.
const clientConfig = { region };

if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  clientConfig.credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  };
}

export const s3Client = new S3Client(clientConfig);
export const cloudWatchClient = new CloudWatchLogsClient(clientConfig);

export const BUCKET_NAME = process.env.AWS_BUCKET_NAME || 'pixelframe-bucket';
export const AWS_REGION = region;
export const LOG_GROUP_NAME = process.env.CLOUDWATCH_LOG_GROUP || '/pixelframe/backend-logs';
export const LOG_STREAM_NAME = process.env.CLOUDWATCH_LOG_STREAM || 'express-server';
