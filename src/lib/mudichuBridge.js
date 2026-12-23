import { Capacitor, registerPlugin } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { getTodayISO } from '../data/seedTasks.js';

const MudichuBridge = registerPlugin('MudichuBridge');
const isNativeAndroid = () => Capacitor.getPlatform() === 'android';

export async function triggerHaptic(kind = 'light') {
  try {
    if (Capacitor.isNativePlatform()) {
      if (kind === 'success') {
        await Haptics.notification({ type: NotificationType.Success });
      } else if (kind === 'medium') {
        await Haptics.impact({ style: ImpactStyle.Medium });
      } else {
        await Haptics.impact({ style: ImpactStyle.Light });
      }
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(kind === 'success' ? [12, 40, 18] : 10);
    }
  } catch {
    // ignore haptic errors on unsupported devices
  }
}

export async function syncAndroidWidget(tasks) {
  if (!isNativeAndroid()) return;
  try {
    const today = getTodayISO();
    const pendingToday = tasks.filter(
      (t) => !t.completed && (!t.dueDate || t.dueDate <= today)
    );
    const payload = {
      pendingCount: pendingToday.length,
      items: pendingToday.slice(0, 4).map((t) => ({
        id: t.id,
        title: t.title,
        priority: t.priority,
      })),
    };
    await MudichuBridge.updateWidget({ payloadJson: JSON.stringify(payload) });
  } catch {
    // ignore widget errors
  }
}

export async function listenForVoiceTask() {
  if (isNativeAndroid()) {
    const res = await MudichuBridge.startVoiceInput({
      prompt: 'Speak a task for Mudichu',
    });
    return String(res?.text || '').trim();
  }

  const SpeechRecognition =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (!SpeechRecognition) {
    throw new Error('Voice input is not supported in this browser.');
  }

  return new Promise((resolve, reject) => {
    const rec = new SpeechRecognition();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    let settled = false;

    rec.onresult = (e) => {
      if (settled) return;
      settled = true;
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      resolve(transcript.trim());
    };
    rec.onerror = (e) => {
      if (settled) return;
      settled = true;
      reject(new Error(e?.error === 'not-allowed' ? 'Microphone permission denied.' : 'Voice recognition failed.'));
    };
    rec.onend = () => {
      if (!settled) {
        settled = true;
        resolve('');
      }
    };
    rec.start();
  });
}

export async function isBiometricSupported() {
  if (!isNativeAndroid()) return false;
  try {
    const res = await MudichuBridge.canAuthenticateBiometric();
    return Boolean(res?.available);
  } catch {
    return false;
  }
}

export async function promptBiometricUnlock() {
  if (!isNativeAndroid()) return false;
  const res = await MudichuBridge.authenticateBiometric({
    title: 'Unlock Mudichu',
    subtitle: 'Verify your identity to view your tasks',
  });
  return Boolean(res?.authenticated);
}
