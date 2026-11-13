import * as Notifications from 'expo-notifications';

import { he } from '../strings/he';

// Show the rest-timer alert even when the app is in the foreground.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: false,
  }),
});

let permissionAsked = false;

export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (permissionAsked) return false;
  permissionAsked = true;
  const res = await Notifications.requestPermissionsAsync();
  return res.granted;
}

/** Local notification at the end of a rest period (works while the phone is locked). */
export async function scheduleRestDone(seconds: number): Promise<string | null> {
  try {
    if (!(await ensureNotificationPermission())) return null;
    return await Notifications.scheduleNotificationAsync({
      content: { title: he.workout.restDoneTitle, body: he.workout.restDoneBody, sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.max(1, seconds) },
    });
  } catch (e) {
    console.warn('[notifications]', e);
    return null;
  }
}

export async function cancelNotification(id: string | null | undefined) {
  if (!id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // ignore
  }
}
