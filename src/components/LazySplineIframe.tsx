"use client";

import { useEffect, useRef, useState } from "react";

interface LazySplineIframeProps {
  src: string;
  title: string;
}

export default function LazySplineIframe({ src, title }: LazySplineIframeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full">
      {shouldMount ? (
        <iframe
          src={src}
          frameBorder="0"
          width="100%"
          height="100%"
          loading="lazy"
          className="w-full h-full border-0 pointer-events-auto"
          title={title}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950/60 text-slate-400 font-mono text-xs gap-3">
          <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
          <span className="uppercase tracking-widest text-cyan-400/80">
            Preparing 3D Companion...
          </span>
        </div>
      )}
    </div>
  );
}
