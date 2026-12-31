import { createRoute, lazyRouteComponent, redirect } from '@tanstack/react-router';
import { rootRoute } from './routeTree.js';

export const redirectIfAuthenticated = ({ context }) => {
  if (context?.store?.getState?.().auth?.isAuthenticated) {
    throw redirect({ to: '/dashboard' });
  }
};

export const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth',
  component: lazyRouteComponent(() => import('../pages/AuthPage.jsx')),
  beforeLoad: redirectIfAuthenticated,
  validateSearch: (search) => ({
    mode: search.mode === 'register' ? 'register' : undefined,
  }),
});
