import React, { useEffect, useState } from 'react';

interface TypewriterTextProps {
  text: string;
  speedMs?: number;
  className?: string;
  onComplete?: () => void;
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  speedMs = 20,
  className = '',
  onComplete,
}) => {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVisibleCount(text.length);
      onComplete?.();
      return;
    }

    setVisibleCount(0);
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 1;
      setVisibleCount(idx);
      if (idx >= text.length) {
        window.clearInterval(timer);
        onComplete?.();
      }
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [text, speedMs]);

  const isDone = visibleCount >= text.length;

  return (
    <p
      className={`${className} ${!isDone ? 'cursor-pointer' : ''}`}
      onClick={() => {
        if (!isDone) {
          setVisibleCount(text.length);
          onComplete?.();
        }
      }}
      title={!isDone ? 'Toucher pour afficher tout le texte' : undefined}
    >
      {text.slice(0, visibleCount)}
      {!isDone && (
        <span
          aria-hidden="true"
          className="inline-block w-0.5 h-4 ml-0.5 bg-[#F5C542] align-middle animate-pulse"
        />
      )}
    </p>
  );
};
