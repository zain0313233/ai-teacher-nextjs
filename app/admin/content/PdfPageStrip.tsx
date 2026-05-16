'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader, MousePointer2, X } from 'lucide-react';

export interface ChapterRangeDef {
  id: number;
  chapterNumber: number;
  chapterName: string;
  fromPage: number;
  toPage: number;
}

export interface SelectMode {
  chapterId: number;
  setting: 'from' | 'to';
}

interface Props {
  file: File;
  totalPages: number;
  chapterRanges: ChapterRangeDef[];
  selectMode?: SelectMode | null;
  onPageClick?: (page: number) => void;
  onCancelSelect?: () => void;
}

const COLORS = [
  { bg: 'rgba(168,85,247,0.20)',  border: '#a855f7', solid: '#9333ea' },
  { bg: 'rgba(59,130,246,0.20)',  border: '#3b82f6', solid: '#2563eb' },
  { bg: 'rgba(99,102,241,0.20)',  border: '#6366f1', solid: '#4f46e5' },
  { bg: 'rgba(139,92,246,0.20)', border: '#8b5cf6', solid: '#7c3aed' },
  { bg: 'rgba(217,70,239,0.20)', border: '#d946ef', solid: '#c026d3' },
  { bg: 'rgba(236,72,153,0.20)', border: '#ec4899', solid: '#db2777' },
  { bg: 'rgba(6,182,212,0.20)',   border: '#06b6d4', solid: '#0891b2' },
  { bg: 'rgba(20,184,166,0.20)',  border: '#14b8a6', solid: '#0d9488' },
];

const THUMB_W = 84;

