import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, Lock, User, Phone, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/axios';
import AuthShell from '../components/AuthShell';
import Field from '../components/Field';

// Returns 0-4 depending on how strong a password is
function strength(pw) {
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const LABELS = ['Too short', 'Weak', 'Okay', 'Good', 'Strong'];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [busy, setBusy] = useState(false);

  const score = useMemo(() => (form.password ? strength(form.password) : -1), [form.password]);
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    if (form.password !== form.confirm) return toast.error('Passwords do not match');

    setBusy(true);
    try {
      await register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      toast.success('Account created. Welcome aboard!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <h2>Create your account</h2>
      <p className="muted">It takes less than a minute.</p>

      <form onSubmit={onSubmit} className="form">
        <Field icon={User} label="Full name" name="name" placeholder="Ayesha Khan"
          value={form.name} onChange={onChange} required autoComplete="name" />
        <Field icon={Mail} label="Email" type="email" name="email" placeholder="you@example.com"
          value={form.email} onChange={onChange} required autoComplete="email" />
        <Field icon={Phone} label="Phone (optional)" type="tel" name="phone" placeholder="+92 300 1234567"
          value={form.phone} onChange={onChange} autoComplete="tel" />
        <Field icon={Lock} label="Password" type="password" name="password" placeholder="At least 6 characters"
          value={form.password} onChange={onChange} required autoComplete="new-password" />

        {score >= 0 && (
          <div className="meter" data-score={score}>
            <div className="bars">{[0, 1, 2, 3].map((i) => <i key={i} className={i <= score - 1 ? 'on' : ''} />)}</div>
            <span>{LABELS[score]}</span>
          </div>
        )}

        <Field icon={Lock} label="Confirm password" type="password" name="confirm" placeholder="Type it again"
          value={form.confirm} onChange={onChange} required autoComplete="new-password" />

        <button className="btn primary" disabled={busy}>
          {busy ? <><Loader2 size={18} className="spin" /> Creating account</> : 'Create account'}
        </button>
      </form>

      <p className="switch">Already registered? <Link to="/login">Log in</Link></p>
    </AuthShell>
  );
}
