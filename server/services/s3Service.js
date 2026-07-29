import { PutObjectCommand, ListObjectsV2Command, GetObjectCommand } from '@aws-sdk/client-s3';
import { s3Client, BUCKET_NAME, AWS_REGION } from '../config/aws.js';
import { logToCloudWatch } from './cloudwatchService.js';

/**
 * Upload a file buffer to S3 with a unique timestamped key.
 * Logs event to AWS CloudWatch.
 */
export async function uploadToS3(file) {
  const timestamp = Date.now();
  const sanitizedName = file.originalname.replace(/\s+/g, '_');
  const objectKey = `uploads/${timestamp}-${sanitizedName}`;

  const params = {
    Bucket: BUCKET_NAME,
    Key: objectKey,
    Body: file.buffer,
    ContentType: file.mimetype,
  };

  const command = new PutObjectCommand(params);
  await s3Client.send(command);

  const rawS3Url = `https://${BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com/${objectKey}`;
  const baseUrl = process.env.SERVER_URL || '';
  const localProxyUrl = baseUrl ? `${baseUrl}/files/media/${objectKey}` : `/files/media/${objectKey}`;

  const result = {
    fileName: file.originalname,
    fileUrl: localProxyUrl,
    rawS3Url,
    objectKey,
    bucket: BUCKET_NAME,
    size: file.size,
    mimeType: file.mimetype,
    uploadedAt: new Date().toISOString(),
  };

  // Push event to AWS CloudWatch
  await logToCloudWatch('INFO', `File uploaded successfully: ${file.originalname}`, {
    objectKey,
    bucket: BUCKET_NAME,
    size: file.size,
    mimeType: file.mimetype,
  });

  return result;
}

/**
 * List all objects inside the uploads/ prefix of the bucket.
 * Logs event to AWS CloudWatch.
 */
export async function listS3Files() {
  const command = new ListObjectsV2Command({
    Bucket: BUCKET_NAME,
    Prefix: 'uploads/',
  });

  const response = await s3Client.send(command);
  const contents = response.Contents || [];

  const files = contents.map((item) => {
    const rawS3Url = `https://${BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com/${item.Key}`;
    const baseUrl = process.env.SERVER_URL || '';
    const localProxyUrl = baseUrl ? `${baseUrl}/files/media/${item.Key}` : `/files/media/${item.Key}`;
    const fileName = item.Key.replace('uploads/', '').replace(/^\d+-/, '');

    return {
      fileName,
      objectKey: item.Key,
      fileUrl: localProxyUrl,
      rawS3Url,
      size: item.Size,
      uploadedAt: item.LastModified,
      bucket: BUCKET_NAME,
    };
  });

  // Push event to AWS CloudWatch
  await logToCloudWatch('INFO', `Retrieved ${files.length} files from S3`, {
    bucket: BUCKET_NAME,
    count: files.length,
  });

  return files;
}

/**
 * Stream file directly from S3 through backend proxy.
 */
export async function getS3FileStream(objectKey) {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: objectKey,
  });

  const response = await s3Client.send(command);
  return {
    stream: response.Body,
    contentType: response.ContentType || 'application/octet-stream',
    contentLength: response.ContentLength,
  };
}
