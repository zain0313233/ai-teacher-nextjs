export interface ExtractionMethodInfo {
  label: string;
  shortLabel: string;
  className: string;
  description: string;
}

const METHOD_MAP: Record<string, ExtractionMethodInfo> = {
  gemini_vision: {
    label: 'Gemini Vision',
    shortLabel: 'Vision',
    className: 'bg-purple-100 text-purple-800 border-purple-200',
    description: 'AI vision extraction for scanned or watermarked papers',
  },
  vision_model: {
    label: 'Vision AI',
    shortLabel: 'Vision',
    className: 'bg-purple-100 text-purple-800 border-purple-200',
    description: 'Vision model extraction',
  },
  pdf_text_groq: {
    label: 'PDF Text + AI',
    shortLabel: 'PDF+AI',
    className: 'bg-blue-100 text-blue-800 border-blue-200',
    description: 'Digital PDF text parsed and structured with AI',
  },
  pymupdf: {
    label: 'Digital PDF',
    shortLabel: 'PDF',
    className: 'bg-sky-100 text-sky-800 border-sky-200',
    description: 'Direct text extraction from clear digital PDFs',
  },
  tesseract: {
    label: 'OCR (Tesseract)',
    shortLabel: 'OCR',
    className: 'bg-amber-100 text-amber-800 border-amber-200',
    description: 'Optical character recognition fallback',
  },
  ocr: {
    label: 'OCR',
    shortLabel: 'OCR',
    className: 'bg-amber-100 text-amber-800 border-amber-200',
    description: 'OCR-based text extraction',
  },
  legacy: {
    label: 'Legacy',
    shortLabel: 'Legacy',
    className: 'bg-gray-100 text-gray-700 border-gray-200',
    description: 'Older extraction pipeline',
  },
  unknown: {
    label: 'Unknown',
    shortLabel: '—',
    className: 'bg-gray-100 text-gray-600 border-gray-200',
    description: 'Extraction method not recorded',
  },
};

export function getExtractionMethodInfo(method?: string | null): ExtractionMethodInfo {
  if (!method) return METHOD_MAP.unknown;
  const normalized = method.toLowerCase().replace(/-/g, '_');
  return METHOD_MAP[normalized] || {
    label: method,
    shortLabel: method.slice(0, 8),
    className: 'bg-gray-100 text-gray-700 border-gray-200',
    description: 'Custom extraction method',
  };
}

export type PatternQualityLevel = 'none' | 'low' | 'moderate' | 'good' | 'excellent';

export function qualityStyle(level: string) {
  switch (level) {
    case 'excellent':
      return { bar: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' };
    case 'good':
      return { bar: 'bg-teal-500', text: 'text-teal-600', bg: 'bg-teal-50 border-teal-200' };
    case 'moderate':
      return { bar: 'bg-blue-500', text: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' };
    case 'low':
      return { bar: 'bg-amber-500', text: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' };
    default:
      return { bar: 'bg-red-500', text: 'text-red-600', bg: 'bg-red-50 border-red-200' };
  }
}
