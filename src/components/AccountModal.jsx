import { useState } from 'react';
import { Cloud, CloudOff, LogOut, RefreshCw, User, X } from 'lucide-react';

export function AccountModal({
  isOpen,
  onClose,
  user,
  authBusy,
  syncStatus,
  onSignInEmail,
  onSignUpEmail,
  onSignInGoogle,
  onSignOut,
  onSyncNow,
}) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!email.trim() || !email.includes('@')) {
      setFeedback({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    if (password.length < 6) {
      setFeedback({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }
    const res =
      mode === 'signin'
        ? await onSignInEmail(email, password)
        : await onSignUpEmail(email, password);
    if (!res?.ok) {
      setFeedback({ type: 'error', text: res?.message || 'Authentication failed.' });
    } else if (res?.message) {
      setFeedback({ type: 'info', text: res.message });
    } else {
      onClose();
    }
  };

  const handleGoogle = async () => {
    setFeedback(null);
    const res = await onSignInGoogle();
    if (res && !res.ok && res.message) {
      setFeedback({ type: 'error', text: res.message });
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal theme-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div className="mini-icon">
              <User size={16} />
            </div>
            <h2>{user ? 'Cloud Account' : 'Sign In & Sync'}</h2>
          </div>
          <button type="button" className="icon-btn-flat" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {user ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="reminder-row">
              <div style={{ minWidth: 0 }}>
                <strong style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user.user_metadata?.full_name || user.email}
                </strong>
                <span>{user.email}</span>
              </div>
              <span className="mini-chip" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                {syncStatus === 'error' ? <CloudOff size={12} /> : <Cloud size={12} />}
                {syncStatus}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={onSyncNow}
                disabled={syncStatus === 'syncing'}
              >
                <RefreshCw size={14} />
                <span>Sync Now</span>
              </button>
              <button
                type="button"
                className="btn btn-danger"
                style={{ flex: 1 }}
                onClick={onSignOut}
                disabled={authBusy}
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="tab-bar" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <button
                type="button"
                className={`tab-btn ${mode === 'signin' ? 'active' : ''}`}
                onClick={() => {
                  setMode('signin');
                  setFeedback(null);
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`tab-btn ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => {
                  setMode('signup');
                  setFeedback(null);
                }}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                type="email"
                className="input"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                className="input"
                placeholder="Password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {feedback && (
                <div
                  style={{
                    fontSize: 12.5,
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: feedback.type === 'error' ? 'var(--danger-soft)' : 'var(--primary-soft)',
                    color: feedback.type === 'error' ? 'var(--danger)' : 'var(--primary)',
                  }}
                >
                  {feedback.text}
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={authBusy}>
                {authBusy ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={handleGoogle}
              disabled={authBusy}
            >
              <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
                <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
                <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
                <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
              </svg>
              <span>Continue with Google</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
