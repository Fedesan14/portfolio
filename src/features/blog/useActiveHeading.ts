import { useEffect, useState } from 'react';
import type { ArticleHeading } from './types';

export function useActiveHeading(headings: ArticleHeading[]) {
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const elements = headings
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (!elements.length) return;

    let frame = 0;
    let disposed = false;
    const update = () => {
      frame = 0;
      const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
      const scrollPadding =
        parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const readingLine = Math.max(headerBottom, scrollPadding) + 24;
      let currentId = '';
      for (const element of elements) {
        if (element.getBoundingClientRect().top > readingLine) break;
        currentId = element.id;
      }

      // A short final section may never reach the reading line before the page ends.
      if (
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      )
        currentId = elements[elements.length - 1]!.id;

      setActiveId(currentId);
    };
    const schedule = () => {
      if (!disposed && !frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    document.fonts.ready.then(schedule);
    const observer = new ResizeObserver(schedule);
    const article = elements[0]!.closest('article');
    if (article) observer.observe(article);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
    };
  }, [headings]);

  return activeId;
}
