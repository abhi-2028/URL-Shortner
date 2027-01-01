import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import UserUrl from '../components/UserUrl.jsx';

const mockGetAllUserUrls = vi.fn();
const mockDeleteShortUrl = vi.fn();
const mockToggleShortUrlStatus = vi.fn();
const mockUpdateShortUrl = vi.fn();

vi.mock('../api/user.api.js', () => ({
  getAllUserUrls: (...args) => mockGetAllUserUrls(...args),
}));

vi.mock('../api/shortUrl.api.js', () => ({
  deleteShortUrl: (...args) => mockDeleteShortUrl(...args),
  toggleShortUrlStatus: (...args) => mockToggleShortUrlStatus(...args),
  updateShortUrl: (...args) => mockUpdateShortUrl(...args),
}));

const sampleResponse = {
  urls: [
    {
      id: 'url-1',
      full: 'https://example.com/long-article',
      short: 'docs-1',
      shortUrl: 'https://url-sml.vercel.app/docs-1',
      clicks: 12,
      isActive: true,
      expiresAt: null,
      createdAt: '2026-12-28T00:00:00.000Z',
    },
  ],
  pagination: { page: 1, limit: 5, total: 1, totalPages: 1 },
};

function renderUserUrl(props = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <UserUrl {...props} />
    </QueryClientProvider>,
  );
}

