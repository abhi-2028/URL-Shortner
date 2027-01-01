import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import NotFoundPage from '../pages/NotFoundPage.jsx';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, children, ...props }) => (
    <a href={typeof to === 'string' ? to : '#'} {...props}>
      {children}
    </a>
  ),
}));

describe('NotFoundPage', () => {
  it('renders unavailable copy and links to / and /dashboard', () => {
    render(<NotFoundPage />);

    expect(screen.getByText('404 / SHORT LINK')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /this link is unavailable/i })).toBeInTheDocument();
    expect(
      screen.getByText(/check the spelling or ask the sender for a new link/i),
    ).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /go to shortli/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /open dashboard/i })).toHaveAttribute(
      'href',
      '/dashboard',
    );
  });
});
