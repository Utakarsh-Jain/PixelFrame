import axios from 'axios';
const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120_000, // 2 minutes for large uploads
});

/**
 * Upload a single file with progress tracking.
 * @param {File} file
 * @param {(progress: number) => void} onProgress
 */
export async function uploadFile(file, onProgress) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (event) => {
      if (event.total) {
        const pct = Math.round((event.loaded / event.total) * 100);
        onProgress?.(pct);
      }
    },
  });

  return response.data;
}

/**
 * Fetch the list of uploaded files from S3.
 */
export async function fetchFiles() {
  const response = await api.get('/files');
  return response.data;
}

/**
 * Health check.
 */
export async function healthCheck() {
  const response = await api.get('/health');
  return response.data;
}
