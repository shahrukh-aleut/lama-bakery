import { useEffect, useRef } from "react";

/**
 * Horizontal auto-scrolling row.
 * - Auto-scrolls continuously (px per second).
 * - Still fully scrollable / draggable by touch or mouse at any time.
 * - Auto-scroll pauses on hover, pointer down, and keyboard focus, then resumes.
 */
export default function MarqueeRow({ children, speed = 36, className = "" }) {
  const trackRef = useRef(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = performance.now();

    const step = (now) => {
      const node = trackRef.current;
      if (node) {
        const delta = (now - last) / 1000;
        last = now;

        if (!pausedRef.current && !reduceMotion.matches && document.visibilityState === "visible") {
          const half = node.scrollWidth / 2;
          if (half > 0) {
            node.scrollLeft += speed * delta;
            if (node.scrollLeft >= half) node.scrollLeft -= half;
          }
        }
      } else {
        last = now;
      }

      frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [speed]);

  const pause = () => {
    pausedRef.current = true;
  };

  const resume = () => {
    pausedRef.current = false;
  };

  return (
    <div
      ref={trackRef}
      onPointerDown={pause}
      onPointerUp={resume}
      onPointerCancel={resume}
      onPointerLeave={resume}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onTouchStart={pause}
      onTouchEnd={resume}
      onFocusCapture={pause}
      onBlurCapture={resume}
      className={`no-scrollbar w-full max-w-full cursor-grab touch-pan-x select-none overflow-x-auto overflow-y-hidden active:cursor-grabbing ${className}`}
    >
      <div className="flex w-max items-stretch gap-4 px-1">
        {children}
        <div aria-hidden="true" className="flex items-stretch gap-4">
          {children}
        </div>
      </div>
    </div>
  );
}