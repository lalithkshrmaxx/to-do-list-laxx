import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  Check,
  Plus,
  Search,
  Pin,
  Calendar,
  Flag,
  Trash2,
  ListTodo,
  Clock,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  SlidersHorizontal,
  Bell,
  Timer,
  Play,
  Pause,
  User,
} from 'lucide-react';
import { useTodoStore } from './hooks/useTodoStore.js';
import { useAuth } from './hooks/useAuth.js';
import { CATEGORIES, PRIORITIES, getCategory, getPriority } from './data/themes.js';
import { formatDueLabel, getTodayISO, isOverdue } from './data/seedTasks.js';
import { SplashIntro } from './components/SplashIntro.jsx';
import { TaskEditorPage } from './components/TaskEditorPage.jsx';
import { ProgressRing } from './components/ProgressRing.jsx';
import { ReminderModal } from './components/ReminderModal.jsx';
import { AccountModal } from './components/AccountModal.jsx';

const TABS = [
  { id: 'today', label: 'Today', icon: Sparkles },
  { id: 'upcoming', label: 'Upcoming', icon: Clock },
  { id: 'all', label: 'All', icon: ListTodo },
  { id: 'done', label: 'Done', icon: CheckCircle2 },
];

function formatTimer(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function App() {
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message, undoTask = null) => {
    setToast({ message, undoTask });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), undoTask ? 4200 : 2200);
  }, []);

  const {
    user,
    authBusy,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signOut,
  } = useAuth(showToast);

  const {
    tasks,
    syncStatus,
    syncNow,
    reminderSettings,
    reminderPermission,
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
    togglePin,
    toggleSubtask,
    deleteTask,
    restoreTask,
    clearCompleted,
  } = useTodoStore(user);

  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState('today');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('smart');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickDate, setQuickDate] = useState(getTodayISO());
  const [quickPriority, setQuickPriority] = useState('medium');
  const [quickCategory, setQuickCategory] = useState('personal');
  const [reminderOpen, setReminderOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [popId, setPopId] = useState(null);

  const today = getTodayISO();

  useEffect(() => {
    return tickTimers((finishedTask) => {
      showToast(`Timer finished: ${finishedTask.title}`);
    });
  }, [tickTimers, showToast]);

  const stats = useMemo(() => {
    const todayTasks = tasks.filter((t) => t.dueDate === today);
    const todayDone = todayTasks.filter((t) => t.completed).length;
    const totalPending = tasks.filter((t) => !t.completed).length;
    const highPending = tasks.filter((t) => !t.completed && t.priority === 'high').length;
    const totalDone = tasks.filter((t) => t.completed).length;
    const upcomingCount = tasks.filter((t) => !t.completed && t.dueDate && t.dueDate > today).length;
    return {
      todayTotal: todayTasks.length,
      todayDone,
      totalPending,
      highPending,
      totalDone,
      upcomingCount,
    };
  }, [tasks, today]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (activeTab === 'today') return !t.completed && (!t.dueDate || t.dueDate <= today);
        if (activeTab === 'upcoming') return !t.completed && t.dueDate && t.dueDate > today;
        if (activeTab === 'done') return t.completed;
        return true;
      })
      .filter((t) => (selectedCategory === 'all' ? true : t.category === selectedCategory))
      .filter((t) => {
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          (t.note || '').toLowerCase().includes(q) ||
          getCategory(t.category).label.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (sortBy === 'priority') {
          return getPriority(b.priority).rank - getPriority(a.priority).rank;
        }
        if (sortBy === 'due') {
          return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
        }
        if (sortBy === 'newest') {
          return (b.createdAt || 0) - (a.createdAt || 0);
        }
        // Smart sort: overdue/soonest, then priority, then newest
        const dateCmp = (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
        if (dateCmp !== 0 && activeTab !== 'done') return dateCmp;
        const pCmp = getPriority(b.priority).rank - getPriority(a.priority).rank;
        if (pCmp !== 0) return pCmp;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }, [tasks, activeTab, selectedCategory, search, sortBy, today]);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addTask({
      title: quickTitle,
      priority: quickPriority,
      category: quickCategory,
      dueDate: quickDate,
    });
    setQuickTitle('');
    showToast('Task added');
  };

  const handleToggle = (task) => {
    const doneNow = toggleTask(task.id);
    if (doneNow) {
      setPopId(task.id);
      window.setTimeout(() => setPopId((prev) => (prev === task.id ? null : prev)), 500);
      showToast('Mudichu! Task done');
    }
  };

  const handleDelete = (id) => {
    const removed = deleteTask(id);
    if (removed) showToast('Task deleted', removed);
  };

  const handleSaveModal = (payload) => {
    if (editingTask) {
      updateTask(editingTask.id, payload);
      showToast('Task updated');
    } else {
      addTask(payload);
      showToast('Task added');
    }
  };

  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const currentDateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="app-bg">
      {showSplash && <SplashIntro onDone={() => setShowSplash(false)} />}

      <div className="container">
        {/* Top Bar */}
        <header className="topbar">
          <div className="brand">
            <div className="brand-mark">
              <svg viewBox="0 0 32 32" width="20" height="20" aria-hidden="true">
                <path
                  d="M8.5 16.5 L14 22 L23.5 10.5"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <h1>Mudichu</h1>
              <span className="brand-sub">{currentDateLabel}</span>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="theme-chip-btn"
              onClick={() => setAccountOpen(true)}
              title={user ? 'Cloud Account' : 'Sign In & Sync'}
              aria-label="Account"
            >
              <User size={16} />
              {user && <span className="bell-dot" />}
            </button>
            <button
              type="button"
              className="theme-chip-btn"
              onClick={() => setReminderOpen(true)}
              title="Reminders"
              aria-label="Reminders"
            >
              <Bell size={16} />
              {reminderSettings.enabled && <span className="bell-dot" />}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditingTask(null);
                setEditorOpen(true);
              }}
            >
              <Plus size={17} strokeWidth={2.5} />
              <span className="hide-xs">New Task</span>
            </button>
          </div>
        </header>

        {/* Hero Summary Card */}
        <section className="hero-card">
          <div className="hero-left">
            <span className="hero-greeting">{greeting} 👋</span>
            <h2>
              {stats.todayTotal === 0
                ? 'Ready for a fresh day.'
                : stats.todayDone === stats.todayTotal
                ? 'Everything due today is done!'
                : `${stats.todayTotal - stats.todayDone} task${
                    stats.todayTotal - stats.todayDone === 1 ? '' : 's'
                  } left for today`}
            </h2>
            <div className="hero-stats">
              <span className="hero-pill">
                <strong>{stats.todayDone}/{stats.todayTotal}</strong> Today
              </span>
              <span className="hero-pill">
                <strong>{stats.totalPending}</strong> Pending
              </span>
              {stats.highPending > 0 && (
                <span className="hero-pill high">
                  <strong>{stats.highPending}</strong> High priority
                </span>
              )}
            </div>
          </div>
          <ProgressRing value={stats.todayDone} total={stats.todayTotal} size={82} stroke={8} />
        </section>

        {/* Quick Add Bar */}
        <form className="quick-add-card" onSubmit={handleQuickAdd}>
          <div className="quick-add-row">
            <Plus size={19} className="quick-add-icon" />
            <input
              type="text"
              maxLength={140}
              placeholder="Add a task and hit Enter..."
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
            />
            <button type="submit" className="btn btn-primary quick-submit" disabled={!quickTitle.trim()}>
              Add
            </button>
          </div>
          <div className="quick-meta-row">
            <div className="quick-select-wrap">
              <Calendar size={13} />
              <input
                type="date"
                className="quick-date-input"
                value={quickDate}
                onChange={(e) => setQuickDate(e.target.value)}
                aria-label="Scheduled date"
              />
            </div>
            <div className="quick-select-wrap">
              <Flag size={13} />
              <select
                value={quickPriority}
                onChange={(e) => setQuickPriority(e.target.value)}
                aria-label="Quick priority"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="quick-select-wrap">
              <SlidersHorizontal size={13} />
              <select
                value={quickCategory}
                onChange={(e) => setQuickCategory(e.target.value)}
                aria-label="Quick category"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </form>

        {/* Smart View Tabs */}
        <nav className="tab-bar" aria-label="Task views">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const count =
              tab.id === 'today'
                ? tasks.filter((t) => !t.completed && (!t.dueDate || t.dueDate <= today)).length
                : tab.id === 'upcoming'
                ? stats.upcomingCount
                : tab.id === 'done'
                ? stats.totalDone
                : tasks.length;
            return (
              <button
                key={tab.id}
                type="button"
                className={`tab-btn ${active ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                <span className="tab-count">{count}</span>
              </button>
            );
          })}
        </nav>

        {/* Search + Category + Sort */}
        <div className="toolbar">
          <div className="search-box">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select-pill"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter category"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            className="select-pill"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort tasks"
          >
            <option value="smart">Smart sort</option>
            <option value="priority">Priority</option>
            <option value="due">Due date</option>
            <option value="newest">Newest</option>
          </select>

          {activeTab === 'done' && stats.totalDone > 0 && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                clearCompleted();
                showToast('Cleared completed tasks');
              }}
            >
              <Trash2 size={14} />
              <span>Clear</span>
            </button>
          )}
        </div>

        {/* Task List */}
        <main className="task-list">
          {filteredTasks.length === 0 ? (
            <div className="empty-card">
              <div className="empty-icon">
                <CheckCircle2 size={30} strokeWidth={1.8} />
              </div>
              <h3>
                {activeTab === 'done'
                  ? 'Nothing finished yet'
                  : search
                  ? 'No matching tasks'
                  : 'All clear!'}
              </h3>
              <p>
                {activeTab === 'done'
                  ? 'Check off a task and it will appear right here.'
                  : search
                  ? 'Try a different keyword or category filter.'
                  : 'Enjoy the calm — or add a new task above to stay ahead.'}
              </p>
            </div>
          ) : (
            filteredTasks.map((task) => {
              const cat = getCategory(task.category);
              const pri = getPriority(task.priority);
              const overdue = isOverdue(task.dueDate, task.completed);
              const doneSubs = (task.subtasks || []).filter((s) => s.done).length;
              const totalSubs = (task.subtasks || []).length;

              const timerState = timers[task.id];
              const isTimerRunning = Boolean(timerState?.running);
              const timerSeconds = isTimerRunning
                ? Math.max(0, Math.ceil((timerState.endAt - nowMs) / 1000))
                : timerState?.remainingSec > 0
                ? timerState.remainingSec
                : (Number(task.timerMinutes) || 0) * 60;

              return (
                <article
                  key={task.id}
                  className={`task-card ${task.completed ? 'completed' : ''} ${
                    popId === task.id ? 'just-done' : ''
                  }`}
                >
                  <button
                    type="button"
                    className={`check-circle ${task.completed ? 'checked' : ''}`}
                    style={
                      !task.completed ? { borderColor: pri.color } : undefined
                    }
                    onClick={() => handleToggle(task)}
                    aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {task.completed && <Check size={14} strokeWidth={3} />}
                  </button>

                  <div
                    className="task-body"
                    onClick={() => {
                      setEditingTask(task);
                      setEditorOpen(true);
                    }}
                  >
                    <div className="task-title-row">
                      <span className="task-title">{task.title}</span>
                    </div>

                    {task.note && <p className="task-note">{task.note}</p>}

                    <div className="task-chips">
                      <span
                        className="mini-chip"
                        style={{ background: cat.soft, color: cat.color }}
                      >
                        {cat.label}
                      </span>

                      <span
                        className="mini-chip"
                        style={{ background: pri.soft, color: pri.color }}
                      >
                        <Flag size={10} />
                        {pri.label}
                      </span>

                      {task.dueDate && (
                        <span className={`mini-chip date-chip ${overdue ? 'overdue' : ''}`}>
                          <Calendar size={10} />
                          {overdue ? `Overdue • ${formatDueLabel(task.dueDate)}` : formatDueLabel(task.dueDate)}
                          {task.reminderTime ? ` • ${task.reminderTime}` : ''}
                        </span>
                      )}

                      {totalSubs > 0 && (
                        <span className="mini-chip sub-chip">
                          {doneSubs}/{totalSubs} steps
                        </span>
                      )}

                      {!task.completed && (timerSeconds > 0 || isTimerRunning) && (
                        <span
                          className={`timer-pill ${isTimerRunning ? 'running' : ''}`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="timer-pill-btn"
                            onClick={() =>
                              isTimerRunning ? pauseTaskTimer(task.id) : startTaskTimer(task)
                            }
                            title={isTimerRunning ? 'Pause timer' : 'Start timer'}
                          >
                            {isTimerRunning ? <Pause size={11} /> : <Play size={11} />}
                            <span>{formatTimer(timerSeconds)}</span>
                          </button>
                          <button
                            type="button"
                            className="timer-reset-btn"
                            onClick={() => resetTaskTimer(task)}
                            title="Reset timer"
                          >
                            <RotateCcw size={10} />
                          </button>
                        </span>
                      )}
                    </div>

                    {totalSubs > 0 && !task.completed && (
                      <div
                        className="inline-subtasks"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {task.subtasks.map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            className={`inline-sub ${st.done ? 'done' : ''}`}
                            onClick={() => toggleSubtask(task.id, st.id)}
                          >
                            <span className={`sub-box ${st.done ? 'checked' : ''}`}>
                              {st.done && <Check size={10} strokeWidth={3} />}
                            </span>
                            <span>{st.text}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="task-actions">
                    {!task.completed && !task.timerMinutes && !isTimerRunning && (
                      <button
                        type="button"
                        className="icon-btn-flat"
                        onClick={() => startTaskTimer(task)}
                        title="Start 25m timer"
                      >
                        <Timer size={15} />
                      </button>
                    )}
                    <button
                      type="button"
                      className={`icon-btn-flat ${task.pinned ? 'pinned-active' : ''}`}
                      onClick={() => togglePin(task.id)}
                      title={task.pinned ? 'Unpin' : 'Pin'}
                    >
                      <Pin size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn-flat danger"
                      onClick={() => handleDelete(task.id)}
                      title="Delete task"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </main>
      </div>

      <ReminderModal
        isOpen={reminderOpen}
        onClose={() => setReminderOpen(false)}
        reminderSettings={reminderSettings}
        permissionGranted={reminderPermission}
        onRequestPermission={async () => {
          const ok = await askReminderPermission();
          showToast(ok ? 'Reminders enabled' : 'Permission not granted');
        }}
        onUpdateSettings={(partial) => {
          updateReminderSettings(partial);
          showToast('Reminder saved');
        }}
      />

      <AccountModal
        isOpen={accountOpen}
        onClose={() => setAccountOpen(false)}
        user={user}
        authBusy={authBusy}
        syncStatus={syncStatus}
        onSignInEmail={signInWithEmail}
        onSignUpEmail={signUpWithEmail}
        onSignInGoogle={signInWithGoogle}
        onSignOut={signOut}
        onSyncNow={async () => {
          await syncNow(false);
          showToast('Synced with cloud');
        }}
      />

      {editorOpen && (
        <div className="editor-overlay">
          <TaskEditorPage
            onBack={() => setEditorOpen(false)}
            onSave={handleSaveModal}
            onDelete={handleDelete}
            initialTask={editingTask}
          />
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          <span>{toast.message}</span>
          {toast.undoTask && (
            <button
              type="button"
              className="toast-undo"
              onClick={() => {
                restoreTask(toast.undoTask);
                setToast(null);
              }}
            >
              <RotateCcw size={13} />
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
