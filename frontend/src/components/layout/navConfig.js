import {
  LayoutDashboard,
  Users,
  Milk,
  BookOpen,
  FileText,
  Banknote,
  Wheat,
  Wallet,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';

/* Split out of Sidebar.jsx so that file exports only the Sidebar component
   (react-refresh/only-export-components requires component files to export
   components only, or Fast Refresh falls back to a full page reload). */

export const APP_NAME = 'KsheerSetu';
export const APP_MARK = 'ks';

/**
 * Single source of truth for navigation. Labels are translation keys, not
 * display text — every consumer (Sidebar, Topbar breadcrumb, page titles)
 * resolves them through `t()` so nav stays in sync across all languages.
 * `roles` restricts an item to those roles. `tag` renders a chip on the right.
 */
export const NAV_GROUPS = [
  {
    labelKey: 'nav.group.overview',
    items: [{ labelKey: 'nav.dashboard', to: '/dashboard', icon: LayoutDashboard }],
  },
  {
    labelKey: 'nav.group.operations',
    items: [
      { labelKey: 'nav.farmers', to: '/farmers', icon: Users },
      { labelKey: 'nav.milkCollection', to: '/milk-collection', icon: Milk },
    ],
  },
  {
    labelKey: 'nav.group.finance',
    items: [
      { labelKey: 'nav.ledger', to: '/ledger', icon: BookOpen },
      { labelKey: 'nav.statements', to: '/statements', icon: FileText },
      { labelKey: 'nav.cashAdvances', to: '/cash-advances', icon: Banknote },
      { labelKey: 'nav.feedSales', to: '/feed-sales', icon: Wheat },
      { labelKey: 'nav.payments', to: '/payments', icon: Wallet },
      { labelKey: 'nav.settlements', to: '/settlements', icon: Scale },
    ],
  },
  {
    labelKey: 'nav.group.administration',
    items: [
      {
        labelKey: 'nav.rateCards',
        to: '/rate-cards',
        icon: SlidersHorizontal,
        roles: ['ADMIN'],
        tag: 'ADM',
      },
    ],
  },
];

/** Resolve a pathname to { group, item } for breadcrumbs and titles. */
export function findNavItem(pathname) {
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (pathname === item.to || pathname.startsWith(`${item.to}/`)) {
        return { group, item };
      }
    }
  }
  return null;
}

/** "Ravi Sharma" -> "RS". Shared by Sidebar and Topbar. */
export function initialsOf(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase();
}
