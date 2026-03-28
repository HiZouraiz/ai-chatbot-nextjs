"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "./CodeBlock";
import type { Components } from "react-markdown";

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const components: Components = {
    code({ className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || "");
      const codeString = String(children).replace(/\n$/, "");

      // Block code (with language or multi-line)
      if (match || codeString.includes("\n")) {
        return (
          <CodeBlock
            language={match?.[1] || "text"}
            code={codeString}
            showLineNumbers={codeString.split("\n").length > 5}
          />
        );
      }

      // Inline code
      return (
        <code
          className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm font-mono text-pink-600 dark:text-pink-400"
          {...props}
        >
          {children}
        </code>
      );
    },

    a({ href, children }) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 dark:text-blue-400 hover:underline"
        >
          {children}
        </a>
      );
    },

    table({ children }) {
      return (
        <div className="overflow-x-auto my-3">
          <table className="min-w-full border border-chat-border rounded-lg overflow-hidden">
            {children}
          </table>
        </div>
      );
    },

    thead({ children }) {
      return (
        <thead className="bg-gray-50 dark:bg-gray-800">{children}</thead>
      );
    },

    th({ children }) {
      return (
        <th className="px-3 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 border-b border-chat-border">
          {children}
        </th>
      );
    },

    td({ children }) {
      return (
        <td className="px-3 py-2 text-sm border-b border-chat-border">
          {children}
        </td>
      );
    },

    blockquote({ children }) {
      return (
        <blockquote className="border-l-4 border-blue-400 dark:border-blue-600 pl-4 py-1 my-3 text-gray-600 dark:text-gray-400 italic">
          {children}
        </blockquote>
      );
    },

    ul({ children }) {
      return <ul className="list-disc pl-6 my-2 space-y-1">{children}</ul>;
    },

    ol({ children }) {
      return (
        <ol className="list-decimal pl-6 my-2 space-y-1">{children}</ol>
      );
    },

    h1({ children }) {
      return (
        <h1 className="text-2xl font-bold mt-6 mb-3 border-b border-chat-border pb-2">
          {children}
        </h1>
      );
    },

    h2({ children }) {
      return <h2 className="text-xl font-bold mt-5 mb-2">{children}</h2>;
    },

    h3({ children }) {
      return <h3 className="text-lg font-semibold mt-4 mb-2">{children}</h3>;
    },

    p({ children }) {
      return <p className="my-2 leading-relaxed">{children}</p>;
    },

    img({ src, alt }) {
      return (
        <img
          src={src}
          alt={alt || ""}
          className="max-w-full rounded-lg my-3 border border-chat-border"
          loading="lazy"
        />
      );
    },

    hr() {
      return <hr className="my-4 border-chat-border" />;
    },
  };

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {content}
    </ReactMarkdown>
  );
}
