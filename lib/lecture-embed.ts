export type LectureEmbed =
  | { provider: 'youtube'; videoId: string; embedUrl: string }
  | { provider: 'vimeo'; videoId: string; embedUrl: string }
  | { provider: 'other'; embedUrl: null };

export function getLectureEmbed(url: string, providerHint?: string | null): LectureEmbed {
  try {
    const u = new URL(url.trim());
    const host = u.hostname.toLowerCase().replace(/^www\./, '');

    // YouTube
    if (
      providerHint === 'youtube' ||
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtu.be' ||
      host === 'youtube-nocookie.com'
    ) {
      let videoId: string | null = null;
      if (host === 'youtu.be') {
        videoId = u.pathname.split('/').filter(Boolean)[0] || null;
      } else if (u.pathname.startsWith('/embed/')) {
        videoId = u.pathname.split('/')[2] || null;
      } else if (u.pathname.startsWith('/shorts/')) {
        videoId = u.pathname.split('/')[2] || null;
      } else if (u.pathname.startsWith('/live/')) {
        videoId = u.pathname.split('/')[2] || null;
      } else {
        videoId = u.searchParams.get('v');
      }
      if (videoId) {
        videoId = videoId.replace(/[^a-zA-Z0-9_-]/g, '');
        return {
          provider: 'youtube',
          videoId,
          embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`,
        };
      }
    }

    // Vimeo
    if (
      providerHint === 'vimeo' ||
      host === 'vimeo.com' ||
      host === 'player.vimeo.com'
    ) {
      let videoId: string | null = null;
      if (host === 'player.vimeo.com' && u.pathname.startsWith('/video/')) {
        videoId = u.pathname.split('/')[2] || null;
      } else {
        const parts = u.pathname.split('/').filter(Boolean);
        // /123456, /video/123456, /channels/x/123456, /groups/x/videos/123456
        const numeric = [...parts].reverse().find((p) => /^\d+$/.test(p));
        videoId = numeric || null;
      }
      if (videoId) {
        return {
          provider: 'vimeo',
          videoId,
          embedUrl: `https://player.vimeo.com/video/${videoId}`,
        };
      }
    }
  } catch {
    // invalid URL
  }

  return { provider: 'other', embedUrl: null };
}
