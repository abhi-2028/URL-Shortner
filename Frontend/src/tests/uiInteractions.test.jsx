import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ShortUrlResult from '../components/ShortUrlResult.jsx';
import DeleteUrlModal from '../components/DeleteUrlModal.jsx';
import { redirectIfAuthenticated } from '../routing/auth.route.js';

describe('ShortUrlResult clipboard handling', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a visible error message when clipboard and fallback copy fail', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: vi.fn().mockRejectedValue(new Error('Permission denied')),
      },
    });
    document.execCommand = vi.fn().mockReturnValue(false);

    render(<ShortUrlResult shortUrl="https://url-sml.vercel.app/test-1" />);
    await user.click(screen.getByRole('button', { name: /copy/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /clipboard access blocked/i,
    );
  });
});

describe('Modal accessibility', () => {
  it('locks body scroll, closes on Escape, and restores focus to trigger element', async () => {
    const user = userEvent.setup();
    const trigger = document.createElement('button');
    trigger.textContent = 'Open dialog';
    document.body.appendChild(trigger);
    trigger.focus();

    const onClose = vi.fn();
    const { unmount } = render(
      <DeleteUrlModal
        item={{ id: '1', short: 'abc123' }}
        isDeleting={false}
        errorMessage=""
        onConfirm={vi.fn()}
        onClose={onClose}
      />,
    );

    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByRole('button', { name: /cancel/i })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    unmount();
    expect(document.body.style.overflow).toBe('');
    expect(trigger).toHaveFocus();
    document.body.removeChild(trigger);
  });
});

describe('authRoute redirect guard', () => {
  it('redirects authenticated users away from /auth to /dashboard', () => {
    const context = {
      store: {
        getState: () => ({ auth: { isAuthenticated: true } }),
      },
    };

    expect(() => redirectIfAuthenticated({ context })).toThrow();
  });

  it('allows guests to stay on /auth', () => {
    const context = {
      store: {
        getState: () => ({ auth: { isAuthenticated: false } }),
      },
    };

    expect(() => redirectIfAuthenticated({ context })).not.toThrow();
  });
});
