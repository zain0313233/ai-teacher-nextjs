'use client';

import { ExternalLink, X } from 'lucide-react';
import { getLectureEmbed } from '@/lib/lecture-embed';

type Props = {
  title: string;
  url: string;
  provider?: string | null;
  onClose: () => void;
};

export default function LecturePlayerModal({ title, url, provider, onClose }: Props) {
  const embed = getLectureEmbed(url, provider);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-4xl rounded-xl border border-white/10 bg-[#161922] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10">
          <h3 className="text-sm sm:text-base font-medium text-white truncate">{title}</h3>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-[#8B92A5] hover:text-[#00C9A7]"
            >
              Open original <ExternalLink className="w-3 h-3" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#8B92A5] hover:text-white hover:bg-white/10"
              aria-label="Close player"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {embed.embedUrl ? (
          <div className="relative w-full bg-black" style={{ paddingTop: '56.25%' }}>
            <iframe
              src={embed.embedUrl}
              title={title}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        ) : (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-[#8B92A5]">
              This link can’t be embedded. Open it in a new tab to watch.
            </p>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-black"
              style={{ background: '#00C9A7' }}
            >
              Open video <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
