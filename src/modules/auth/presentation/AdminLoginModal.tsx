import { useState, type FormEvent } from 'react';
import { Lock, X } from 'lucide-react';
import type { LoginAdminUseCase } from '../application/LoginAdminUseCase';
import type { AdminUser } from '../domain/AdminUser';

interface AdminLoginModalProps {
  loginAdmin: LoginAdminUseCase;
  onClose: () => void;
  onSuccess: (admin: AdminUser) => void;
}

export function AdminLoginModal({ loginAdmin, onClose, onSuccess }: AdminLoginModalProps) {
  const [email, setEmail] = useState('admin@oqera.org');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await loginAdmin.execute({ email, password });
    setLoading(false);

    if (!res.ok) {
      setError(res.error.message);
      return;
    }

    if (res.value.role !== 'ADMIN') {
      setError('Super Admin must sign in via the dedicated /superadmin link.');
      return;
    }

    onSuccess(res.value);
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel" style={{ maxWidth: '400px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Lock size={18} color="var(--lime)" />
            <h2 style={{ margin: 0, fontSize: '18px' }}>Challenge Admin Login</h2>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px' }}>
          <div>
            <label className="field-label">Admin Email</label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="field-label">Password</label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div style={{ color: 'var(--danger)', fontSize: '13px', fontWeight: 600 }}>{error}</div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
