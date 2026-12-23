import { Flame, Trophy, CheckCircle2, X } from 'lucide-react';

export function StatsModal({ isOpen, onClose, streakStats }) {
  if (!isOpen) return null;

  const maxDay = Math.max(1, ...streakStats.last7Days.map((d) => d.count));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal theme-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div className="mini-icon">
              <Flame size={16} />
            </div>
            <h2>Streaks &amp; Progress</h2>
          </div>
          <button type="button" className="icon-btn-flat" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="stats-mini-grid">
          <div className="stats-mini-card">
            <Flame size={18} color="var(--primary)" />
            <strong>{streakStats.currentStreak}d</strong>
            <span>Current Streak</span>
          </div>
          <div className="stats-mini-card">
            <Trophy size={18} color="var(--primary)" />
            <strong>{streakStats.bestStreak}d</strong>
            <span>Best Streak</span>
          </div>
          <div className="stats-mini-card">
            <CheckCircle2 size={18} color="var(--primary)" />
            <strong>{streakStats.totalCompleted}</strong>
            <span>Mudichu Count</span>
          </div>
        </div>

        <div className="weekly-chart-box">
          <div className="weekly-chart-head">
            <strong>Last 7 Days</strong>
            <span>{streakStats.weekTotal} completed</span>
          </div>
          <div className="weekly-bars">
            {streakStats.last7Days.map((day) => {
              const pct = Math.round((day.count / maxDay) * 100);
              return (
                <div key={day.date} className="weekly-bar-col">
                  <span className="weekly-bar-val">{day.count || ''}</span>
                  <div className="weekly-bar-track">
                    <div
                      className={`weekly-bar-fill ${day.isToday ? 'today' : ''}`}
                      style={{ height: `${Math.max(day.count > 0 ? 14 : 4, pct)}%` }}
                    />
                  </div>
                  <span className={`weekly-bar-lbl ${day.isToday ? 'today' : ''}`}>{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
