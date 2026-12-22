import { Bell, CheckCircle2, X } from 'lucide-react';

export function ReminderModal({
  isOpen,
  onClose,
  reminderSettings,
  permissionGranted,
  onRequestPermission,
  onUpdateSettings,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal theme-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div className="mini-icon">
              <Bell size={16} />
            </div>
            <h2>Reminders</h2>
          </div>
          <button type="button" className="icon-btn-flat" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="reminder-row">
            <div>
              <strong>Notifications</strong>
              <span>{permissionGranted ? 'Enabled' : 'Permission required'}</span>
            </div>
            {permissionGranted ? (
              <span className="mini-chip" style={{ background: 'var(--primary-soft)', color: 'var(--primary)', padding: '6px 10px' }}>
                <CheckCircle2 size={13} /> Allowed
              </span>
            ) : (
              <button type="button" className="btn btn-primary" onClick={onRequestPermission}>
                Allow
              </button>
            )}
          </div>

          <div className="reminder-row">
            <div>
              <strong>Daily Check-In</strong>
              <span>Notify if today&apos;s tasks are incomplete</span>
            </div>
            <button
              type="button"
              className={`btn ${reminderSettings.enabled ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onUpdateSettings({ enabled: !reminderSettings.enabled })}
            >
              {reminderSettings.enabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="reminder-row">
            <div>
              <strong>Reminder Time</strong>
              <span>Skipped if all tasks are done</span>
            </div>
            <input
              type="time"
              className="input"
              style={{ width: 126 }}
              value={reminderSettings.dailyTime || '20:00'}
              onChange={(e) => onUpdateSettings({ dailyTime: e.target.value || '20:00' })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
