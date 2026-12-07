import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', acceptTerms: false });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/account');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container auth section">
      <form className="card form" onSubmit={submit}>
        <h1>Create account</h1>
        {error && <p className="alert alert-error">{error}</p>}
        <label>Name<input autoComplete="name" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Email<input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>
          Password
          <input type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <span className="hint">At least 8 characters</span>
        </label>
        <label className="checkbox">
          <input type="checkbox" required checked={form.acceptTerms} onChange={(e) => setForm({ ...form, acceptTerms: e.target.checked })} />
          <span>
            I agree to the <Link to="/terms" target="_blank">Terms of Service</Link> and have read the{' '}
            <Link to="/privacy-policy" target="_blank">Privacy Policy</Link>.
          </span>
        </label>
        <button className="btn block" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
        <p className="center small">Already have an account? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
