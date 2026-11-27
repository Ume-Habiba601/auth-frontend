import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, Lock, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/axios';
import AuthShell from '../components/AuthShell';
import Field from '../components/Field';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <h2>Log in</h2>
      <p className="muted">Enter your details to open your dashboard.</p>

      <form onSubmit={onSubmit} className="form">
        <Field icon={Mail} label="Email" type="email" name="email" placeholder="you@example.com"
          value={form.email} onChange={onChange} required autoComplete="email" />
        <Field icon={Lock} label="Password" type="password" name="password" placeholder="Your password"
          value={form.password} onChange={onChange} required autoComplete="current-password" />

        <button className="btn primary" disabled={busy}>
          {busy ? <><Loader2 size={18} className="spin" /> Logging in</> : 'Log in'}
        </button>
      </form>

      <p className="switch">New here? <Link to="/register">Create an account</Link></p>
    </AuthShell>
  );
}
