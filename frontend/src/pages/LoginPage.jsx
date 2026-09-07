import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Droplet, ShieldCheck, UserCog } from 'lucide-react';
import InputField from '../components/forms/InputField';
import LoadingSpinner from '../components/common/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import useTranslation from '../hooks/useTranslation';
import { LANGUAGES } from '../i18n/languages';

/* Replaces: src/pages/LoginPage.jsx */

// Intentionally public demo accounts (seeded by
// V10__seed_demo_users.sql) for the portfolio deployment. These are not
// secrets — the passwords are documented in README.md. The buttons below
// only pre-fill them and submit through the exact same login() call as the
// manual form; there is no separate/bypass auth path.
const DEMO_ACCOUNTS = {
  ADMIN: { username: 'admin_demo', password: 'DemoAdmin@2026' },
  OPERATOR: { username: 'operator_demo', password: 'DemoOperator@2026' },
};

export default function LoginPage() {
  const { login } = useAuth();
  const { t, language, setLanguage } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(null); // null | 'ADMIN' | 'OPERATOR'

  const busy = loading || demoLoading !== null;

  const doLogin = async (user, pass) => {
    setError('');
    try {
      await login(user, pass);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || t('login.error'));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    await doLogin(username, password);
    setLoading(false);
  };

  const handleDemoLogin = async (role) => {
    setDemoLoading(role);
    const { username: demoUser, password: demoPass } = DEMO_ACCOUNTS[role];
    await doLogin(demoUser, demoPass);
    setDemoLoading(null);
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-brand">
          <span className="login-mark" aria-hidden="true">
            <Droplet width={18} height={18} />
          </span>
          <span className="login-brand-name">KsheerSetu</span>
        </div>

        <div className="login-title">{t('login.title')}</div>
        <p className="login-sub">{t('login.subtitle')}</p>

        {error && (
          <div className="login-error" role="alert">
            <AlertCircle aria-hidden="true" />
            {error}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit} style={{ marginTop: error ? 16 : 0 }}>
          <InputField
            label={t('login.username')}
            name="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoFocus
            disabled={busy}
          />
          <InputField
            label={t('login.password')}
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={busy}
          />
          <button type="submit" className="btn btn-lg btn-primary" disabled={busy} style={{ marginTop: 4 }}>
            {loading ? <LoadingSpinner size="sm" inline /> : t('login.submit')}
          </button>
        </form>

        <div className="login-divider" role="separator">
          <span>{t('login.demoDivider')}</span>
        </div>

        <div className="login-demo-grid">
          <button
            type="button"
            className="btn btn-secondary login-demo-btn"
            onClick={() => handleDemoLogin('ADMIN')}
            disabled={busy}
          >
            {demoLoading === 'ADMIN' ? <LoadingSpinner size="sm" inline /> : <ShieldCheck aria-hidden="true" />}
            {t('login.demoAdmin')}
          </button>
          <button
            type="button"
            className="btn btn-secondary login-demo-btn"
            onClick={() => handleDemoLogin('OPERATOR')}
            disabled={busy}
          >
            {demoLoading === 'OPERATOR' ? <LoadingSpinner size="sm" inline /> : <UserCog aria-hidden="true" />}
            {t('login.demoOperator')}
          </button>
        </div>

        <select
          className="select login-lang-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          aria-label={t('topbar.language')}
        >
          {LANGUAGES.map((lng) => (
            <option key={lng.code} value={lng.code}>
              {lng.native}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
