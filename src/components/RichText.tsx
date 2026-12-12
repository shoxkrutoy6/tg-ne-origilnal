import React from 'react';

interface RichTextProps {
  text: string;
  onTagClick?: (tag: string) => void;
}

export const RichText: React.FC<RichTextProps> = ({ text, onTagClick }) => {
  // Tokenize **bold**, __italic__, `code`, https://..., #hashtag, @mention
  const tokenRegex = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|https?:\/\/[^\s]+|#[A-Za-z0-9_]+|@[A-Za-z0-9_]+)/g;
  const parts = text.split(tokenRegex);

  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('__') && part.endsWith('__') && part.length > 4) {
          return <em key={i}>{part.slice(2, -2)}</em>;
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return <code key={i}>{part.slice(1, -1)}</code>;
        }
        if (part.startsWith('http://') || part.startsWith('https://')) {
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="msg-link"
              onClick={(e) => e.stopPropagation()}
            >
              {part}
            </a>
          );
        }
        if (part.startsWith('#') || part.startsWith('@')) {
          return (
            <span
              key={i}
              className="msg-link"
              style={{ textDecoration: 'none' }}
              onClick={(e) => {
                e.stopPropagation();
                onTagClick?.(part);
              }}
            >
              {part}
            </span>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
};
