import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import BrandMark from './ui/BrandMark.jsx';

const Footer = () => (
  <footer className="border-t border-line bg-white">
    <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-4 py-7 sm:flex-row sm:items-center sm:px-8 xl:px-0">
      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="inline-flex rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <BrandMark size="sm" />
        </Link>
        <span className="text-[13px] text-ink-subtle">
          &copy; {new Date().getFullYear()} Shortli
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-5 text-[14px] text-ink-muted">
        <a
          href="/#features"
          className="rounded-[4px] transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Features
        </a>
        <Link
          to="/dashboard"
          className="rounded-[4px] transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Dashboard
        </Link>
        <a
          href="https://github.com/abhi-2028/URL-Shortner"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-[4px] transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          GitHub
          <ArrowUpRight className="h-3.5 w-3.5 text-ink-subtle" strokeWidth={1.8} aria-hidden="true" />
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
