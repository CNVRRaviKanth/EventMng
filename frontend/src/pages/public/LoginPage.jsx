import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Ticket } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [role, setRole] = useState('attendee');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const redirectByRole = (userRole) => {
    if (from && from !== '/login') {
      navigate(from, { replace: true });
      return;
    }
    if (userRole === 'organizer') navigate('/organizer', { replace: true });
    else if (userRole === 'admin') navigate('/admin', { replace: true });
    else navigate('/', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await login(email, password, role);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    showToast(`Welcome back, ${res.user.name}!`, 'success');
    redirectByRole(res.user.role);
  };

  return (
    <div className="container" style={{ paddingTop: 48, paddingBottom: 48, maxWidth: 460 }}>
      <div className="card card-body" style={{ padding: 28 }}>
        <div className="flex items-center gap-2 mb-2">
          <span className="brand-mark" style={{ width: 32, height: 32 }}>
            <Ticket size={16} />
          </span>
          <h1 style={{ fontSize: '1.5rem' }}>Welcome Back</h1>
        </div>
        <p className="text-muted mb-6" style={{ fontSize: '0.9rem' }}>
          Select your role and sign in to your EventMng account.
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
            <label className="form-label">Login as</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {[
                { value: 'attendee', label: 'Attendee' },
                { value: 'organizer', label: 'Organizer' },
                { value: 'admin', label: 'Admin' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`btn btn-sm ${role === opt.value ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => {
                    setRole(opt.value);
                    setError('');
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">
              {role === 'admin' ? 'Username or Email' : 'Email Address'}
            </label>
            <input
              type={role === 'admin' ? 'text' : 'email'}
              className="form-input"
              placeholder={role === 'admin' ? 'Admin' : 'you@example.com'}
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
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <LogIn size={17} /> Sign In
          </button>
        </form>

        <p className="text-muted mt-4" style={{ fontSize: '0.88rem', textAlign: 'center' }}>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-coral" style={{ fontWeight: 600 }}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
