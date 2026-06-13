export const IDLE = 'idle' as const;
export const RUNNING = 'running' as const;
export const PAUSED = 'paused' as const;
export const DONE = 'done' as const;

export type TimerStatus = 'idle' | 'running' | 'paused' | 'done';

export interface Stage {
  name: string;
  instruction: string;
  duration: number;
  remaining: number;
}

export interface SimpleTimer {
  id: number;
  type: 'simple';
  name: string;
  zone: string;
  totalDuration: number;
  remaining: number;
  repeat: number;
  flipsDone: number;
  color: string;
  status: TimerStatus;
}

export interface StagedTimer {
  id: number;
  type: 'staged';
  name: string;
  zone: string;
  stages: Stage[];
  currentStage: number;
  color: string;
  status: TimerStatus;
}

export interface StopwatchTimer {
  id: number;
  type: 'stopwatch';
  name: string;
  zone: string;
  elapsed: number;
  color: string;
  status: TimerStatus;
}

export type Timer = SimpleTimer | StagedTimer | StopwatchTimer;

export interface Settings {
  autoLock: boolean;
  resetAfter: number;
  sound: string;
  theme: 'dark' | 'light';
}

export interface SimplePreset {
  name: string;
  zone: string;
  duration: number;
  repeat: number;
}

export interface StagedPresetStage {
  name: string;
  instruction: string;
  duration: number;
}

export interface StagedPreset {
  name: string;
  stages: StagedPresetStage[];
}
