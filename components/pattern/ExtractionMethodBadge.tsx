import { getExtractionMethodInfo } from '@/lib/pattern/extractionMethod';

export default function ExtractionMethodBadge({
  method,
  compact,
}: {
  method?: string | null;
  compact?: boolean;
}) {
  const info = getExtractionMethodInfo(method);
  return (
    <span
      title={info.description}
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${info.className}`}
    >
      {compact ? info.shortLabel : info.label}
    </span>
  );
}
