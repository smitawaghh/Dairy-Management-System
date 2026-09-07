import { NavLink } from 'react-router-dom';
import {
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
} from 'lucide-react';
import useTranslation from '../../hooks/useTranslation';
import { APP_NAME, APP_MARK, NAV_GROUPS, initialsOf } from './navConfig';

/* Replaces: src/components/layout/Sidebar.jsx */

export default function Sidebar({
  collapsed = false,
  open = false,
  onToggleCollapse,
  user,
  onLogout,
}) {
  const { t } = useTranslation();
  const role = user?.role || 'OPERATOR';
  const displayName = user?.name || user?.username || 'Unknown user';

  const className = [
    'sidebar',
    collapsed ? 'is-collapsed' : '',
    open ? 'is-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <aside className={className} aria-label="Main navigation">
      <div className="sidebar-brand">
        <span className="sidebar-mark" aria-hidden="true">
          {APP_MARK}
        </span>

        {!collapsed && (
          <span className="sidebar-brand-text">
            <span className="sidebar-brand-name">{APP_NAME}</span>
            <span className="sidebar-brand-sub">{t('sidebar.tagline')}</span>
          </span>
        )}

        <button
          type="button"
          className="sidebar-collapse"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </button>
      </div>

      <nav className="sidebar-nav">
        {NAV_GROUPS.map((group) => {
          const items = group.items.filter(
            (item) => !item.roles || item.roles.includes(role),
          );
          if (items.length === 0) return null;

          return (
            <div className="sidebar-group" key={group.labelKey}>
              {collapsed ? (
                <div className="sidebar-group-rule" aria-hidden="true" />
              ) : (
                <h2 className="sidebar-group-label">{t(group.labelKey)}</h2>
              )}

              <ul>
                {items.map(({ labelKey, to, icon: Icon, tag }) => {
                  const label = t(labelKey);
                  return (
                    <li key={to}>
                      <NavLink
                        to={to}
                        title={collapsed ? label : undefined}
                        className={({ isActive }) =>
                          `sidebar-link${isActive ? ' is-active' : ''}`
                        }
                      >
                        <Icon aria-hidden="true" />
                        {collapsed ? (
                          <span className="sr-only">{label}</span>
                        ) : (
                          <>
                            <span className="sidebar-link-label">{label}</span>
                            {tag && <span className="sidebar-tag">{tag}</span>}
                          </>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="sidebar-user">
        <span className="avatar avatar-lg avatar-invert" aria-hidden="true">
          {initialsOf(displayName)}
        </span>

        {!collapsed && (
          <>
            <span className="sidebar-user-meta">
              <span className="sidebar-user-name">{displayName}</span>
              <span className="sidebar-user-role">
                {role === 'ADMIN' ? t('role.admin') : t('role.operator')}
              </span>
            </span>
            <button
              type="button"
              className="sidebar-logout"
              onClick={onLogout}
              aria-label="Sign out"
            >
              <LogOut />
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
