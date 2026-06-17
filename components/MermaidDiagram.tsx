'use client';

import { useEffect, useRef, useState } from 'react';

interface MermaidDiagramProps {
  chart: string;
}

export default function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string>('');
  const idRef = useRef(`mermaid-${Math.random().toString(36).slice(2, 10)}`);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      try {
        const mermaid = (await import('mermaid')).default;

        mermaid.initialize({
          startOnLoad: false,
          theme: 'dark',
          themeVariables: {
            primaryColor: '#00C9A7',
            primaryTextColor: '#e2e8f0',
            primaryBorderColor: '#00C9A7',
            lineColor: '#4a5568',
            secondaryColor: '#1a2030',
            tertiaryColor: '#0a0e15',
            fontFamily: 'system-ui, sans-serif',
            fontSize: '12px',
            background: '#0f1117',
            mainBkg: '#1a2030',
            nodeBorder: '#00C9A7',
          },
          flowchart: {
            htmlLabels: true,
            curve: 'basis',
          },
        });

        const { svg: rendered } = await mermaid.render(idRef.current, chart);
        if (!cancelled) {
          setSvg(rendered);
          setError('');
        }
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || 'Failed to render diagram');
          setSvg('');
        }
      }
    }

    renderDiagram();
    return () => { cancelled = true; };
  }, [chart]);

  if (error) {
    return (
      <div className="my-2 p-3 rounded-lg bg-red-900/20 border border-red-500/30 text-red-300 text-xs font-mono">
        <p className="font-semibold mb-1">Diagram Error</p>
        <pre className="whitespace-pre-wrap">{error}</pre>
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="my-2 p-4 rounded-lg bg-white/[0.03] border border-white/[0.08] flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-500 text-xs">
          <div className="w-3 h-3 border-2 border-[#00C9A7]/40 border-t-[#00C9A7] rounded-full animate-spin" />
          Rendering diagram...
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="my-2 p-3 rounded-lg bg-white/[0.03] border border-white/[0.08] overflow-x-auto flex justify-center"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
