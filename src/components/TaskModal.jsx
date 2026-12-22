import { useState, useEffect } from 'react';
import { X, Plus, Trash2, Pin } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../data/themes.js';
import { getTodayISO } from '../data/seedTasks.js';

export function TaskModal({ isOpen, onClose, onSave, onDelete, initialTask }) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState('personal');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState(getTodayISO());
  const [reminderTime, setReminderTime] = useState('');
  const [pinned, setPinned] = useState(false);
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setTitle(initialTask.title || '');
      setNote(initialTask.note || '');
      setCategory(initialTask.category || 'personal');
      setPriority(initialTask.priority || 'medium');
      setDueDate(initialTask.dueDate || '');
      setReminderTime(initialTask.reminderTime || '');
      setPinned(Boolean(initialTask.pinned));
      setSubtasks(Array.isArray(initialTask.subtasks) ? initialTask.subtasks : []);
    } else {
      setTitle('');
      setNote('');
      setCategory('personal');
      setPriority('medium');
      setDueDate(getTodayISO());
      setReminderTime('');
      setPinned(false);
      setSubtasks([]);
    }
    setNewSubtask('');
    setError('');
  }, [isOpen, initialTask]);

  if (!isOpen) return null;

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
      setError('Please enter a task name.');
      return;
    }
    onSave({
      title: clean,
      note,
      category,
      priority,
      dueDate,
      reminderTime,
      pinned,
      subtasks,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h2>{initialTask ? 'Edit Task' : 'New Task'}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className={`icon-btn-flat ${pinned ? 'pinned-active' : ''}`}
              onClick={() => setPinned((p) => !p)}
              title={pinned ? 'Unpin task' : 'Pin task'}
            >
              <Pin size={17} />
            </button>
            <button type="button" className="icon-btn-flat" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="field">
            <label htmlFor="task-title">Task</label>
            <input
              id="task-title"
              type="text"
              className="input"
              maxLength={140}
              placeholder="What needs to get done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="task-date">Due Date</label>
              <input
                id="task-date"
                type="date"
                className="input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="task-reminder">Reminder Time (optional)</label>
              <input
                id="task-reminder"
                type="time"
                className="input"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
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
            <label>Checklist / Subtasks</label>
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
            <label htmlFor="task-note">Notes</label>
            <textarea
              id="task-note"
              className="textarea"
              maxLength={600}
              placeholder="Add details, links, or reminders..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-footer">
            {initialTask ? (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  onDelete(initialTask.id);
                  onClose();
                }}
              >
                <Trash2 size={15} />
                <span>Delete</span>
              </button>
            ) : (
              <span />
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {initialTask ? 'Save Task' : 'Add Task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
