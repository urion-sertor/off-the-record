import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH } from '../../services/pngExport';

interface ScaledCardPreviewProps {
  children: ReactNode;
  className?: string;
}

export function ScaledCardPreview({ children, className = '' }: ScaledCardPreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.24);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    function updateScale(width: number) {
      if (width > 0) {
        setScale(width / SHARE_CARD_WIDTH);
      }
    }

    updateScale(node.getBoundingClientRect().width);

    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        updateScale(entry.contentRect.width);
      }
    });
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative aspect-[9/16] w-full overflow-hidden bg-[var(--bg-canvas)] ${className}`}
    >
      <div
        style={{
          width: `${SHARE_CARD_WIDTH}px`,
          height: `${SHARE_CARD_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {children}
      </div>
    </div>
  );
}
