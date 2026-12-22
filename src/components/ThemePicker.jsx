import { Check, Sparkles, X, Play } from 'lucide-react';
import { THEMES } from '../data/themes.js';

export function ThemePicker({ isOpen, onClose, activeTheme, onSelectTheme, onReplayIntro }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal theme-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div className="mini-icon">
              <Sparkles size={16} />
            </div>
            <div>
              <h2>Stylish Themes</h2>
              <p className="modal-subtitle">Personalize Mudichu in one tap</p>
            </div>
          </div>
          <button className="icon-btn-flat" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="theme-list">
          {THEMES.map((theme) => {
            const selected = activeTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                className={`theme-option ${selected ? 'selected' : ''}`}
                onClick={() => onSelectTheme(theme.id)}
              >
                <div className="theme-swatch-group">
                  {theme.swatch.map((color, idx) => (
                    <span
                      key={idx}
                      className="theme-swatch"
                      style={{ background: color }}
                    />
                  ))}
                </div>
                <div className="theme-meta">
                  <div className="theme-name-row">
                    <strong>{theme.name}</strong>
                    <span className="theme-badge">{theme.badge}</span>
                  </div>
                  <span>{theme.tagline}</span>
                </div>
                <div className={`theme-check ${selected ? 'active' : ''}`}>
                  {selected && <Check size={14} strokeWidth={2.8} />}
                </div>
              </button>
            );
          })}
        </div>

        <div className="theme-footer">
          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%' }}
            onClick={() => {
              onClose();
              onReplayIntro?.();
            }}
          >
            <Play size={15} />
            <span>Replay Opening Animation</span>
          </button>
        </div>
      </div>
    </div>
  );
}
