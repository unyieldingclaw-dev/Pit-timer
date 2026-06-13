import AsyncStorage from '@react-native-async-storage/async-storage';
import { Timer, Settings } from '../types';

const TIMERS_KEY = '@grilltimer/timers';
const SETTINGS_KEY = '@grilltimer/settings';
const PRESETS_SIMPLE_KEY = '@grilltimer/presets_simple';
const PRESETS_STAGED_KEY = '@grilltimer/presets_staged';
const TIMER_STARTS_KEY = '@grilltimer/timer_starts';

export interface TimerStart {
  id: number;
  startedAt: number;
  type: 'simple' | 'staged' | 'stopwatch';
}

export async function saveTimers(timers: Timer[]): Promise<void> {
  await AsyncStorage.setItem(TIMERS_KEY, JSON.stringify(timers));
}

export async function loadTimers(): Promise<Timer[]> {
  const raw = await AsyncStorage.getItem(TIMERS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function loadSettings(): Promise<Settings | null> {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function saveSimplePresets(presets: object[]): Promise<void> {
  await AsyncStorage.setItem(PRESETS_SIMPLE_KEY, JSON.stringify(presets));
}

export async function loadSimplePresets(): Promise<object[]> {
  const raw = await AsyncStorage.getItem(PRESETS_SIMPLE_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveStagedPresets(presets: object[]): Promise<void> {
  await AsyncStorage.setItem(PRESETS_STAGED_KEY, JSON.stringify(presets));
}

export async function loadStagedPresets(): Promise<object[]> {
  const raw = await AsyncStorage.getItem(PRESETS_STAGED_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveTimerStarts(starts: TimerStart[]): Promise<void> {
  await AsyncStorage.setItem(TIMER_STARTS_KEY, JSON.stringify(starts));
}

export async function loadTimerStarts(): Promise<TimerStart[]> {
  const raw = await AsyncStorage.getItem(TIMER_STARTS_KEY);
  return raw ? JSON.parse(raw) : [];
}
