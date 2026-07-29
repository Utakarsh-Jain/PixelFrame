import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import {
  HiOutlineCloudUpload,
  HiOutlinePhotograph,
  HiOutlineFilm,
  HiOutlineX,
} from 'react-icons/hi';
import { uploadFile } from '../services/api';

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'video/x-msvideo',
  'video/x-matroska',
];

const MAX_SIZE = 100 * 1024 * 1024; // 100 MB

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export default function UploadBox({ onUploadComplete }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles?.length) {
      const err = rejectedFiles[0].errors[0];
      if (err.code === 'file-too-large') {
        toast.error('File is too large. Maximum size is 100 MB.');
      } else if (err.code === 'file-invalid-type') {
        toast.error('Invalid file type. Allowed: JPG, PNG, WEBP, MP4, MOV, AVI, MKV');
      } else {
        toast.error(err.message);
      }
      return;
    }

    if (acceptedFiles?.length) {
      const selected = acceptedFiles[0];
      setFile(selected);
      setProgress(0);

      // Create preview
      if (selected.type.startsWith('image/')) {
        setPreview(URL.createObjectURL(selected));
      } else {
        setPreview(null);
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ALLOWED_TYPES.reduce((acc, type) => {
      acc[type] = [];
      return acc;
    }, {}),
    maxSize: MAX_SIZE,
    multiple: false,
  });

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setProgress(0);

    try {
      const result = await uploadFile(file, (pct) => {
        setProgress(pct);
      });

      toast.success(
        <div>
          <p className="font-semibold">Upload successful!</p>
          <p className="text-sm opacity-80">{result.fileName}</p>
        </div>,
        { duration: 4000 }
      );

      // Reset state
      setFile(null);
      setPreview(null);
      setProgress(0);
      onUploadComplete?.();
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        'Upload failed. Please try again.';
      toast.error(msg, { duration: 5000 });
    } finally {
      setUploading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    setProgress(0);
  };

  const isImage = file?.type?.startsWith('image/');
  const isVideo = file?.type?.startsWith('video/');

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="relative rounded-2xl bg-gradient-to-b from-slate-800/80 to-slate-900/80 border border-slate-700/50 p-6 shadow-2xl shadow-blue-500/5 backdrop-blur-sm">
        {/* Glow effects */}
        <div className="absolute -top-px left-20 right-20 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />

        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-1">Upload Media</h2>
          <p className="text-sm text-slate-400">
            Drag & drop or browse — images and videos up to 100 MB
          </p>
        </div>

        {/* Dropzone */}
        {!file && (
          <div
            {...getRootProps()}
            className={`
              relative group cursor-pointer rounded-xl border-2 border-dashed
              transition-all duration-300 p-10
              ${
                isDragActive
                  ? 'border-blue-400 bg-blue-500/10 scale-[1.02]'
                  : 'border-slate-600 hover:border-blue-500/50 hover:bg-slate-800/50'
              }
            `}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-4">
              <div
                className={`
                w-16 h-16 rounded-2xl flex items-center justify-center
                transition-all duration-300
                ${
                  isDragActive
                    ? 'bg-blue-500/20 scale-110'
                    : 'bg-slate-800 group-hover:bg-blue-500/10'
                }
              `}
              >
                <HiOutlineCloudUpload
                  className={`w-8 h-8 transition-colors duration-300 ${
                    isDragActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-blue-400'
                  }`}
                />
              </div>
              <div className="text-center">
                <p className="text-white font-medium mb-1">
                  {isDragActive ? 'Drop your file here' : 'Drag & drop your file here'}
                </p>
                <p className="text-sm text-slate-500">or click to browse</p>
              </div>

              {/* Allowed types */}
              <div className="flex flex-wrap justify-center gap-2 mt-2">
                {['JPG', 'PNG', 'WEBP', 'MP4', 'MOV', 'AVI', 'MKV'].map(
                  (ext) => (
                    <span
                      key={ext}
                      className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-slate-500 border border-slate-700/50"
                    >
                      .{ext.toLowerCase()}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* Selected file preview */}
        {file && (
          <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-start gap-4">
              {/* Thumbnail */}
              <div className="w-20 h-20 rounded-lg bg-slate-700/50 flex-shrink-0 overflow-hidden flex items-center justify-center">
                {isImage && preview ? (
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : isVideo ? (
                  <HiOutlineFilm className="w-8 h-8 text-violet-400" />
                ) : (
                  <HiOutlinePhotograph className="w-8 h-8 text-blue-400" />
                )}
              </div>

              {/* File info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-white truncate max-w-xs">
                      {file.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatBytes(file.size)} •{' '}
                      {isImage ? 'Image' : isVideo ? 'Video' : 'File'}
                    </p>
                  </div>
                  {!uploading && (
                    <button
                      onClick={clearFile}
                      className="p-1 rounded-lg hover:bg-slate-700 text-slate-500 hover:text-white transition-colors"
                    >
                      <HiOutlineX className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Progress bar */}
                {uploading && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-blue-400 font-medium">
                        {progress < 100 ? 'Uploading...' : 'Processing...'}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        {progress}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Upload button */}
            {!uploading && (
              <button
                onClick={handleUpload}
                className="mt-4 w-full py-3 rounded-xl font-semibold text-sm
                  bg-gradient-to-r from-blue-600 to-violet-600
                  hover:from-blue-500 hover:to-violet-500
                  text-white shadow-lg shadow-blue-500/25
                  hover:shadow-blue-500/40 transition-all duration-300
                  hover:scale-[1.01] active:scale-[0.99]"
              >
                <span className="flex items-center justify-center gap-2">
                  <HiOutlineCloudUpload className="w-5 h-5" />
                  Upload to S3
                </span>
              </button>
            )}

            {/* Uploading spinner */}
            {uploading && progress === 100 && (
              <div className="mt-4 flex items-center justify-center gap-2 text-blue-400 text-sm">
                <svg
                  className="animate-spin w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Finishing upload…
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
