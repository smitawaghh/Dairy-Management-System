import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { APP_NAME, APP_MARK } from './navConfig';
import useTranslation from '../../hooks/useTranslation';

/* Replaces: src/components/layout/AppLayout.jsx */

const COLLAPSE_KEY = 'ks.sidebar.collapsed';
const APP_VERSION = 'v1.4.0';

const FOOTER_COLUMNS = [
  {
    headingKey: 'footer.col.operations',
    linkKeys: ['footer.link.collectionEntry', 'footer.link.farmerRegister', 'footer.link.rateCards', 'footer.link.shiftReports'],
  },
  {
    headingKey: 'footer.col.finance',
    linkKeys: ['footer.link.ledger', 'footer.link.settlements', 'footer.link.statements', 'footer.link.paymentRegister'],
  },
  {
    headingKey: 'footer.col.system',
    linkKeys: ['footer.link.documentation', 'footer.link.auditLog', 'footer.link.backups', 'footer.link.support'],
  },
];

function readCollapsed() {
  try {
    return window.localStorage.getItem(COLLAPSE_KEY) === '1';
  } catch {
    return false;
  }
}

export default function AppLayout({ user, onLogout, cycleLabel, footerCta, children }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleCollapse = () => {
    setCollapsed((value) => {
      const next = !value;
      try {
        window.localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0');
      } catch {
        /* storage unavailable — collapse stays session-only */
      }
      return next;
    });
  };

  /* Closing the mobile drawer on navigation is a render-time state
     adjustment (per https://react.dev/learn/you-might-not-need-an-effect),
     not a side effect — this avoids an extra render pass after each
     navigation that a useEffect-based reset would cause. */
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setDrawerOpen(false);
  }

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  return (
    <div className={`app${collapsed ? ' is-collapsed' : ''}`}>
      <Sidebar
        collapsed={collapsed}
        open={drawerOpen}
        onToggleCollapse={toggleCollapse}
        user={user}
        onLogout={onLogout}
      />

      {drawerOpen && (
        <button
          type="button"
          className="app-scrim"
          aria-label="Close navigation"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <div className="app-main">
        <Topbar
          user={user}
          cycleLabel={cycleLabel}
          onOpenSidebar={() => setDrawerOpen(true)}
          onLogout={onLogout}
        />

        <main className="app-content" id="main-content">
          {children ?? <Outlet />}
        </main>

        <footer className="app-footer">
          <div className="app-footer-inner">
            {footerCta && (
              <div className="footer-cta">
                <div>
                  <div className="footer-cta-title">{footerCta.title}</div>
                  <div className="footer-cta-sub">{footerCta.description}</div>
                </div>
                {footerCta.action}
              </div>
            )}

            <div className="footer-grid">
              <div>
                <div className="footer-brand">
                  <span className="footer-mark" aria-hidden="true">
                    {APP_MARK}
                  </span>
                  <span className="footer-brand-name">{APP_NAME}</span>
                </div>
                <p className="footer-blurb">{t('footer.blurb')}</p>
              </div>

              {FOOTER_COLUMNS.map((column) => (
                <div key={column.headingKey}>
                  <div className="footer-col-head">{t(column.headingKey)}</div>
                  {column.linkKeys.map((linkKey) => (
                    <a className="footer-link" href="#top" key={linkKey}>
                      {t(linkKey)}
                    </a>
                  ))}
                </div>
              ))}
            </div>

            <div className="footer-bottom">
              <span>{`${APP_NAME} · ${t('sidebar.tagline')} · ${APP_VERSION} · © 2026`}</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}