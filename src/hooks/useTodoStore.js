import { useState, useEffect, useCallback, useRef } from 'react';
import {
  createStarterTasks,
  getTodayISO,
  getOffsetISO,
  getNextRecurringDate,
} from '../data/seedTasks.js';
import { getTheme } from '../data/themes.js';
import {
  checkReminderPermission,
  requestReminderPermission,
  syncSmartReminders,
  scheduleTaskTimerNotification,
  cancelTaskTimerNotification,
  notifyTimerFinishedInBrowser,
} from '../lib/reminders.js';
import {
  fetchCloudTodoState,
  upsertCloudTask,
  upsertCloudTasksBulk,
  deleteCloudTask,
  clearCloudCompletedTasks,
  upsertCloudReminderSettings,
} from '../lib/cloudSync.js';
import { syncAndroidWidget, triggerHaptic } from '../lib/mudichuBridge.js';

const STORAGE_KEYS = {
  tasks: 'mudichu_tasks_v1',
  theme: 'mudichu_theme_v1',
  reminders: 'mudichu_reminders_v1',
  timers: 'mudichu_timers_v1',
  history: 'mudichu_history_v1',
  lock: 'mudichu_lock_v1',
};

const DEFAULT_REMINDERS = {
  enabled: true,
  dailyTime: '20:00',
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function useTodoStore(user) {
  const userId = user?.id || null;
  const [tasks, setTasks] = useState(() => {
    const saved = loadJSON(STORAGE_KEYS.tasks, null);
    return Array.isArray(saved) ? saved : createStarterTasks();
  });
  const [syncStatus, setSyncStatus] = useState(userId ? 'syncing' : 'local');
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const [themeId, setThemeId] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      return getTheme(saved).id;
    } catch {
      return 'sapphire';
    }
  });

  const [reminderSettings, setReminderSettings] = useState(() => ({
    ...DEFAULT_REMINDERS,
    ...loadJSON(STORAGE_KEYS.reminders, {}),
  }));

  const [reminderPermission, setReminderPermission] = useState(false);

  const [timers, setTimers] = useState(() => loadJSON(STORAGE_KEYS.timers, {}));
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [history, setHistory] = useState(() => loadJSON(STORAGE_KEYS.history, {}));
  const [lockSettings, setLockSettings] = useState(() => ({
    enabled: false,
    pin: '',
    useBiometric: false,
    ...loadJSON(STORAGE_KEYS.lock, {}),
  }));
  const remindersRef = useRef(reminderSettings);
  remindersRef.current = reminderSettings;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lock, JSON.stringify(lockSettings));
    } catch {
      // ignore
    }
  }, [lockSettings]);

  useEffect(() => {
    syncAndroidWidget(tasks).catch(() => {});
  }, [tasks]);

  const runSync = useCallback(
    async (task) => {
      if (!userId) return;
      setSyncStatus('syncing');
      try {
        await task();
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    },
    [userId]
  );

  const syncNow = useCallback(
    async (mergeLocalIfEmpty = false) => {
      if (!userId) return;
      setSyncStatus('syncing');
      try {
        const cloud = await fetchCloudTodoState(userId);
        if (cloud.tasks.length > 0) {
          setTasks(cloud.tasks);
        } else if (mergeLocalIfEmpty && tasksRef.current.length > 0) {
          await upsertCloudTasksBulk(userId, tasksRef.current);
        }
        if (cloud.reminderSettings) {
          setReminderSettings(cloud.reminderSettings);
        } else if (mergeLocalIfEmpty) {
          await upsertCloudReminderSettings(userId, remindersRef.current);
        }
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    },
    [userId]
  );

  useEffect(() => {
    if (!userId) {
      setSyncStatus('local');
      return;
    }
    syncNow(true);
  }, [userId, syncNow]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.timers, JSON.stringify(timers));
    } catch {
      // ignore
    }
  }, [timers]);

  useEffect(() => {
    checkReminderPermission().then(setReminderPermission).catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(reminderSettings));
    } catch {
      // ignore quota errors
    }
  }, [reminderSettings]);

  useEffect(() => {
    syncSmartReminders(tasks, reminderSettings).catch(() => {});
  }, [tasks, reminderSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
    } catch {
      // ignore quota errors
    }
  }, [tasks]);

  useEffect(() => {
    const meta = getTheme(themeId);
    document.documentElement.setAttribute('data-theme', meta.id);
    const themeTag = document.querySelector('meta[name="theme-color"]');
    if (themeTag) themeTag.setAttribute('content', meta.themeColor);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, meta.id);
    } catch {
      // ignore quota errors
    }
  }, [themeId]);

  const addTask = useCallback((payload) => {
    const title = String(payload.title || '').trim().slice(0, 140);
    if (!title) return null;
    const next = {
      id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      note: String(payload.note || '').trim().slice(0, 600),
      category: payload.category || 'personal',
      priority: payload.priority || 'medium',
      dueDate: payload.dueDate ?? getTodayISO(),
      reminderTime: payload.reminderTime || '',
      timerMinutes: Math.max(0, Number(payload.timerMinutes) || 0),
      repeat: payload.repeat || 'none',
      pinned: Boolean(payload.pinned),
      completed: false,
      completedAt: null,
      createdAt: Date.now(),
      subtasks: Array.isArray(payload.subtasks) ? payload.subtasks : [],
    };
    setTasks((prev) => [next, ...prev]);
    if (userId) runSync(() => upsertCloudTask(userId, next));
    return next;
  }, [userId, runSync]);

  const updateTask = useCallback(
    (id, updates) => {
      let updated = null;
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          updated = {
            ...t,
            ...updates,
            title:
              updates.title !== undefined
                ? String(updates.title).trim().slice(0, 140) || t.title
                : t.title,
            note:
              updates.note !== undefined
                ? String(updates.note).trim().slice(0, 600)
                : t.note,
          };
          return updated;
        })
      );
      if (userId && updated) {
        const snap = updated;
        runSync(() => upsertCloudTask(userId, snap));
      }
    },
    [userId, runSync]
  );

  const toggleTask = useCallback(
    (id) => {
      let toggledTo = false;
      let updated = null;
      let spawnedNext = null;

      setTasks((prev) => {
        const list = prev.map((t) => {
          if (t.id !== id) return t;
          toggledTo = !t.completed;
          updated = {
            ...t,
            completed: toggledTo,
            completedAt: toggledTo ? Date.now() : null,
          };
          if (toggledTo && t.repeat && t.repeat !== 'none') {
            const nextDue = getNextRecurringDate(t.dueDate, t.repeat);
            spawnedNext = {
              ...t,
              id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              dueDate: nextDue,
              completed: false,
              completedAt: null,
              createdAt: Date.now(),
              subtasks: (t.subtasks || []).map((s) => ({ ...s, done: false })),
            };
          }
          return updated;
        });
        return spawnedNext ? [spawnedNext, ...list] : list;
      });

      if (toggledTo) {
        triggerHaptic('success');
        cancelTaskTimerNotification(id).catch(() => {});
        const today = getTodayISO();
        setHistory((prev) => ({
          ...prev,
          [today]: (prev[today] || 0) + 1,
        }));
      } else {
        triggerHaptic('light');
      }

      if (userId && updated) {
        const toSync = spawnedNext ? [updated, spawnedNext] : [updated];
        runSync(() => upsertCloudTasksBulk(userId, toSync));
      }
      return { toggledTo, spawnedNext };
    },
    [userId, runSync]
  );

  const snoozeToTomorrow = useCallback(
    (id) => {
      const tomorrow = getOffsetISO(1);
      let updated = null;
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          updated = { ...t, dueDate: tomorrow };
          return updated;
        })
      );
      triggerHaptic('medium');
      if (userId && updated) {
        const snap = updated;
        runSync(() => upsertCloudTask(userId, snap));
      }
    },
    [userId, runSync]
  );

  const rescheduleOverdueToToday = useCallback(() => {
    const today = getTodayISO();
    const changed = [];
    setTasks((prev) =>
      prev.map((t) => {
        if (!t.completed && t.dueDate && t.dueDate < today) {
          const next = { ...t, dueDate: today };
          changed.push(next);
          return next;
        }
        return t;
      })
    );
    triggerHaptic('medium');
    if (userId && changed.length > 0) {
      runSync(() => upsertCloudTasksBulk(userId, changed));
    }
    return changed.length;
  }, [userId, runSync]);

  const togglePin = useCallback(
    (id) => {
      let updated = null;
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          updated = { ...t, pinned: !t.pinned };
          return updated;
        })
      );
      if (userId && updated) {
        const snap = updated;
        runSync(() => upsertCloudTask(userId, snap));
      }
    },
    [userId, runSync]
  );

  const toggleSubtask = useCallback(
    (taskId, subtaskId) => {
      let updated = null;
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t;
          updated = {
            ...t,
            subtasks: (t.subtasks || []).map((st) =>
              st.id === subtaskId ? { ...st, done: !st.done } : st
            ),
          };
          return updated;
        })
      );
      if (userId && updated) {
        const snap = updated;
        runSync(() => upsertCloudTask(userId, snap));
      }
    },
    [userId, runSync]
  );

  const deleteTask = useCallback(
    (id) => {
      let removed = null;
      setTasks((prev) => {
        removed = prev.find((t) => t.id === id) || null;
        return prev.filter((t) => t.id !== id);
      });
      if (userId) runSync(() => deleteCloudTask(userId, id));
      return removed;
    },
    [userId, runSync]
  );

  const restoreTask = useCallback(
    (task) => {
      if (!task) return;
      setTasks((prev) => {
        if (prev.some((t) => t.id === task.id)) return prev;
        return [task, ...prev];
      });
      if (userId) runSync(() => upsertCloudTask(userId, task));
    },
    [userId, runSync]
  );

  const clearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((t) => !t.completed));
    if (userId) runSync(() => clearCloudCompletedTasks(userId));
  }, [userId, runSync]);

  const updateReminderSettings = useCallback(
    (partial) => {
      setReminderSettings((prev) => {
        const next = { ...prev, ...partial };
        if (userId) runSync(() => upsertCloudReminderSettings(userId, next));
        return next;
      });
    },
    [userId, runSync]
  );

  const askReminderPermission = useCallback(async () => {
    const granted = await requestReminderPermission();
    setReminderPermission(granted);
    if (granted) {
      await syncSmartReminders(tasks, reminderSettings).catch(() => {});
    }
    return granted;
  }, [tasks, reminderSettings]);

  const startTaskTimer = useCallback(
    (task) => {
      if (!task) return;
      const existing = timers[task.id];
      const defaultSecs = (Number(task.timerMinutes) || 25) * 60;
      const secs =
        existing && !existing.running && existing.remainingSec > 0
          ? existing.remainingSec
          : defaultSecs;
      const endAt = Date.now() + secs * 1000;
      setNowMs(Date.now());
      setTimers((prev) => ({
        ...prev,
        [task.id]: { remainingSec: secs, running: true, endAt },
      }));
      scheduleTaskTimerNotification(task.id, task.title, secs).catch(() => {});
    },
    [timers]
  );

  const pauseTaskTimer = useCallback((taskId) => {
    setTimers((prev) => {
      const cur = prev[taskId];
      if (!cur || !cur.running) return prev;
      const left = Math.max(0, Math.ceil((cur.endAt - Date.now()) / 1000));
      return {
        ...prev,
        [taskId]: { remainingSec: left, running: false, endAt: null },
      };
    });
    cancelTaskTimerNotification(taskId).catch(() => {});
  }, []);

  const resetTaskTimer = useCallback((task) => {
    if (!task) return;
    const defaultSecs = (Number(task.timerMinutes) || 25) * 60;
    setTimers((prev) => ({
      ...prev,
      [task.id]: { remainingSec: defaultSecs, running: false, endAt: null },
    }));
    cancelTaskTimerNotification(task.id).catch(() => {});
  }, []);

  const tickTimers = useCallback(
    (onFinish) => {
      const hasRunning = Object.values(timers).some((t) => t?.running);
      if (!hasRunning) return undefined;
      const id = window.setInterval(() => {
        const current = Date.now();
        setNowMs(current);
        const finishedIds = Object.entries(timers)
          .filter(([, st]) => st?.running && st.endAt <= current)
          .map(([tid]) => tid);
        if (finishedIds.length > 0) {
          setTimers((prev) => {
            const copy = { ...prev };
            finishedIds.forEach((tid) => {
              copy[tid] = { remainingSec: 0, running: false, endAt: null };
            });
            return copy;
          });
          finishedIds.forEach((tid) => {
            const t = tasks.find((x) => x.id === tid);
            if (t) {
              notifyTimerFinishedInBrowser(t.title);
              onFinish?.(t);
            }
          });
        }
      }, 1000);
      return () => window.clearInterval(id);
    },
    [timers, tasks]
  );

  return {
    tasks,
    syncStatus,
    syncNow,
    themeId,
    setThemeId,
    reminderSettings,
    reminderPermission,
    history,
    lockSettings,
    setLockSettings,
    timers,
    nowMs,
    startTaskTimer,
    pauseTaskTimer,
    resetTaskTimer,
    tickTimers,
    updateReminderSettings,
    askReminderPermission,
    addTask,
    updateTask,
    toggleTask,
    snoozeToTomorrow,
    rescheduleOverdueToToday,
    togglePin,
    toggleSubtask,
    deleteTask,
    restoreTask,
    clearCompleted,
  };
}
