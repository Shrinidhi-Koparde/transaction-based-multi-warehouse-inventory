import {
  Activity,
  ArrowLeftRight,
  BarChart3,
  Boxes,
  CheckSquare,
  LayoutDashboard,
  Route,
  Settings,
  ShieldAlert,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';

export const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      {
        path: '/dashboard',
        label: 'Dashboard',
        title: 'Operational Dashboard',
        icon: LayoutDashboard,
        permission: 'VIEW_DASHBOARD',
      },
      {
        path: '/inventory',
        label: 'Inventory Management',
        title: 'Inventory Management',
        icon: Boxes,
        permission: 'VIEW_INVENTORY',
      },
      {
        path: '/warehouses',
        label: 'Warehouse Management',
        title: 'Warehouse Network',
        icon: Warehouse,
        permission: 'VIEW_WAREHOUSES',
      },
    ],
  },
  {
    label: 'Redistribution Engines',
    items: [
      {
        path: '/risk',
        label: 'Demand & Inventory Risk',
        title: 'Demand & Inventory Risk (E1)',
        icon: ShieldAlert,
        permission: 'VIEW_RISK',
        engineTag: 'E1',
      },
      {
        path: '/transfers',
        label: 'Transfer Requests',
        title: 'Transfer Requests',
        icon: ArrowLeftRight,
        permission: 'VIEW_TRANSFERS',
      },
      {
        path: '/recommendations',
        label: 'Source Recommendations',
        title: 'Source Recommendations (E2)',
        icon: Route,
        permission: 'VIEW_RECOMMENDATIONS',
        engineTag: 'E2',
      },
      {
        path: '/approvals',
        label: 'Approvals',
        title: 'Approvals & Reservations (E3/E4)',
        icon: CheckSquare,
        permission: 'VIEW_APPROVALS',
      },
    ],
  },
  {
    label: 'Execution & Insights',
    items: [
      {
        path: '/shipments',
        label: 'Logistics & Tracking',
        title: 'Logistics & Shipment Tracking',
        icon: Truck,
        permission: 'VIEW_SHIPMENTS',
      },
      {
        path: '/monitoring',
        label: 'Operations Monitoring',
        title: 'Operations Monitoring (E4)',
        icon: Activity,
        permission: 'VIEW_MONITORING',
      },
      {
        path: '/reports',
        label: 'Reports & Analytics',
        title: 'Reports & Analytics',
        icon: BarChart3,
        permission: 'VIEW_REPORTS',
      },
    ],
  },
  {
    label: 'Administration',
    items: [
      {
        path: '/users',
        label: 'User Management',
        title: 'User Management',
        icon: Users,
        permission: 'MANAGE_USERS',
      },
      {
        path: '/settings',
        label: 'Settings',
        title: 'Platform Settings',
        icon: Settings,
        permission: 'VIEW_SETTINGS',
      },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function getPageTitleForPath(pathname) {
  if (pathname.startsWith('/warehouses/')) return 'Warehouse Details';
  const match = ALL_NAV_ITEMS.find((item) => pathname === item.path || pathname.startsWith(`${item.path}/`));
  return match?.title || 'InStock Operations';
}
