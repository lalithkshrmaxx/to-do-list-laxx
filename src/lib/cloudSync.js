import { supabase } from './supabase.js';

function taskToRow(task, userId) {
  return {
    id: task.id,
    user_id: userId,
    title: String(task.title || '').slice(0, 140),
    note: String(task.note || '').slice(0, 600),
    category: task.category || 'personal',
    priority: task.priority || 'medium',
    due_date: task.dueDate || '',
    reminder_time: task.reminderTime || '',
    timer_minutes: Math.max(0, Math.min(480, Number(task.timerMinutes) || 0)),
    repeat: task.repeat || 'none',
    pinned: Boolean(task.pinned),
    completed: Boolean(task.completed),
    completed_at: task.completedAt || null,
    created_at: task.createdAt || Date.now(),
    subtasks: Array.isArray(task.subtasks) ? task.subtasks : [],
  };
}

function rowToTask(row) {
  return {
    id: row.id,
    title: row.title,
    note: row.note || '',
    category: row.category || 'personal',
    priority: row.priority || 'medium',
    dueDate: row.due_date || '',
    reminderTime: row.reminder_time || '',
    timerMinutes: Number(row.timer_minutes) || 0,
    repeat: row.repeat || 'none',
    pinned: Boolean(row.pinned),
    completed: Boolean(row.completed),
    completedAt: row.completed_at ? Number(row.completed_at) : null,
    createdAt: row.created_at ? Number(row.created_at) : Date.now(),
    subtasks: Array.isArray(row.subtasks) ? row.subtasks : [],
  };
}

export async function fetchCloudTodoState(userId) {
  if (!supabase || !userId) throw new Error('Not signed in');
  const [tasksRes, settingsRes] = await Promise.all([
    supabase
      .from('tasks')
      .select('id, title, note, category, priority, due_date, reminder_time, timer_minutes, repeat, pinned, completed, completed_at, created_at, subtasks')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('mudichu_settings')
      .select('reminder_enabled, daily_time')
      .eq('user_id', userId)
      .maybeSingle(),
  ]);

  if (tasksRes.error) throw tasksRes.error;
  if (settingsRes.error) throw settingsRes.error;

  return {
    tasks: (tasksRes.data || []).map(rowToTask),
    reminderSettings: settingsRes.data
      ? {
          enabled: Boolean(settingsRes.data.reminder_enabled),
          dailyTime: settingsRes.data.daily_time || '20:00',
        }
      : null,
  };
}

export async function upsertCloudTask(userId, task) {
  if (!supabase || !userId || !task) return;
  const { error } = await supabase
    .from('tasks')
    .upsert(taskToRow(task, userId), { onConflict: 'user_id,id' });
  if (error) throw error;
}

export async function upsertCloudTasksBulk(userId, tasks) {
  if (!supabase || !userId || !tasks?.length) return;
  const rows = tasks.map((t) => taskToRow(t, userId));
  for (let i = 0; i < rows.length; i += 200) {
    const { error } = await supabase
      .from('tasks')
      .upsert(rows.slice(i, i + 200), { onConflict: 'user_id,id' });
    if (error) throw error;
  }
}

export async function deleteCloudTask(userId, taskId) {
  if (!supabase || !userId || !taskId) return;
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('user_id', userId)
    .eq('id', taskId);
  if (error) throw error;
}

export async function clearCloudCompletedTasks(userId) {
  if (!supabase || !userId) return;
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('user_id', userId)
    .eq('completed', true);
  if (error) throw error;
}

export async function upsertCloudReminderSettings(userId, settings) {
  if (!supabase || !userId || !settings) return;
  const { error } = await supabase.from('mudichu_settings').upsert(
    {
      user_id: userId,
      reminder_enabled: Boolean(settings.enabled),
      daily_time: settings.dailyTime || '20:00',
    },
    { onConflict: 'user_id' }
  );
  if (error) throw error;
}
