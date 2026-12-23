import { useState } from 'react';
import { Lock, Fingerprint, X, ShieldCheck } from 'lucide-react';

export function AppLockSettingsModal({
  isOpen,
  onClose,
  lockSettings,
  biometricAvailable,
  onSaveLock,
}) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleEnablePin = (e) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pin)) {
      setError('Enter a 4-digit PIN.');
      return;
    }
    onSaveLock({ enabled: true, pin, useBiometric: lockSettings.useBiometric || biometricAvailable });
    setPin('');
    setError('');
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal theme-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div className="mini-icon">
              <Lock size={16} />
            </div>
            <h2>App Lock</h2>
          </div>
          <button type="button" className="icon-btn-flat" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {lockSettings.enabled ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="reminder-row">
              <div>
                <strong>PIN Lock Active</strong>
                <span>4-digit PIN protects Mudichu on launch</span>
              </div>
              <span className="mini-chip" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                <ShieldCheck size={12} /> On
              </span>
            </div>

            {biometricAvailable && (
              <div className="reminder-row">
                <div>
                  <strong>Fingerprint / Face Unlock</strong>
                  <span>Use device biometrics alongside your PIN</span>
                </div>
                <button
                  type="button"
                  className={`btn ${lockSettings.useBiometric ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() =>
                    onSaveLock({ ...lockSettings, useBiometric: !lockSettings.useBiometric })
                  }
                >
                  {lockSettings.useBiometric ? 'ON' : 'OFF'}
                </button>
              </div>
            )}

            <button
              type="button"
              className="btn btn-danger"
              style={{ width: '100%' }}
              onClick={() => {
                onSaveLock({ enabled: false, pin: '', useBiometric: false });
                onClose();
              }}
            >
              Disable App Lock
            </button>
          </div>
        ) : (
          <form onSubmit={handleEnablePin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field">
              <label htmlFor="lock-pin">Set a 4-Digit PIN</label>
              <input
                id="lock-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                className="input"
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                autoFocus
              />
            </div>
            {error && <p className="form-error">{error}</p>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Enable App Lock
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function LockScreenOverlay({ expectedPin, useBiometric, onUnlock, onTryBiometric }) {
  const [entered, setEntered] = useState('');
  const [wrong, setWrong] = useState(false);

  const pressDigit = (d) => {
    if (entered.length >= 4) return;
    const next = entered + d;
    setEntered(next);
    setWrong(false);
    if (next.length === 4) {
      if (next === expectedPin) {
        onUnlock();
      } else {
        window.setTimeout(() => {
          setEntered('');
          setWrong(true);
        }, 180);
      }
    }
  };

  return (
    <div className="lock-overlay">
      <div className="lock-card">
        <div className="mini-icon" style={{ width: 52, height: 52, borderRadius: 16, margin: '0 auto 12px' }}>
          <Lock size={24} />
        </div>
        <h2>Unlock Mudichu</h2>
        <p>{wrong ? 'Incorrect PIN — try again' : 'Enter your 4-digit PIN'}</p>

        <div className={`pin-dots ${wrong ? 'shake' : ''}`}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`pin-dot ${entered.length > i ? 'filled' : ''}`} />
          ))}
        </div>

        <div className="pin-pad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
            <button key={n} type="button" className="pin-key" onClick={() => pressDigit(n)}>
              {n}
            </button>
          ))}
          {useBiometric ? (
            <button type="button" className="pin-key alt" onClick={onTryBiometric} title="Fingerprint">
              <Fingerprint size={20} />
            </button>
          ) : (
            <span />
          )}
          <button type="button" className="pin-key" onClick={() => pressDigit('0')}>
            0
          </button>
          <button
            type="button"
            className="pin-key alt"
            onClick={() => setEntered((p) => p.slice(0, -1))}
          >
            ⌫
          </button>
        </div>
      </div>
    </div>
  );
}