export default function PdfPageStrip({
  file, totalPages, chapterRanges, selectMode, onPageClick, onCancelSelect,
}: Props) {
  const [thumbs, setThumbs]     = useState<Record<number, string>>({});
  const [rendered, setRendered] = useState(0);
  const [isDone, setIsDone]     = useState(false);
  const [error, setError]       = useState('');
  const aborted   = useRef(false);
  const stripRef  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    aborted.current = false;
    setThumbs({});
    setRendered(0);
    setIsDone(false);
    setError('');

    const run = async () => {
      try {
        const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist');
        GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

        const bytes   = await file.arrayBuffer();
        const pdf     = await getDocument({ data: bytes }).promise;
        const thumbH  = Math.round(THUMB_W * 1.414);

        for (let p = 1; p <= pdf.numPages; p++) {
          if (aborted.current) break;
          try {
            const page   = await pdf.getPage(p);
            const baseVp = page.getViewport({ scale: 1 });
            const scale  = THUMB_W / baseVp.width;
            const vp     = page.getViewport({ scale });
            const canvas = document.createElement('canvas');
            canvas.width  = Math.round(vp.width);
            canvas.height = Math.round(vp.height);
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;
            await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;
            page.cleanup();
            if (!aborted.current) {
              setThumbs(t => ({ ...t, [p]: canvas.toDataURL('image/webp', 0.65) }));
              setRendered(p);
            }
          } catch { /* skip bad page */ }
        }
        pdf.destroy();
      } catch (e) {
        if (!aborted.current) setError('Could not render PDF preview.');
        console.error('pdfjs error:', e);
      } finally {
        if (!aborted.current) setIsDone(true);
      }
    };

    run();
    return () => { aborted.current = true; };
  }, [file]);

  const getChapterIdx = (page: number) =>
    chapterRanges.findIndex(r => page >= r.fromPage && page <= r.toPage);

  const thumbH = Math.round(THUMB_W * 1.414);
  const pct    = totalPages > 0 ? Math.round((rendered / totalPages) * 100) : 0;
  const selChapter = selectMode
    ? chapterRanges.find(r => r.id === selectMode.chapterId)
    : null;

  if (error) {
    return (
      <div className="py-6 text-center text-sm text-red-400">
        ⚠ {error}
      </div>
    );
  }

  return (
    <div className="select-none">
      {/* Render progress */}
      {!isDone && (
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span className="flex items-center gap-1.5">
              <Loader className="w-3 h-3 animate-spin text-purple-400" />
              Rendering page thumbnails…
            </span>
            <span className="font-medium">{pct}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-400 to-blue-400 rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      {/* Selection mode banner */}
      {selectMode && selChapter && (
        <div className="mb-3 px-3 py-2 bg-amber-50 border-2 border-amber-300 rounded-xl text-xs text-amber-800 font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MousePointer2 className="w-3.5 h-3.5 flex-shrink-0 text-amber-600" />
            <span>
              Click a page to set the{' '}
              <span className="bg-amber-200 px-1.5 py-0.5 rounded font-black">
                {selectMode.setting === 'from' ? 'START' : 'END'}
              </span>{' '}
              page for <strong>Ch{selChapter.chapterNumber}</strong>
              {selChapter.chapterName ? ` — ${selChapter.chapterName}` : ''}
            </span>
          </div>
          <button
            type="button"
            onClick={onCancelSelect}
            className="p-1 text-amber-600 hover:text-amber-800 hover:bg-amber-100 rounded-lg transition-colors flex-shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Scrollable page strip */}
      <div
        ref={stripRef}
        className="overflow-x-auto rounded-xl bg-gray-50 border border-gray-100 p-3"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}
      >
        <div className="flex gap-2 min-w-max pb-1 pt-5 px-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => {
            const ci    = getChapterIdx(num);
            const inCh  = ci !== -1;
            const col   = inCh ? COLORS[ci % COLORS.length] : null;
            const range = inCh ? chapterRanges[ci] : null;
            const isStart = range && num === range.fromPage;
            const isEnd   = range && num === range.toPage;

            return (
              <div key={num} className="flex flex-col items-center relative">

                {/* Chapter label above first page of a range */}
                {isStart && (
                  <div
                    className="absolute -top-5 left-1/2 -translate-x-1/2 text-[8px] font-bold px-1.5 py-0.5 rounded-full text-white whitespace-nowrap z-10 shadow"
                    style={{ backgroundColor: col!.solid }}
                    title={range!.chapterName || `Chapter ${range!.chapterNumber}`}
                  >
                    Ch{range!.chapterNumber}
                    {range!.chapterName ? `: ${range!.chapterName.slice(0, 10)}${range!.chapterName.length > 10 ? '…' : ''}` : ''}
                  </div>
                )}

                {/* Thumbnail card */}
                <div
                  onClick={() => selectMode && onPageClick?.(num)}
                  className={`relative rounded overflow-hidden transition-all duration-150 ${
                    selectMode
                      ? 'cursor-crosshair hover:scale-110 hover:shadow-lg hover:z-20'
                      : 'cursor-default'
                  }`}
                  style={{
                    width: THUMB_W,
                    height: thumbH,
                    border: inCh ? `2.5px solid ${col!.border}` : '1px solid #e5e7eb',
                    backgroundColor: inCh ? col!.bg : '#f9fafb',
                  }}
                  title={`Page ${num}${inCh ? ` · Ch${range!.chapterNumber}${range!.chapterName ? ': ' + range!.chapterName : ''}` : ' · Unassigned'}`}
                >
                  {/* Page image or skeleton */}
                  {thumbs[num] ? (
                    <img
                      src={thumbs[num]}
                      alt={`Page ${num}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 animate-pulse" />
                  )}

                  {/* Chapter color wash */}
                  {inCh && (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{ backgroundColor: col!.bg }}
                    />
                  )}

                  {/* Start / End badge */}
                  {(isStart || isEnd) && (
                    <div
                      className="absolute bottom-0 inset-x-0 text-center py-0.5 text-[7px] font-black text-white tracking-widest"
                      style={{ backgroundColor: col!.solid + 'ee' }}
                    >
                      {isStart && isEnd ? 'ONLY' : isStart ? 'START' : 'END'}
                    </div>
                  )}

                  {/* Hover ring in select mode */}
                  {selectMode && (
                    <div className="absolute inset-0 rounded border-2 border-amber-400 opacity-0 hover:opacity-100 transition-opacity pointer-events-none" />
                  )}
                </div>

                {/* Page number */}
                <span
                  className={`text-[9px] mt-0.5 font-medium ${inCh ? 'text-gray-700' : 'text-gray-400'}`}
                >
                  {num}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {isDone && totalPages > 0 && !selectMode && (
        <p className="text-[10px] text-gray-400 text-center mt-1.5">
          {totalPages} pages · scroll to navigate ·{' '}
          <span className="text-purple-400">colored = assigned to a chapter</span>
        </p>
      )}
    </div>
  );
}
