import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  LayoutDashboard, UserCog, ShieldCheck, History, LogOut, Mail, Phone, Calendar,
  Clock, Monitor, KeyRound, Trash2, Loader2, LogIn,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api, { errorMessage } from '../api/axios';
import Field from '../components/Field';

const fmt = (d) =>
  d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';

// Turn a long user-agent string into something readable
function device(ua = '') {
  const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox'
    : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS'
    : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Unknown device';
  return `${browser} on ${os}`;
}

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile', icon: UserCog },
  { id: 'security', label: 'Security', icon: ShieldCheck },
  { id: 'activity', label: 'Activity', icon: History },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('overview');
  const initials = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="dash">
      <aside className="side glass">
        <div className="logo"><span className="logo-mark">V</span>Vaultly</div>

        <nav>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} className={tab === id ? 'nav active' : 'nav'} onClick={() => setTab(id)}>
              <Icon size={18} /> <span>{label}</span>
            </button>
          ))}
        </nav>

        <button className="nav logout" onClick={() => { logout(); toast.success('Logged out'); }}>
          <LogOut size={18} /> <span>Log out</span>
        </button>
      </aside>

      <main className="content">
        <header className="hello">
          <div className="avatar">{initials}</div>
          <div>
            <h1>Hi, {user.name.split(' ')[0]}</h1>
            <p className="muted">{user.email}</p>
          </div>
        </header>

        {tab === 'overview' && <Overview user={user} />}
        {tab === 'profile' && <Profile />}
        {tab === 'security' && <Security />}
        {tab === 'activity' && <Activity user={user} />}
      </main>
    </div>
  );
}

/* ---------- Overview ---------- */
function Overview({ user }) {
  const stats = [
    { icon: LogIn, label: 'Total logins', value: user.loginCount },
    { icon: Clock, label: 'Last login', value: fmt(user.lastLogin) },
    { icon: Calendar, label: 'Member since', value: fmt(user.createdAt) },
    { icon: ShieldCheck, label: 'Account type', value: user.role },
  ];
  return (
    <>
      <div className="stats">
        {stats.map(({ icon: Icon, label, value }) => (
          <div className="stat glass" key={label}>
            <Icon size={20} />
            <span className="stat-value">{value}</span>
            <span className="muted">{label}</span>
          </div>
        ))}
      </div>

      <div className="glass panel">
        <h3>Your details</h3>
        <dl className="details">
          <div><dt><Mail size={16} /> Email</dt><dd>{user.email}</dd></div>
          <div><dt><Phone size={16} /> Phone</dt><dd>{user.phone || 'Not added yet'}</dd></div>
          <div><dt><UserCog size={16} /> About you</dt><dd>{user.bio || 'Add a short bio in Profile'}</dd></div>
          <div><dt><Clock size={16} /> Last updated</dt><dd>{fmt(user.updatedAt)}</dd></div>
        </dl>
      </div>
    </>
  );
}

/* ---------- Profile ---------- */
function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', bio: user.bio || '' });
  const [busy, setBusy] = useState(false);
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      setUser(data.user);
      toast.success('Profile saved');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass panel narrow">
      <h3>Edit profile</h3>
      <form onSubmit={onSubmit} className="form">
        <Field icon={UserCog} label="Full name" name="name" value={form.name} onChange={onChange} required />
        <Field icon={Phone} label="Phone" name="phone" value={form.phone} onChange={onChange} placeholder="+92 300 1234567" />
        <label className="field">
          <span className="field-label">About you</span>
          <textarea name="bio" rows={3} maxLength={200} value={form.bio} onChange={onChange}
            placeholder="A short line about yourself" />
          <span className="count">{form.bio.length}/200</span>
        </label>
        <button className="btn primary" disabled={busy}>
          {busy ? <><Loader2 size={18} className="spin" /> Saving</> : 'Save changes'}
        </button>
      </form>
    </div>
  );
}

/* ---------- Security ---------- */
function Security() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return toast.error('New passwords do not match');
    setBusy(true);
    try {
      await api.put('/auth/password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password updated');
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async () => {
    if (!window.confirm('Delete your account permanently? This cannot be undone.')) return;
    try {
      await api.delete('/auth/account');
      logout();
      toast.success('Account deleted');
      navigate('/register');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <div className="glass panel narrow">
        <h3>Change password</h3>
        <form onSubmit={onSubmit} className="form">
          <Field icon={KeyRound} label="Current password" type="password" name="currentPassword"
            value={form.currentPassword} onChange={onChange} required autoComplete="current-password" />
          <Field icon={KeyRound} label="New password" type="password" name="newPassword"
            value={form.newPassword} onChange={onChange} required autoComplete="new-password" />
          <Field icon={KeyRound} label="Confirm new password" type="password" name="confirm"
            value={form.confirm} onChange={onChange} required autoComplete="new-password" />
          <button className="btn primary" disabled={busy}>
            {busy ? <><Loader2 size={18} className="spin" /> Updating</> : 'Update password'}
          </button>
        </form>
      </div>

      <div className="glass panel narrow danger">
        <h3>Delete account</h3>
        <p className="muted">Your profile and sign-in history will be removed from the database for good.</p>
        <button className="btn ghost-danger" onClick={deleteAccount}><Trash2 size={18} /> Delete my account</button>
      </div>
    </>
  );
}

/* ---------- Activity ---------- */
function Activity({ user }) {
  return (
    <div className="glass panel">
      <h3>Recent sign-ins</h3>
      {user.loginHistory?.length ? (
        <ul className="timeline">
          {user.loginHistory.map((l, i) => (
            <li key={i}>
              <span className="dot" />
              <div>
                <b><Monitor size={14} /> {device(l.device)}</b>
                <span className="muted">{fmt(l.at)} · IP {l.ip || 'unknown'}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">No sign-ins recorded yet. They will show up here after your next login.</p>
      )}
    </div>
  );
}
