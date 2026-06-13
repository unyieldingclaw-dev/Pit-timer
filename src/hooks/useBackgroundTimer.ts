import { useEffect } from 'react';
import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from 'expo-av';
import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import * as Notifications from 'expo-notifications';
import { Timer, RUNNING } from '../types';

const BACKGROUND_TASK = 'GRILLTIMER_BACKGROUND_CHECK';

// Define the background task (must be at module level, outside component)
TaskManager.defineTask(BACKGROUND_TASK, async () => {
  // Background fetch wakes the app briefly — nothing to do here since
  // reconciliation happens in useTimers via AppState change on foreground.
  return BackgroundFetch.BackgroundFetchResult.NewData;
});

// Configure notifications to display alarms even in do-not-disturb
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function setupAudioSession(): Promise<void> {
  await Audio.setAudioModeAsync({
    staysActiveInBackground: true,
    playsInSilentModeIOS: true,
    allowsRecordingIOS: false,
    interruptionModeIOS: InterruptionModeIOS.DuckOthers,
    shouldDuckAndroid: false,
    interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
    playThroughEarpieceAndroid: false,
  });
}

export async function scheduleAlarmNotification(timerId: number, name: string, delaySeconds: number): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: '🔔 GrillTimer',
      body: `${name} is done!`,
      sound: true,
      priority: Notifications.AndroidNotificationPriority.MAX,
    },
    trigger: { seconds: delaySeconds },
  });
}

export async function cancelAlarmNotification(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export function useBackgroundTimer(timers: Timer[]) {
  // Set up audio session on first running timer
  useEffect(() => {
    const hasRunning = timers.some((t) => t.status === RUNNING);
    if (hasRunning) {
      setupAudioSession().catch(console.warn);
    }
  }, [timers.some((t) => t.status === RUNNING)]);

  // Register background fetch on mount
  useEffect(() => {
    async function register() {
      try {
        await BackgroundFetch.registerTaskAsync(BACKGROUND_TASK, {
          minimumInterval: 60,
          stopOnTerminate: false,
          startOnBoot: true,
        });
      } catch {
        // Already registered or not supported — fine
      }
    }
    register();
  }, []);
}
