import { useState, type FormEvent } from 'react';
import { UserCheck, X, UserPlus, LogIn } from 'lucide-react';
import type { ChallengeDTO } from '../../challenge/application/ChallengeDTO';
import type { LoginVolunteerUseCase, RegisterVolunteerUseCase } from '../application/VolunteerUseCases';
import type { VolunteerProps } from '../domain/Volunteer';

interface VolunteerModalProps {
  challenge: ChallengeDTO;
  registerVolunteer: RegisterVolunteerUseCase;
  loginVolunteer: LoginVolunteerUseCase;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export function VolunteerModal({
  challenge,
  registerVolunteer,
  loginVolunteer,
  onClose,
  onSuccess,
}: VolunteerModalProps) {
  const [mode, setMode] = useState<'REGISTER' | 'LOGIN'>('REGISTER');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [ward, setWard] = useState('');
  const [locality, setLocality] = useState('');
  const [loggedInVolunteer, setLoggedInVolunteer] = useState<VolunteerProps | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'LOGIN') {
      const res = await loginVolunteer.execute(challenge.id, phoneNumber);
      if (!res.ok) {
        setError(res.error.message);
        return;
      }
      setLoggedInVolunteer(res.value);
      return;
    }

    const res = await registerVolunteer.execute({
      challengeId: challenge.id,
      name,
      phoneNumber,
      ward,
      locality,
      addedBy: 'SELF',
    });

    if (!res.ok) {
      setError(res.error.message);
      return;
    }

    setLoggedInVolunteer(res.value);
    onSuccess(`Registered as volunteer: ${res.value.name}`);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserCheck size={18} color="var(--lime)" />
            <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 800 }}>Volunteer Portal</h2>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {loggedInVolunteer ? (
          <div style={{ display: 'grid', gap: '12px' }}>
            <div
              style={{
                padding: '16px',
                borderRadius: '14px',
                background: 'var(--lime-soft)',
                color: 'var(--lime-strong)',
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 700 }}>ACTIVE VOLUNTEER</div>
              <div style={{ fontSize: '18px', fontWeight: 800 }}>{loggedInVolunteer.name}</div>
              <div style={{ fontSize: '13px', marginTop: '4px' }}>
                {loggedInVolunteer.ward}, {loggedInVolunteer.locality} •{' '}
                {loggedInVolunteer.phoneNumber}
              </div>
            </div>
            <button type="button" className="btn btn-outline" onClick={() => setLoggedInVolunteer(null)}>
              Switch Account
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
              <button
                type="button"
                className={`btn btn-sm ${mode === 'REGISTER' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1 }}
                onClick={() => {
                  setMode('REGISTER');
                  setError(null);
                }}
              >
                <UserPlus size={14} /> Register
              </button>
              <button
                type="button"
                className={`btn btn-sm ${mode === 'LOGIN' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1 }}
                onClick={() => {
                  setMode('LOGIN');
                  setError(null);
                }}
              >
                <LogIn size={14} /> Volunteer Login
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '10px' }}>
              {mode === 'REGISTER' && (
                <div>
                  <label className="field-label">Full Name *</label>
                  <input
                    className="input-field"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div>
                <label className="field-label">Phone Number *</label>
                <input
                  type="tel"
                  className="input-field"
                  placeholder="+91 98470 00000"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                />
              </div>

              {mode === 'REGISTER' && (
                <div className="form-grid-2">
                  <div>
                    <label className="field-label">Ward *</label>
                    <input
                      className="input-field"
                      placeholder="Ward 12"
                      value={ward}
                      onChange={(e) => setWard(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="field-label">Locality *</label>
                    <input
                      className="input-field"
                      placeholder="Alamippalli"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              {error && (
                <div
                  style={{
                    padding: '10px',
                    borderRadius: '10px',
                    background: 'var(--danger-soft)',
                    color: 'var(--danger)',
                    fontSize: '13px',
                    fontWeight: 700,
                  }}
                >
                  {error}
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                {mode === 'REGISTER' ? 'Register as Volunteer' : 'Sign In'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
