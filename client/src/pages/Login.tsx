import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const next = params.get('next');
  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(safeNext ?? (user.role === 'admin' ? '/admin' : '/account'));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container auth section">
      <form className="card form" onSubmit={submit}>
        <h1>Sign in</h1>
        {error && <p className="alert alert-error">{error}</p>}
        <label>Email<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="btn block" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        <p className="center small">New here? <Link to="/register">Create an account</Link></p>
        <p className="center small muted">You can also check out as a guest — no account needed.</p>
      </form>
    </div>
  );
}
