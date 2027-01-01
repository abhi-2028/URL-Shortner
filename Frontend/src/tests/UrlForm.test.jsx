import { configureStore } from '@reduxjs/toolkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import UrlForm from '../components/UrlForm.jsx';
import authReducer from '../store/slice/authSlice.js';

const mockCreateShortUrl = vi.fn();
const mockGetCurrentUser = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, children, ...props }) => (
    <a href={typeof to === 'string' ? to : '#'} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('../api/shortUrl.api.js', () => ({
  createShortUrl: (...args) => mockCreateShortUrl(...args),
}));
vi.mock('../api/user.api.js', () => ({
  getCurrentUser: (...args) => mockGetCurrentUser(...args),
}));

function renderUrlForm({ isAuthenticated = false, variant = 'default' } = {}) {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        user: isAuthenticated ? { id: 'u1', name: 'Abhirup' } : null,
        isAuthenticated,
      },
    },
  });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

  render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <UrlForm variant={variant} />
      </QueryClientProvider>
    </Provider>,
  );

  return { invalidateSpy };
}

describe('UrlForm', () => {
  beforeEach(() => {
    mockCreateShortUrl.mockReset();
    mockGetCurrentUser.mockReset();
    mockGetCurrentUser.mockResolvedValue({ user: { id: 'u1', name: 'Abhirup' } });
  });

  it('shows validation error when submitted empty and hides slug/expiry for guests', () => {
    renderUrlForm({ isAuthenticated: false });

    expect(screen.queryByLabelText(/custom slug/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/expires at/i)).not.toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: /shorten url/i }));
    return waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Please enter a URL.');
    });
  });

  it('submits URL with custom slug when authenticated and invalidates userUrls query', async () => {
    const user = userEvent.setup();
    mockCreateShortUrl.mockResolvedValueOnce('https://url-sml.vercel.app/my-docs');

    const { invalidateSpy } = renderUrlForm({ isAuthenticated: true });

    await user.type(screen.getByLabelText(/destination url/i), 'https://example.com/docs');
    await user.type(screen.getByLabelText(/custom slug/i), 'my-docs');
    await user.click(screen.getByRole('button', { name: /shorten url/i }));

    await waitFor(() => {
      expect(mockCreateShortUrl).toHaveBeenCalledWith('https://example.com/docs', 'my-docs', '');
    });

    expect(await screen.findByRole('link', { name: 'https://url-sml.vercel.app/my-docs' })).toBeInTheDocument();
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['userUrls'] });
  });

  it('swaps guest hero form for result panel and resets on Shorten another', async () => {
    const user = userEvent.setup();
    mockCreateShortUrl.mockResolvedValueOnce('https://short.test/abc');

    renderUrlForm({ isAuthenticated: false, variant: 'hero' });

    await user.type(screen.getByLabelText(/destination url/i), 'example.com/docs');
    await user.click(screen.getByRole('button', { name: /shorten url/i }));

    await waitFor(() => {
      expect(mockCreateShortUrl).toHaveBeenCalledWith('https://example.com/docs', '', '');
    });

    expect(await screen.findByText(/your link is ready/i)).toBeInTheDocument();
    expect(screen.getByText(/copy this guest link before leaving/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/destination url/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /shorten another/i }));
    expect(screen.getByLabelText(/destination url/i)).toBeInTheDocument();
  });

  it('renders signed-in hero controls and blocks submit when session check fails', async () => {
    const user = userEvent.setup();
    mockGetCurrentUser.mockResolvedValueOnce({ user: null });

    renderUrlForm({ isAuthenticated: true, variant: 'hero' });

    expect(screen.getByLabelText(/custom slug/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/expires at/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /open dashboard/i })).toHaveAttribute('href', '/dashboard');

    await user.type(screen.getByLabelText(/destination url/i), 'https://example.com');
    await user.click(screen.getByRole('button', { name: /shorten url/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/session has expired/i);
    expect(mockCreateShortUrl).not.toHaveBeenCalled();
  });

  it('rejects unsupported schemes and reserved slugs before calling the API', async () => {
    const user = userEvent.setup();
    renderUrlForm({ isAuthenticated: true, variant: 'hero' });

    await user.type(screen.getByLabelText(/destination url/i), 'javascript:alert(1)');
    await user.click(screen.getByRole('button', { name: /shorten url/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/http:\/\/ or https:\/\//i);
    expect(mockCreateShortUrl).not.toHaveBeenCalled();

    const urlInput = screen.getByLabelText(/destination url/i);
    await user.clear(urlInput);
    await user.type(urlInput, 'https://example.com/ok');
    await user.type(screen.getByLabelText(/custom slug/i), 'Dashboard');
    await user.click(screen.getByRole('button', { name: /shorten url/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/reserved/i);
    expect(mockCreateShortUrl).not.toHaveBeenCalled();
  });
});
