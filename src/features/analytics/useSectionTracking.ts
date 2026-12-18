import { useEffect, useRef } from 'react';
import { trackEvent, trackingAllowed, onAnalyticsReady } from './client';
import type { SectionId } from './events';

// Survives route remounts and Strict Mode; a full page load resets it.
const viewed = new Set<SectionId>();

export function useSectionTracking(section: SectionId) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      !trackingAllowed() ||
      viewed.has(section) ||
      typeof IntersectionObserver === 'undefined'
    )
      return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let observer: IntersectionObserver;
    let observation = 0;
    const cancel = () => {
      clearTimeout(timer);
      timer = undefined;
    };
    const observe = () => {
      const currentObservation = ++observation;
      cancel();
      observer?.disconnect();
      if (document.hidden || viewed.has(section)) return;
      const height = element.getBoundingClientRect().height;
      // Half the viewport is enough for sections taller than the viewport.
      const threshold = height > 0 ? Math.min(0.5, window.innerHeight / height / 2) : 0.5;
      observer = new IntersectionObserver(
        (entries) => {
          if (currentObservation !== observation) return;
          const entry = entries[entries.length - 1];
          if (
            !entry ||
            document.hidden ||
            !entry.isIntersecting ||
            entry.intersectionRatio < threshold ||
            viewed.has(section)
          ) {
            cancel();
            return;
          }
          if (timer !== undefined) return;
          timer = setTimeout(() => {
            timer = undefined;
            if (
              !document.hidden &&
              !viewed.has(section) &&
              trackEvent('section-view', { section })
            ) {
              viewed.add(section);
              observer.disconnect();
            }
          }, 1000);
        },
        { threshold },
      );
      observer.observe(element);
    };
    observe();
    const unsubscribe = onAnalyticsReady(observe);
    document.addEventListener('visibilitychange', observe);
    window.addEventListener('resize', observe);
    return () => {
      observation++;
      cancel();
      unsubscribe();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', observe);
      window.removeEventListener('resize', observe);
    };
  }, [section]);
  return ref;
}
