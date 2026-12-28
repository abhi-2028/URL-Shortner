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

function renderUserUrl() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <UserUrl />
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

    expect(await screen.findAllByText('https://url-sml.vercel.app/docs-1')).not.toHaveLength(0);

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
});
