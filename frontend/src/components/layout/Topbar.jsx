import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Menu,
  Bell,
  ChevronRight,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Languages,
  Check,
} from 'lucide-react';
import { findNavItem, initialsOf } from './navConfig';
import useTranslation from '../../hooks/useTranslation';
import { LANGUAGES } from '../../i18n/languages';

/* Replaces: src/components/layout/Topbar.jsx */

export default function Topbar({ user, onOpenSidebar, onLogout }) {
  const { pathname } = useLocation();
  const { t, language, setLanguage } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const accountRef = useRef(null);
  const langRef = useRef(null);

  const match = findNavItem(pathname);
  const displayName = user?.name || user?.username || 'Unknown user';
  const role = user?.role || 'OPERATOR';

  /* Render-time state adjustment, not a side effect — see AppLayout.jsx
     for the same pattern applied to the mobile drawer. */
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
    setLangMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen && !langMenuOpen) return undefined;

    const onPointerDown = (event) => {
      if (menuOpen && !accountRef.current?.contains(event.target)) setMenuOpen(false);
      if (langMenuOpen && !langRef.current?.contains(event.target)) setLangMenuOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setLangMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen, langMenuOpen]);

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn topbar-menu"
        onClick={onOpenSidebar}
        aria-label="Open navigation"
      >
        <Menu />
      </button>

      <nav className="breadcrumb" aria-label="Breadcrumb">
        {match ? (
          <>
            <span className="breadcrumb-item">{t(match.group.labelKey)}</span>
            <ChevronRight aria-hidden="true" />
            <span className="breadcrumb-current" aria-current="page">
              {t(match.item.labelKey)}
            </span>
          </>
        ) : (
          <span className="breadcrumb-current" aria-current="page">
            {t('nav.workspace')}
          </span>
        )}
      </nav>

      <div className="topbar-right">
        <div className="account" ref={langRef}>
          <button
            type="button"
            className="icon-btn"
            aria-label={t('topbar.language')}
            aria-haspopup="menu"
            aria-expanded={langMenuOpen}
            onClick={() => setLangMenuOpen((v) => !v)}
          >
            <Languages />
          </button>

          {langMenuOpen && (
            <div className="account-menu lang-menu" role="menu">
              <div className="account-menu-head">
                <div className="account-menu-name">{t('topbar.language')}</div>
              </div>
              {LANGUAGES.map((lng) => (
                <button
                  type="button"
                  key={lng.code}
                  className="account-menu-item"
                  role="menuitemradio"
                  aria-checked={lng.code === language}
                  onClick={() => {
                    setLanguage(lng.code);
                    setLangMenuOpen(false);
                  }}
                >
                  <span className="lang-native">{lng.native}</span>
                  {lng.code === language && <Check className="lang-check" aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <button type="button" className="icon-btn" aria-label={t('topbar.notifications')}>
          <Bell />
        </button>

        <span className="topbar-divider" aria-hidden="true" />

        <div className="account" ref={accountRef}>
          <button
            type="button"
            className="account-trigger"
            onClick={() => setMenuOpen((value) => !value)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <span className="avatar" aria-hidden="true">
              {initialsOf(displayName)}
            </span>
            <span className="account-meta">
              <span className="account-name">{displayName}</span>
              <span className="account-role">{role === 'ADMIN' ? t('role.admin') : t('role.operator')}</span>
            </span>
            <ChevronDown className="account-chev" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div className="account-menu" role="menu">
              <div className="account-menu-head">
                <div className="account-menu-name">{displayName}</div>
                <div className="account-menu-sub">
                  {role === 'ADMIN' ? t('role.admin') : t('role.operator')}
                </div>
              </div>

              <button type="button" className="account-menu-item" role="menuitem">
                <User aria-hidden="true" />
                {t('topbar.profile')}
              </button>
              <button type="button" className="account-menu-item" role="menuitem">
                <Settings aria-hidden="true" />
                {t('topbar.preferences')}
              </button>
              <button
                type="button"
                className="account-menu-item is-danger"
                role="menuitem"
                onClick={onLogout}
              >
                <LogOut aria-hidden="true" />
                {t('topbar.signOut')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}