describe('UserUrl', () => {
  beforeEach(() => {
    mockGetAllUserUrls.mockReset();
    mockDeleteShortUrl.mockReset();
    mockToggleShortUrlStatus.mockReset();
    mockUpdateShortUrl.mockReset();
  });

  it('renders fetched URLs, applies status filter/sort, and handles deletion confirmation', async () => {
    const user = userEvent.setup();
    mockGetAllUserUrls.mockResolvedValue(sampleResponse);
    mockDeleteShortUrl.mockResolvedValueOnce({ message: 'Deleted' });

    renderUserUrl();

    expect(await screen.findAllByRole('link', { name: 'https://url-sml.vercel.app/docs-1' })).not.toHaveLength(0);

    await user.selectOptions(screen.getByLabelText(/filter by status/i), 'paused');
    await waitFor(() => {
      expect(mockGetAllUserUrls).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'paused', page: 1 }),
      );
    });

    const moreButtons = screen.getAllByRole('button', { name: /more actions for docs-1/i });
    await user.click(moreButtons[0]);

    await user.click(screen.getByRole('menuitem', { name: /delete/i }));
    expect(
      await screen.findByRole('dialog', { name: /confirm delete short url/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^delete$/i }));
    await waitFor(() => {
      expect(mockDeleteShortUrl).toHaveBeenCalledWith('url-1', expect.anything());
    });
    expect(await screen.findByText('Short link deleted.')).toBeInTheDocument();
  });

  it('scopes status and click summary to the current page and counts expired+paused once', async () => {
    mockGetAllUserUrls.mockResolvedValue({
      urls: [
        { id: '1', full: 'https://a.test', short: 'a1', shortUrl: 'https://s.test/a1', clicks: 248, isActive: true, expiresAt: null, createdAt: '2026-12-01T00:00:00.000Z' },
        { id: '2', full: 'https://b.test', short: 'b1', shortUrl: 'https://s.test/b1', clicks: 179, isActive: false, expiresAt: null, createdAt: '2026-12-02T00:00:00.000Z' },
        { id: '3', full: 'https://c.test', short: 'c1', shortUrl: 'https://s.test/c1', clicks: 86, isActive: false, expiresAt: '2020-01-01T00:00:00.000Z', createdAt: '2026-12-03T00:00:00.000Z' },
        { id: '4', full: 'https://d.test', short: 'd1', shortUrl: 'https://s.test/d1', clicks: 53, isActive: true, expiresAt: null, createdAt: '2026-12-04T00:00:00.000Z' },
        { id: '5', full: 'https://e.test', short: 'e1', shortUrl: 'https://s.test/e1', clicks: 34, isActive: true, expiresAt: null, createdAt: '2026-12-05T00:00:00.000Z' },
      ],
      pagination: { page: 1, limit: 5, total: 23, totalPages: 5 },
    });

    renderUserUrl();

    expect(await screen.findByText(/on this page/i)).toBeInTheDocument();
    expect(screen.getByText('3 active')).toBeInTheDocument();
    expect(screen.getByText('1 paused')).toBeInTheDocument();
    expect(screen.getByText('1 expired')).toBeInTheDocument();
    expect(screen.getByText('600 clicks')).toBeInTheDocument();
    expect(screen.getByText(/1–5/)).toBeInTheDocument();
  });

  it('shows Try again button on error and calls refetch when clicked', async () => {
    const user = userEvent.setup();
    mockGetAllUserUrls
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce(sampleResponse);

    renderUserUrl();

    expect(await screen.findByRole('alert')).toHaveTextContent(/network unavailable/i);
    await user.click(screen.getByRole('button', { name: /try again/i }));

    expect(await screen.findAllByRole('link', { name: 'https://url-sml.vercel.app/docs-1' })).not.toHaveLength(0);
  });

  it('omits Pause/Resume for expired links and sends diff-only PATCH with rename warning', async () => {
    const user = userEvent.setup();
    mockGetAllUserUrls.mockResolvedValue({
      urls: [
        {
          id: 'exp-1',
          full: 'https://example.com/old',
          short: 'old-slug',
          shortUrl: 'https://s.test/old-slug',
          clicks: 4,
          isActive: true,
          expiresAt: '2020-01-01T00:00:00.000Z',
          createdAt: '2019-12-01T00:00:00.000Z',
        },
      ],
      pagination: { page: 1, limit: 5, total: 1, totalPages: 1 },
    });
    mockUpdateShortUrl.mockResolvedValueOnce({
      url: { id: 'exp-1', full: 'https://example.com/new', short: 'old-slug', shortUrl: 'https://s.test/old-slug' },
    });

    renderUserUrl();

    const moreButtons = await screen.findAllByRole('button', { name: /more actions for old-slug/i });
    await user.click(moreButtons[0]);

    expect(screen.queryByRole('menuitem', { name: /^pause$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: /^resume$/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('menuitem', { name: /^edit$/i }));
    expect(await screen.findByRole('dialog', { name: /edit short url/i })).toBeInTheDocument();

    const urlInput = screen.getByLabelText(/destination url/i);
    await user.clear(urlInput);
    await user.type(urlInput, 'https://example.com/new');
    expect(screen.queryByText(/breaks shared links/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /save changes/i }));
    await waitFor(() => {
      expect(mockUpdateShortUrl).toHaveBeenCalledWith('exp-1', { url: 'https://example.com/new' });
    });
  });

  it('shows rename warning only when slug changes and allows Reset filters when empty', async () => {
    const user = userEvent.setup();
    mockGetAllUserUrls.mockImplementation(({ search }) =>
      Promise.resolve(
        search
          ? { urls: [], pagination: { page: 1, limit: 5, total: 0, totalPages: 1 } }
          : sampleResponse,
      ),
    );

    renderUserUrl();

    const moreButtons = await screen.findAllByRole('button', { name: /more actions for docs-1/i });
    await user.click(moreButtons[0]);
    await user.click(screen.getByRole('menuitem', { name: /^edit$/i }));

    const slugInput = await screen.findByLabelText(/short slug/i);
    await user.clear(slugInput);
    await user.type(slugInput, 'docs-2');
    expect(screen.getByRole('alert')).toHaveTextContent(/breaks shared links/i);
    await user.click(screen.getByRole('button', { name: /cancel/i }));

    await user.type(screen.getByLabelText(/search your short urls/i), 'missing-slug');
    expect(await screen.findByText(/no matching links/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(await screen.findAllByRole('link', { name: 'https://url-sml.vercel.app/docs-1' })).not.toHaveLength(0);
  });
});
