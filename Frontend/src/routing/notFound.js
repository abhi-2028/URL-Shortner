import { createRoute, lazyRouteComponent } from '@tanstack/react-router';
import { rootRoute } from './routeTree.js';

export const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/not-found',
  component: lazyRouteComponent(() => import('../pages/NotFoundPage.jsx')),
});
