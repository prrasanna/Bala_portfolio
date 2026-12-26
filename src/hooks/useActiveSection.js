import { useEffect, useState } from 'react';

/**
 * Tracks the currently active section using IntersectionObserver (no scroll listeners).
 * Maps intermediate non-nav sections to the nearest preceding nav link so the
 * active underline stays accurate while scrolling both down and up.
 *
 * @param {string[]} navHrefs - Ordered hash links present in the navbar (e.g. ['#hero', '#about', ...])
 * @param {string} [defaultHash='#hero']
 * @returns {[string, (hash: string) => void]}
 */
export function useActiveSection(navHrefs, defaultHash = '#hero') {
  const [activeHash, setActiveHash] = useState(defaultHash);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      !navHrefs.length
    ) {
      return undefined;
    }

    const navIdSet = new Set(navHrefs.map((href) => href.replace(/^#/, '')));
    const sections = Array.from(document.querySelectorAll('main > section[id]'));
    if (!sections.length) return undefined;

    // Build mapping: each section ID -> owning nav hash
    // Unlisted intermediate sections inherit the previous nav section; Contact clears nav highlight.
    const sectionToNavHash = new Map();
    let currentNavHash = defaultHash;

    for (const section of sections) {
      const id = section.id;
      if (navIdSet.has(id)) {
        currentNavHash = `#${id}`;
        sectionToNavHash.set(id, currentNavHash);
      } else if (id === 'contact') {
        sectionToNavHash.set(id, '#contact');
      } else {
        sectionToNavHash.set(id, currentNavHash);
      }
    }

    const intersectingIds = new Set();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            intersectingIds.add(entry.target.id);
          } else {
            intersectingIds.delete(entry.target.id);
          }
        }

        if (intersectingIds.size === 0) return;

        // Pick the last (lowest in DOM order) intersecting section inside the reading band
        let nextHash = null;
        for (const section of sections) {
          if (intersectingIds.has(section.id)) {
            nextHash = sectionToNavHash.get(section.id) || null;
          }
        }

        if (nextHash) {
          setActiveHash((prev) => (prev === nextHash ? prev : nextHash));
        }
      },
      {
        rootMargin: '-96px 0px -55% 0px',
        threshold: 0,
      }
    );

    for (const section of sections) {
      observer.observe(section);
    }

    return () => observer.disconnect();
  }, [navHrefs, defaultHash]);

  return [activeHash, setActiveHash];
}
