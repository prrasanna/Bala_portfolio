import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useTypingRole } from '../hooks/useTypingRole';

const ROLES = ['Frontend Developer', 'Full Stack Developer'];

describe('useTypingRole', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('types, pauses, deletes, switches between both roles, and loops continuously', () => {
    vi.useFakeTimers();

    const { result } = renderHook(() =>
      useTypingRole(ROLES, {
        typeSpeed: 10,
        deleteSpeed: 5,
        pauseMs: 50,
        betweenRolesMs: 20,
      })
    );

    expect(result.current.isReduced).toBe(false);
    expect(result.current.text).toBe('');

    // Type "Frontend Developer"
    for (let i = 0; i < ROLES[0].length; i += 1) {
      act(() => {
        vi.advanceTimersByTime(10);
      });
    }
    expect(result.current.text).toBe('Frontend Developer');

    // Pause then delete all characters
    act(() => {
      vi.advanceTimersByTime(50);
    });
    for (let i = 0; i < ROLES[0].length; i += 1) {
      act(() => {
        vi.advanceTimersByTime(5);
      });
    }
    expect(result.current.text).toBe('');

    // Pause between roles then type "Full Stack Developer"
    act(() => {
      vi.advanceTimersByTime(20);
    });
    for (let i = 0; i < ROLES[1].length; i += 1) {
      act(() => {
        vi.advanceTimersByTime(10);
      });
    }
    expect(result.current.text).toBe('Full Stack Developer');

    // Pause, delete, and confirm continuous loop back to "Frontend Developer"
    act(() => {
      vi.advanceTimersByTime(50);
    });
    for (let i = 0; i < ROLES[1].length; i += 1) {
      act(() => {
        vi.advanceTimersByTime(5);
      });
    }
    expect(result.current.text).toBe('');

    act(() => {
      vi.advanceTimersByTime(20);
    });
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(result.current.text).toBe('F');
  });

  it('renders static fallback immediately under prefers-reduced-motion', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query.includes('prefers-reduced-motion: reduce'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

    const { result } = renderHook(() => useTypingRole(ROLES));
    expect(result.current.isReduced).toBe(true);
    expect(result.current.text).toBe('Full Stack Developer');

    window.matchMedia = originalMatchMedia;
  });
});
