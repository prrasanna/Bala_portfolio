import { useEffect, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

/**
 * Cycles through a list of role strings with a character-by-character typing
 * and deleting effect. Falls back to a static role under prefers-reduced-motion.
 */
export function useTypingRole(
  roles,
  {
    typeSpeed = 85,
    deleteSpeed = 48,
    pauseMs = 1500,
    betweenRolesMs = 300,
    reducedMotionFallback,
  } = {}
) {
  const prefersReduced = useReducedMotion();
  const safeRoles = Array.isArray(roles) && roles.length > 0 ? roles : [''];
  const fallbackText =
    reducedMotionFallback ?? safeRoles[safeRoles.length - 1] ?? '';

  const [roleIndex, setRoleIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState(() =>
    prefersReduced ? fallbackText : ''
  );
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayedText(fallbackText);
      return undefined;
    }

    const currentRole = safeRoles[roleIndex % safeRoles.length];
    let delay = isDeleting ? deleteSpeed : typeSpeed;

    if (!isDeleting && displayedText === currentRole) {
      delay = pauseMs;
    } else if (isDeleting && displayedText === '') {
      delay = betweenRolesMs;
    }

    const timerId = window.setTimeout(() => {
      if (!isDeleting) {
        if (displayedText.length < currentRole.length) {
          setDisplayedText(currentRole.slice(0, displayedText.length + 1));
        } else {
          setIsDeleting(true);
        }
      } else if (displayedText.length > 0) {
        setDisplayedText(currentRole.slice(0, displayedText.length - 1));
      } else {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % safeRoles.length);
      }
    }, delay);

    return () => window.clearTimeout(timerId);
  }, [
    prefersReduced,
    fallbackText,
    safeRoles,
    roleIndex,
    displayedText,
    isDeleting,
    typeSpeed,
    deleteSpeed,
    pauseMs,
    betweenRolesMs,
  ]);

  return {
    text: prefersReduced ? fallbackText : displayedText,
    isReduced: prefersReduced,
  };
}
