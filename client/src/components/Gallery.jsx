import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import toast from 'react-hot-toast';
import {
  HiOutlinePhotograph,
  HiOutlineFilm,
  HiOutlineExternalLink,
  HiOutlineClock,
  HiOutlineRefresh,
  HiOutlineFolder,
} from 'react-icons/hi';
import { fetchFiles } from '../services/api';

function formatBytes(bytes) {
  if (!bytes) return '—';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isImageFile(name) {
  return /\.(jpe?g|png|webp|gif|svg|avif|bmp|tiff|heic)$/i.test(name);
}

function isVideoFile(name) {
  return /\.(mp4|webm|ogg|mov|avi|mkv)$/i.test(name);
}

const Gallery = forwardRef(function Gallery(_props, ref) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadFiles = async (showToast = false) => {
    try {
      setRefreshing(true);
      const data = await fetchFiles();
      setFiles(data.files || []);
      if (showToast) {
        toast.success('Gallery refreshed');
      }
    } catch (err) {
      console.error('Failed to fetch files:', err);
      toast.error('Could not load files from S3');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useImperativeHandle(ref, () => ({
    refresh: () => loadFiles(false),
  }));

  useEffect(() => {
    loadFiles();
  }, []);

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto mt-12">
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-4">
            <svg
              className="animate-spin w-8 h-8 text-blue-500"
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
            <p className="text-slate-400 text-sm">Loading gallery…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto mt-12 px-4">
      {/* Section header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 flex items-center justify-center border border-violet-500/20">
            <HiOutlineFolder className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Media Gallery</h2>
            <p className="text-xs text-slate-500">
              {files.length} file{files.length !== 1 ? 's' : ''} stored in S3
            </p>
          </div>
        </div>

        <button
          onClick={() => loadFiles(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
            bg-slate-800 text-slate-300 border border-slate-700/50
            hover:bg-slate-700 hover:text-white transition-all duration-200
            disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <HiOutlineRefresh
            className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
          />
          Refresh
        </button>
      </div>

      {/* Empty state */}
      {files.length === 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <HiOutlinePhotograph className="w-8 h-8 text-slate-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-400 mb-1">
            No files yet
          </h3>
          <p className="text-sm text-slate-600">
            Upload your first image or video to see it here.
          </p>
        </div>
      )}

      {/* Grid */}
      {files.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {files.map((file, index) => {
            const image = isImageFile(file.fileName);
            const video = isVideoFile(file.fileName);

            return (
              <div
                key={file.objectKey || index}
                className="group rounded-2xl border border-slate-800 bg-slate-900/60
                  hover:border-slate-700 hover:bg-slate-800/60
                  transition-all duration-300 overflow-hidden
                  hover:shadow-xl hover:shadow-blue-500/5"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Media preview */}
                <div className="relative aspect-video bg-slate-800/50 overflow-hidden">
                  {image && (
                    <img
                      src={file.fileUrl}
                      alt={file.fileName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                      onError={(e) => {
                        if (file.rawS3Url && e.target.src !== file.rawS3Url) {
                          e.target.src = file.rawS3Url;
                        }
                      }}
                    />
                  )}
                  {video && (
                    <video
                      src={file.fileUrl}
                      controls
                      preload="metadata"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        if (file.rawS3Url && e.target.src !== file.rawS3Url) {
                          e.target.src = file.rawS3Url;
                        }
                      }}
                    />
                  )}
                  {!image && !video && (
                    <div className="w-full h-full flex items-center justify-center">
                      <HiOutlinePhotograph className="w-12 h-12 text-slate-700" />
                    </div>
                  )}

                  {/* Type badge */}
                  <div className="absolute top-3 left-3">
                    <span
                      className={`
                        inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider
                        backdrop-blur-md
                        ${
                          image
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            : 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                        }
                      `}
                    >
                      {image ? (
                        <HiOutlinePhotograph className="w-3 h-3" />
                      ) : (
                        <HiOutlineFilm className="w-3 h-3" />
                      )}
                      {image ? 'Image' : 'Video'}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <p className="text-sm font-medium text-white truncate mb-2">
                    {file.fileName}
                  </p>

                  <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
                    <span className="flex items-center gap-1">
                      <HiOutlineClock className="w-3.5 h-3.5" />
                      {formatDate(file.uploadedAt)}
                    </span>
                    {file.size && (
                      <span>•&nbsp;{formatBytes(file.size)}</span>
                    )}
                  </div>

                  {/* S3 URL */}
                  <a
                    href={file.rawS3Url || file.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors group/link"
                  >
                    <HiOutlineExternalLink className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[200px] group-hover/link:underline">
                      Open Direct S3 URL
                    </span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});

export default Gallery;
