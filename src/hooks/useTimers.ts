import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  Timer,
  SimpleTimer,
  StagedTimer,
  StopwatchTimer,
  RUNNING,
  PAUSED,
  DONE,
  IDLE,
  Settings,
} from '../types';
import { saveTimers, loadTimers, saveTimerStarts, loadTimerStarts } from '../utils/storage';

const DEFAULT_SETTINGS: Settings = {
  autoLock: true,
  resetAfter: 5,
  sound: 'Beeps',
  theme: 'dark',
};

export function useTimers() {
  const [timers, setTimers] = useState<Timer[]>([]);
  const [initialized, setInitialized] = useState(false);
  const appStateRef = useRef<AppStateStatus>('active');

  // Load persisted timers on mount
  useEffect(() => {
    loadTimers().then((saved) => {
      if (saved.length > 0) setTimers(saved);
      setInitialized(true);
    });
  }, []);

  // Reconcile elapsed time when app comes back to foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (nextState) => {
      if (appStateRef.current !== 'active' && nextState === 'active') {
        const starts = await loadTimerStarts();
        if (starts.length === 0) return;
        const now = Date.now();
        setTimers((prev) =>
          prev.map((t) => {
            if (t.status !== RUNNING) return t;
            const entry = starts.find((s) => s.id === t.id);
            if (!entry) return t;
            const elapsed = Math.floor((now - entry.startedAt) / 1000);
            if (t.type === 'stopwatch') {
              return { ...t, elapsed: t.elapsed + elapsed };
            }
            if (t.type === 'simple') {
              const newRemaining = Math.max(0, t.remaining - elapsed);
              return newRemaining === 0
                ? { ...t, remaining: 0, status: DONE }
                : { ...t, remaining: newRemaining };
            }
            if (t.type === 'staged') {
              let remaining = elapsed;
              let stages = [...t.stages];
              let currentStage = t.currentStage;
              while (remaining > 0 && currentStage < stages.length) {
                if (stages[currentStage].remaining > remaining) {
                  stages[currentStage] = {
                    ...stages[currentStage],
                    remaining: stages[currentStage].remaining - remaining,
                  };
                  remaining = 0;
                } else {
                  remaining -= stages[currentStage].remaining;
                  stages[currentStage] = { ...stages[currentStage], remaining: 0 };
                  if (currentStage < stages.length - 1) {
                    currentStage++;
                  } else {
                    return { ...t, stages, currentStage, status: DONE };
                  }
                }
              }
              return { ...t, stages, currentStage };
            }
            return t;
          })
        );
      }
      appStateRef.current = nextState;
    });
    return () => sub.remove();
  }, []);

  // Persist timers whenever they change
  useEffect(() => {
    if (!initialized) return;
    saveTimers(timers);
    // Track start times for background reconciliation
    const starts = timers
      .filter((t) => t.status === RUNNING)
      .map((t) => ({ id: t.id, startedAt: Date.now(), type: t.type }));
    saveTimerStarts(starts);
  }, [timers, initialized]);

  // Foreground tick — 1s interval
  useEffect(() => {
    const id = setInterval(() => {
      setTimers((prev) =>
        prev.map((t) => {
          if (t.status !== RUNNING) return t;
          if (t.type === 'stopwatch') return { ...t, elapsed: t.elapsed + 1 };
          if (t.type === 'simple') {
            if (t.remaining <= 1) return { ...t, remaining: 0, status: DONE };
            return { ...t, remaining: t.remaining - 1 };
          }
          if (t.type === 'staged') {
            const stage = t.stages[t.currentStage];
            if (stage.remaining <= 1) {
              return {
                ...t,
                stages: t.stages.map((s, i) =>
                  i === t.currentStage ? { ...s, remaining: 0 } : s
                ),
                status: DONE,
              };
            }
            return {
              ...t,
              stages: t.stages.map((s, i) =>
                i === t.currentStage ? { ...s, remaining: s.remaining - 1 } : s
              ),
            };
          }
          return t;
        })
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Auto-reset done timers
  useEffect(() => {
    // stored in settings — placeholder, driven from HomeScreen
  }, []);

  const onToggle = useCallback((id: number) => {
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        if (t.type === 'stopwatch') {
          return t.status === RUNNING ? { ...t, status: PAUSED } : { ...t, status: RUNNING };
        }
        if (t.type === 'simple') {
          if (t.status === DONE) {
            return t.flipsDone < t.repeat
              ? { ...t, status: RUNNING }
              : { ...t, status: IDLE, remaining: t.totalDuration, flipsDone: 0 };
          }
          return t.status === RUNNING ? { ...t, status: PAUSED } : { ...t, status: RUNNING };
        }
        if (t.type === 'staged') {
          if (t.status === DONE) {
            const next = t.currentStage + 1;
            return next < t.stages.length
              ? { ...t, currentStage: next, status: RUNNING }
              : {
                  ...t,
                  status: IDLE,
                  currentStage: 0,
                  stages: t.stages.map((s) => ({ ...s, remaining: s.duration })),
                };
          }
          return t.status === RUNNING ? { ...t, status: PAUSED } : { ...t, status: RUNNING };
        }
        return t;
      })
    );
  }, []);

  const onReset = useCallback((id: number) => {
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        if (t.type === 'stopwatch') return { ...t, status: IDLE, elapsed: 0 };
        if (t.type === 'simple') return { ...t, status: IDLE, remaining: t.totalDuration, flipsDone: 0 };
        return {
          ...t,
          status: IDLE,
          currentStage: 0,
          stages: t.stages.map((s) => ({ ...s, remaining: s.duration })),
        };
      })
    );
  }, []);

  const onDelete = useCallback((id: number) => {
    setTimers((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const onAdd = useCallback((t: Timer) => {
    setTimers((prev) => [...prev, t]);
  }, []);

  return { timers, onToggle, onReset, onDelete, onAdd };
}
