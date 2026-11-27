import { ShieldCheck, Database, Zap } from 'lucide-react';

// Shared layout for the login and register pages
export default function AuthShell({ children }) {
  return (
    <main className="auth">
      <section className="auth-brand">
        <div className="logo">
          <span className="logo-mark">V</span>
          Vaultly
        </div>

        <h1>Your account, locked down and beautifully simple.</h1>
        <p className="lead">
          Create an account in seconds and manage your profile, password and sign-in activity from one place.
        </p>

        <ul className="perks">
          <li><ShieldCheck size={20} /><div><b>Passwords are hashed</b><span>Only a bcrypt hash is ever stored.</span></div></li>
          <li><Database size={20} /><div><b>Saved in MongoDB Atlas</b><span>Profile, logins and timestamps.</span></div></li>
          <li><Zap size={20} /><div><b>Stay signed in</b><span>Secure tokens keep you logged in for 7 days.</span></div></li>
        </ul>
      </section>

      <section className="auth-panel">
        <div className="glass auth-card">{children}</div>
      </section>
    </main>
  );
}
