import { createRoute, lazyRouteComponent } from '@tanstack/react-router';
import { rootRoute } from './routeTree.js';
import { checkAuth } from '../utils/helper.js';

export const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: lazyRouteComponent(() => import('../pages/DashboardPage.jsx')),
  beforeLoad: checkAuth,
});
