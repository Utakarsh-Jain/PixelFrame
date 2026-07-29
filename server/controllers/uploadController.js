import { uploadToS3, listS3Files, getS3FileStream } from '../services/s3Service.js';
import { logToCloudWatch } from '../services/cloudwatchService.js';

/**
 * POST /upload — handle a single file upload to S3
 */
export async function handleUpload(req, res) {
  try {
    if (!req.file) {
      await logToCloudWatch('WARN', 'Upload attempt rejected: No file attached');
      return res.status(400).json({
        success: false,
        message: 'No file provided. Please select a file to upload.',
      });
    }

    const result = await uploadToS3(req.file);

    return res.status(200).json({
      success: true,
      message: 'Upload successful',
      fileName: result.fileName,
      fileUrl: result.fileUrl,
      rawS3Url: result.rawS3Url,
      bucket: result.bucket,
      size: result.size,
      mimeType: result.mimeType,
      uploadedAt: result.uploadedAt,
    });
  } catch (error) {
    console.error('Upload controller error:', error);
    await logToCloudWatch('ERROR', `Upload failed: ${error.message}`, {
      stack: error.stack,
    });

    return res.status(500).json({
      success: false,
      message: 'Failed to upload file to S3. Please try again later.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

/**
 * GET /files — list all uploaded files
 */
export async function handleListFiles(_req, res) {
  try {
    const files = await listS3Files();

    return res.status(200).json({
      success: true,
      count: files.length,
      files,
    });
  } catch (error) {
    console.error('List files error:', error);
    await logToCloudWatch('ERROR', `List files failed: ${error.message}`, {
      stack: error.stack,
    });

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve files from S3.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

/**
 * GET /files/media/* — stream media object directly from S3 to browser
 */
export async function handleGetMedia(req, res) {
  try {
    const objectKey = req.params[0] || req.params.key;
    if (!objectKey) {
      return res.status(400).send('Missing file key');
    }

    const { stream, contentType, contentLength } = await getS3FileStream(objectKey);

    res.setHeader('Content-Type', contentType);
    if (contentLength) {
      res.setHeader('Content-Length', contentLength);
    }

    stream.pipe(res);
  } catch (error) {
    console.error('Get media proxy error:', error);
    res.status(404).send('Media file not found in S3');
  }
}
