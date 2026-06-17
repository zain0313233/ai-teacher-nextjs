'use client';

import React, { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import type { Components } from 'react-markdown';
import MermaidDiagram from './MermaidDiagram';

interface ChatMarkdownProps {
  content: string;
}

const components: Components = {
  h1: ({ children }) => (
    <h1 className="text-xl font-bold text-white mt-4 mb-2 border-b border-white/10 pb-1">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-lg font-bold text-white mt-3 mb-1.5">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-base font-semibold text-gray-200 mt-2.5 mb-1">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="text-sm font-semibold text-gray-300 mt-2 mb-1">{children}</h4>
  ),
  p: ({ children }) => (
    <p className="my-1.5 leading-relaxed">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="my-1.5 ml-4 space-y-0.5 list-disc marker:text-[#00C9A7]/60">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-1.5 ml-4 space-y-0.5 list-decimal marker:text-[#00C9A7]/60">{children}</ol>
  ),
  li: ({ children }) => (
    <li className="pl-1 leading-relaxed">{children}</li>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-[#00C9A7]/40 pl-3 my-2 text-gray-400 italic">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto my-2 rounded-lg border border-white/10">
      <table className="min-w-full text-xs">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-white/[0.06] text-[#00C9A7]">{children}</thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-white/[0.06]">{children}</tbody>
  ),
  tr: ({ children }) => (
    <tr className="hover:bg-white/[0.03]">{children}</tr>
  ),
  th: ({ children }) => (
    <th className="px-3 py-2 text-left font-semibold text-xs">{children}</th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-1.5 text-gray-300">{children}</td>
  ),
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#00C9A7] hover:underline">
      {children}
    </a>
  ),
  hr: () => <hr className="my-3 border-white/10" />,
  strong: ({ children }) => (
    <strong className="font-bold text-white">{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic text-gray-300">{children}</em>
  ),
  code: ({ className, children, ...props }) => {
    const match = /language-(\w+)/.exec(className || '');
    const lang = match?.[1];

    // Mermaid diagrams
    if (lang === 'mermaid') {
      return <MermaidDiagram chart={String(children).trim()} />;
    }

    // Inline code (no language class)
    if (!className) {
      return (
        <code className="bg-white/10 px-1.5 py-0.5 rounded text-[#00C9A7] text-[0.85em] font-mono" {...props}>
          {children}
        </code>
      );
    }

    // Block code with syntax highlighting
    return (
      <code className={`${className} block overflow-x-auto rounded-lg bg-black/40 p-3 my-2 text-xs font-mono border border-white/[0.06]`} {...props}>
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="my-2">{children}</pre>
  ),
};

function ChatMarkdownInner({ content }: ChatMarkdownProps) {
  return (
    <div className="chat-markdown prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, rehypeHighlight]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

const ChatMarkdown = memo(ChatMarkdownInner);
export default ChatMarkdown;
