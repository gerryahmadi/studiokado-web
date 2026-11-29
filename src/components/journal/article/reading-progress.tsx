"use client";

import { useEffect, useState } from "react";

export const ARTICLE_BODY_ID = "article-body";

/** 0–100: how far the reader has scrolled through the article body (#article-body). */
export function useReadProgress() {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const body = document.getElementById(ARTICLE_BODY_ID);
      if (!body) return;
      const rect = body.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const read = -rect.top + window.innerHeight * 0.4;
      setPercent(Math.round(Math.min(100, Math.max(0, total > 0 ? (read / total) * 100 : 100))));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return percent;
}

// 3px aloeswood bar fixed to the very top of the window.
export function ReadingProgress() {
  const percent = useReadProgress();
  return (
    <div
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]"
    >
      <div className="h-full bg-aloeswood transition-[width] duration-75 ease-out" style={{ width: `${percent}%` }} />
    </div>
  );
}
