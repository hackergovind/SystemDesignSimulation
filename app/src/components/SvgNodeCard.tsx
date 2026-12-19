import React, { useEffect, useState } from 'react';
import type { SvgRuntimeState } from '../types';

const svgTextCache = new Map<string, Promise<string>>();

function fetchSvgMarkup(slug: string): Promise<string> {
  let p = svgTextCache.get(slug);
  if (!p) {
    p = fetch(`/svgs/${slug}.svg?v=6`).then((res) => {
      if (!res.ok) throw new Error(`SVG not found: ${slug}`);
      return res.text();
    });
    svgTextCache.set(slug, p);
  }
  return p;
}

interface SvgNodeCardProps {
  slug: string;
  state: SvgRuntimeState;
  className?: string;
}

export const SvgNodeCard: React.FC<SvgNodeCardProps> = ({ slug, state, className }) => {
  const [markup, setMarkup] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchSvgMarkup(slug)
      .then((raw) => {
        if (!alive) return;
        setMarkup(raw);
      })
      .catch(() => {
        if (!alive) return;
        setMarkup(null);
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  const patched = markup
    ? markup
        .replace(/data-state="(active|off|error)"/, `data-state="${state}"`)
        .replace(
          '<svg ',
          '<svg style="width:100%;height:100%;display:block;" '
        )
    : '';

  if (!markup) {
    return (
      <div
        className={`w-full h-full rounded-[10px] border border-rock-750 bg-rock-925 flex items-center justify-center text-[10px] text-rock-400 ${className ?? ''}`}
      >
        Loading {slug}…
      </div>
    );
  }

  return (
    <div
      data-state={state}
      style={{ contain: 'layout style paint' }}
      className={`w-full h-full pointer-events-none select-none ${className ?? ''}`}
      dangerouslySetInnerHTML={{ __html: patched }}
    />
  );
};
