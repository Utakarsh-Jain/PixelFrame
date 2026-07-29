import { useRef } from 'react';
import UploadBox from '../components/UploadBox';
import Gallery from '../components/Gallery';

export default function Home() {
  const galleryRef = useRef(null);

  const handleUploadComplete = () => {
    // Give S3 a moment to be consistent, then refresh
    setTimeout(() => {
      galleryRef.current?.refresh();
    }, 800);
  };

  return (
    <main className="flex-1">
      {/* Hero section */}
      <section className="relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-600/10 rounded-full blur-[120px]" />
          <div className="absolute top-20 left-1/4 w-[400px] h-[300px] bg-violet-600/10 rounded-full blur-[100px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
          {/* Tagline */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              <span className="text-xs text-blue-400 font-medium">
                Powered by Amazon S3
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-3 tracking-tight">
              Store your media in the{' '}
              <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-blue-400 bg-clip-text text-transparent">
                cloud
              </span>
            </h1>
            <p className="text-lg text-slate-400 max-w-xl mx-auto">
              Upload images and videos securely to AWS S3 with real-time
              progress tracking and instant gallery previews.
            </p>
          </div>

          {/* Upload card */}
          <UploadBox onUploadComplete={handleUploadComplete} />
        </div>
      </section>

      {/* Gallery section */}
      <section className="pb-16">
        <Gallery ref={galleryRef} />
      </section>
    </main>
  );
}
