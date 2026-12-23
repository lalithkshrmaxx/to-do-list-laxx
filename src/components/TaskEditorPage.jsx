import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Trash2, Pin, Calendar, Clock, Repeat } from 'lucide-react';
import { CATEGORIES, PRIORITIES, REPEAT_OPTIONS } from '../data/themes.js';
import { getTodayISO, getOffsetISO } from '../data/seedTasks.js';

export function TaskEditorPage({ onBack, onSave, onDelete, initialTask }) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState('personal');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState(getTodayISO());
  const [reminderTime, setReminderTime] = useState('');
  const [timerMinutes, setTimerMinutes] = useState(0);
  const [repeat, setRepeat] = useState('none');
  const [pinned, setPinned] = useState(false);
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title || '');
      setNote(initialTask.note || '');
      setCategory(initialTask.category || 'personal');
      setPriority(initialTask.priority || 'medium');
      setDueDate(initialTask.dueDate || getTodayISO());
      setReminderTime(initialTask.reminderTime || '');
      setTimerMinutes(Number(initialTask.timerMinutes) || 0);
      setRepeat(initialTask.repeat || 'none');
      setPinned(Boolean(initialTask.pinned));
      setSubtasks(Array.isArray(initialTask.subtasks) ? initialTask.subtasks : []);
    } else {
      setTitle('');
      setNote('');
      setCategory('personal');
      setPriority('medium');
      setDueDate(getTodayISO());
      setReminderTime('');
      setTimerMinutes(0);
      setRepeat('none');
      setPinned(false);
      setSubtasks([]);
    }
    setNewSubtask('');
    setError('');
  }, [initialTask]);

  const today = getTodayISO();
  const tomorrow = getOffsetISO(1);
  const nextWeek = getOffsetISO(7);

  const handleAddSubtask = () => {
    const clean = newSubtask.trim().slice(0, 100);
    if (!clean) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, text: clean, done: false },
    ]);
    setNewSubtask('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) {
      setError('Please enter a task title.');
      return;
    }
    onSave({
      title: clean,
      note,
      category,
      priority,
      dueDate,
      reminderTime,
      timerMinutes,
      repeat,
      pinned,
      subtasks,
    });
    onBack();
  };

  return (
    <div className="editor-page">
      <header className="editor-topbar">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
        <h2>{initialTask ? 'Edit Task' : 'Create Task'}</h2>
        <button
          type="button"
          className={`icon-btn-flat ${pinned ? 'pinned-active' : ''}`}
          onClick={() => setPinned((p) => !p)}
          title={pinned ? 'Unpin task' : 'Pin to top'}
        >
          <Pin size={18} />
        </button>
      </header>

      <form onSubmit={handleSubmit} className="editor-card">
        <div className="field">
          <label htmlFor="editor-title">Task Title</label>
          <input
            id="editor-title"
            type="text"
            className="input editor-title-input"
            maxLength={140}
            placeholder="e.g., Finish assignment, Pay rent..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </div>

        <div className="field">
          <label>Scheduled Date</label>
          <div className="date-preset-row">
            <button
              type="button"
              className={`choice-pill ${dueDate === today ? 'active-blue' : ''}`}
              onClick={() => setDueDate(today)}
            >
              Today
            </button>
            <button
              type="button"
              className={`choice-pill ${dueDate === tomorrow ? 'active-blue' : ''}`}
              onClick={() => setDueDate(tomorrow)}
            >
              Tomorrow
            </button>
            <button
              type="button"
              className={`choice-pill ${dueDate === nextWeek ? 'active-blue' : ''}`}
              onClick={() => setDueDate(nextWeek)}
            >
              Next Week
            </button>
            <button
              type="button"
              className={`choice-pill ${!dueDate ? 'active-blue' : ''}`}
              onClick={() => setDueDate('')}
            >
              No Date
            </button>
          </div>
          <div className="field-row" style={{ marginTop: 6 }}>
            <div className="input-icon-wrap">
              <Calendar size={15} />
              <input
                id="editor-date"
                type="date"
                className="input with-icon"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                aria-label="Pick scheduled date"
              />
            </div>
            <div className="input-icon-wrap">
              <Clock size={15} />
              <input
                id="editor-time"
                type="time"
                className="input with-icon"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                aria-label="Pick reminder time"
              />
            </div>
          </div>
        </div>

        <div className="field">
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Repeat size={13} /> Repeat Habit
          </label>
          <div className="date-preset-row">
            {REPEAT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`choice-pill ${repeat === opt.id ? 'active-blue' : ''}`}
                onClick={() => setRepeat(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Countdown Timer (notifies when time is up)</label>
          <div className="date-preset-row">
            {[0, 15, 25, 45, 60].map((mins) => (
              <button
                key={mins}
                type="button"
                className={`choice-pill ${timerMinutes === mins ? 'active-blue' : ''}`}
                onClick={() => setTimerMinutes(mins)}
              >
                {mins === 0 ? 'Off' : mins === 60 ? '1 hr' : `${mins} min`}
              </button>
            ))}
          </div>
          <div className="input-icon-wrap" style={{ marginTop: 6, maxWidth: 200 }}>
            <Clock size={15} />
            <input
              type="number"
              min="0"
              max="480"
              className="input with-icon"
              placeholder="Custom minutes"
              value={timerMinutes || ''}
              onChange={(e) => setTimerMinutes(Math.max(0, Math.min(480, Number(e.target.value) || 0)))}
            />
          </div>
        </div>

        <div className="field">
          <label>Priority</label>
          <div className="pill-choice-row">
            {PRIORITIES.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`choice-pill ${priority === p.id ? 'active' : ''}`}
                style={
                  priority === p.id
                    ? { background: p.soft, color: p.color, borderColor: p.color }
                    : undefined
                }
                onClick={() => setPriority(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Category</label>
          <div className="cat-chip-row">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`choice-pill ${category === c.id ? 'active' : ''}`}
                style={
                  category === c.id
                    ? { background: c.soft, color: c.color, borderColor: c.color }
                    : undefined
                }
                onClick={() => setCategory(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Subtasks / Steps</label>
          <div className="subtask-add-row">
            <input
              type="text"
              className="input"
              maxLength={100}
              placeholder="Add a step..."
              value={newSubtask}
              onChange={(e) => setNewSubtask(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSubtask();
                }
              }}
            />
            <button type="button" className="btn btn-secondary" onClick={handleAddSubtask}>
              <Plus size={16} />
            </button>
          </div>

          {subtasks.length > 0 && (
            <div className="subtask-list">
              {subtasks.map((st) => (
                <div key={st.id} className="subtask-edit-item">
                  <label className="subtask-check-label">
                    <input
                      type="checkbox"
                      checked={st.done}
                      onChange={() =>
                        setSubtasks((prev) =>
                          prev.map((item) =>
                            item.id === st.id ? { ...item, done: !item.done } : item
                          )
                        )
                      }
                    />
                    <span className={st.done ? 'done-text' : ''}>{st.text}</span>
                  </label>
                  <button
                    type="button"
                    className="icon-btn-flat danger"
                    onClick={() => setSubtasks((prev) => prev.filter((item) => item.id !== st.id))}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="field">
          <label htmlFor="editor-note">Details / Notes</label>
          <textarea
            id="editor-note"
            className="textarea"
            maxLength={600}
            placeholder="Write any extra details here..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="editor-actions">
          {initialTask ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                onDelete(initialTask.id);
                onBack();
              }}
            >
              <Trash2 size={15} />
              <span>Delete</span>
            </button>
          ) : (
            <span />
          )}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onBack}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {initialTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
