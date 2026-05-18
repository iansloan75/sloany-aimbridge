import { useState, useCallback } from 'react';

const TWEAKS_KEY = 'captain-sloan-tweaks';
const TASKS_KEY  = 'captain-sloan-tasks';
const DONE_KEY   = 'captain-sloan-completed';

export function useTweaks(defaults) {
  const [values, setValues] = useState(() => {
    try {
      const stored = localStorage.getItem(TWEAKS_KEY);
      return stored ? { ...defaults, ...JSON.parse(stored) } : defaults;
    } catch {
      return defaults;
    }
  });

  const setTweak = useCallback((keyOrEdits, val) => {
    const edits = typeof keyOrEdits === 'object' && keyOrEdits !== null
      ? keyOrEdits
      : { [keyOrEdits]: val };
    setValues(prev => {
      const next = { ...prev, ...edits };
      try { localStorage.setItem(TWEAKS_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  return [values, setTweak];
}

export function usePersistedTasks(initializer) {
  const [tasks, _setTasks] = useState(() =>
    typeof initializer === 'function' ? initializer() : initializer
  );

  const setTasks = useCallback((updater) => {
    _setTasks(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try { localStorage.setItem(TASKS_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  return [tasks, setTasks];
}

export function usePersistedCompleted(initializer) {
  const [completed, _setCompleted] = useState(() =>
    typeof initializer === 'function' ? initializer() : initializer
  );

  const setCompleted = useCallback((updater) => {
    _setCompleted(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try { localStorage.setItem(DONE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  return [completed, setCompleted];
}
