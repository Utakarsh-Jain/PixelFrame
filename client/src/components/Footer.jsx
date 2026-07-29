import { HiOutlinePhotograph } from 'react-icons/hi';
import { FaGithub, FaAws } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/50 bg-slate-950/50 backdrop-blur-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2 text-slate-500">
            <HiOutlinePhotograph className="w-5 h-5" />
            <span className="text-sm font-medium">PixelFrame</span>
            <span className="text-xs">•</span>
            <span className="text-xs">Cloud Media Storage</span>
          </div>

          {/* Tech badges */}
          <div className="flex items-center gap-2">
            {['React', 'Express', 'AWS S3'].map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 text-[10px] font-medium rounded-full bg-slate-800 text-slate-400 border border-slate-700/50"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Links */}
          <div className="flex items-center gap-4 text-slate-500">
            <FaAws className="w-5 h-5 hover:text-orange-400 transition-colors cursor-pointer" />
            <FaGithub className="w-5 h-5 hover:text-white transition-colors cursor-pointer" />
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-slate-600">
            Built for AWS Cloud Computing Assignment &middot; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
}
