import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { getTodayISO } from '../data/seedTasks.js';

const DAILY_REMINDER_ID = 900001;
const TEST_REMINDER_ID = 900002;
const CHANNEL_ID = 'mudichu_reminders';

function hashIdToInt(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  const positive = Math.abs(hash) % 800000;
  return 1000 + positive;
}

export async function ensureNotificationChannel() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: 'Task Reminders',
      description: 'Reminders for incomplete tasks in Mudichu',
      importance: 4,
      visibility: 1,
    });
  } catch {
    // ignore if channel already exists or unsupported
  }
}

export async function checkReminderPermission() {
  if (Capacitor.isNativePlatform()) {
    const res = await LocalNotifications.checkPermissions();
    return res?.display === 'granted';
  }
  if (typeof Notification !== 'undefined') {
    return Notification.permission === 'granted';
  }
  return false;
}

export async function requestReminderPermission() {
  if (Capacitor.isNativePlatform()) {
    await ensureNotificationChannel();
    const res = await LocalNotifications.requestPermissions();
    return res?.display === 'granted';
  }
  if (typeof Notification !== 'undefined') {
    const res = await Notification.requestPermission();
    return res === 'granted';
  }
  return false;
}

export async function syncSmartReminders(tasks, reminderSettings) {
  if (!Capacitor.isNativePlatform()) return;
  const granted = await checkReminderPermission();
  if (!granted) return;

  await ensureNotificationChannel();

  // Clear previously scheduled Mudichu reminders (keep test ID untouched)
  try {
    const pending = await LocalNotifications.getPending();
    const toCancel = (pending?.notifications || [])
      .filter((n) => n.id !== TEST_REMINDER_ID)
      .map((n) => ({ id: n.id }));
    if (toCancel.length > 0) {
      await LocalNotifications.cancel({ notifications: toCancel });
    }
  } catch {
    // ignore
  }

  const now = new Date();
  const notifications = [];

  // 1. Per-task reminders for incomplete tasks with a due date + reminderTime
  for (const task of tasks) {
    if (task.completed || !task.dueDate || !task.reminderTime) continue;
    const [y, m, d] = task.dueDate.split('-').map(Number);
    const [hh, mm] = task.reminderTime.split(':').map(Number);
    if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) continue;
    const fireAt = new Date(y, m - 1, d, hh, mm, 0);
    if (fireAt.getTime() > now.getTime() + 5000) {
      notifications.push({
        id: hashIdToInt(task.id),
        title: 'Mudichu Task Reminder',
        body: task.title,
        channelId: CHANNEL_ID,
        schedule: { at: fireAt, allowWhileIdle: true },
      });
    }
  }

  // 2. Daily summary reminder if user still has incomplete tasks for today / overdue
  if (reminderSettings?.enabled && reminderSettings?.dailyTime) {
    const today = getTodayISO();
    const pendingToday = tasks.filter(
      (t) => !t.completed && (!t.dueDate || t.dueDate <= today)
    );

    if (pendingToday.length > 0) {
      const [hh, mm] = reminderSettings.dailyTime.split(':').map(Number);
      if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
        const fireAt = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          hh,
          mm,
          0
        );
        if (fireAt.getTime() <= now.getTime() + 5000) {
          fireAt.setDate(fireAt.getDate() + 1);
        }
        const count = pendingToday.length;
        notifications.push({
          id: DAILY_REMINDER_ID,
          title: `You still have ${count} incomplete task${count === 1 ? '' : 's'}`,
          body: pendingToday[0].title + (count > 1 ? ` (+${count - 1} more)` : ''),
          channelId: CHANNEL_ID,
          schedule: { at: fireAt, allowWhileIdle: true },
        });
      }
    }
  }

  if (notifications.length > 0) {
    await LocalNotifications.schedule({ notifications });
  }
}

export async function sendTestReminder(pendingCount = 1) {
  const granted = await requestReminderPermission();
  if (!granted) {
    throw new Error('Please allow notification permission first.');
  }

  if (Capacitor.isNativePlatform()) {
    const fireAt = new Date(Date.now() + 5000);
    await LocalNotifications.schedule({
      notifications: [
        {
          id: TEST_REMINDER_ID,
          title: 'Mudichu Reminder Test',
          body:
            pendingCount > 0
              ? `You still have ${pendingCount} task${pendingCount === 1 ? '' : 's'} waiting!`
              : 'Reminders are working cleanly!',
          channelId: CHANNEL_ID,
          schedule: { at: fireAt, allowWhileIdle: true },
        },
      ],
    });
    return;
  }

  // Browser preview fallback
  window.setTimeout(() => {
    new Notification('Mudichu Reminder Test', {
      body:
        pendingCount > 0
          ? `You still have ${pendingCount} task${pendingCount === 1 ? '' : 's'} waiting!`
          : 'Reminders are working cleanly!',
    });
  }, 5000);
}

function timerIdForTask(taskId) {
  return 800000 + (hashIdToInt(taskId) % 90000);
}

export async function scheduleTaskTimerNotification(taskId, title, seconds) {
  if (!seconds || seconds <= 0) return;
  if (Capacitor.isNativePlatform()) {
    const granted = await requestReminderPermission();
    if (!granted) return;
    await ensureNotificationChannel();
    await LocalNotifications.schedule({
      notifications: [
        {
          id: timerIdForTask(taskId),
          title: 'Timer Finished — Mudichu',
          body: title,
          channelId: CHANNEL_ID,
          schedule: { at: new Date(Date.now() + seconds * 1000), allowWhileIdle: true },
        },
      ],
    });
  } else if (typeof Notification !== 'undefined' && Notification.permission !== 'granted') {
    Notification.requestPermission().catch(() => {});
  }
}

export async function cancelTaskTimerNotification(taskId) {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.cancel({
      notifications: [{ id: timerIdForTask(taskId) }],
    });
  } catch {
    // ignore
  }
}

export function notifyTimerFinishedInBrowser(title) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [587.33, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, now + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.16 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.36);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.38);
      });
    }
  } catch {
    // ignore audio restrictions
  }

  if (!Capacitor.isNativePlatform() && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try {
      new Notification('Timer Finished — Mudichu', { body: title });
    } catch {
      // ignore
    }
  }
}
