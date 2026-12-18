import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ticket, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('attendee');
  const [organization, setOrganization] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const res = await register({ name, email, password, role, organization });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    showToast('Account created successfully!', 'success');
    navigate(role === 'organizer' ? '/organizer' : '/');
  };

  return (
    <div className="container" style={{ paddingTop: 44, paddingBottom: 48, maxWidth: 480 }}>
      <div className="card card-body" style={{ padding: 28 }}>
        <div className="flex items-center gap-2 mb-2">
          <span className="brand-mark" style={{ width: 32, height: 32 }}>
            <Ticket size={16} />
          </span>
          <h1 style={{ fontSize: '1.5rem' }}>Create Account</h1>
        </div>
        <p className="text-muted mb-6" style={{ fontSize: '0.9rem' }}>
          Join EventMng as an Attendee or Event Organizer.
        </p>

        {error && (
          <div
            className="badge badge-danger mb-4"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 8 }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">I want to join as</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                type="button"
                className={`btn ${role === 'attendee' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setRole('attendee')}
              >
                Attendee
              </button>
              <button
                type="button"
                className={`btn ${role === 'organizer' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setRole('organizer')}
              >
                Organizer
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="Alex Rivera"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {role === 'organizer' && (
            <div className="form-group">
              <label className="form-label">Organization / Brand Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="Horizon Live Productions"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <UserPlus size={17} /> Create Account
          </button>
        </form>

        <p className="text-muted mt-4" style={{ fontSize: '0.88rem', textAlign: 'center' }}>
          Already have an account?{' '}
          <Link to="/login" className="text-coral" style={{ fontWeight: 600 }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
