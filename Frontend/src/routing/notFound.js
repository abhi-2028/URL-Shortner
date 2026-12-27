import { createRoute } from '@tanstack/react-router';
import { rootRoute } from './routeTree.js';
import NotFoundPage from '../pages/NotFoundPage.jsx';

export const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/not-found',
  component: NotFoundPage,
});
