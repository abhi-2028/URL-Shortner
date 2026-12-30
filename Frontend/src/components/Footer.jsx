import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import BrandMark from './ui/BrandMark.jsx';

const Footer = () => (
  <footer className="border-t border-[#E5E5E0] bg-white">
    <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 px-4 py-7 sm:flex-row sm:items-center sm:px-6 lg:px-8">
      <div className="flex items-center gap-4">
        <Link to="/" className="inline-flex">
          <BrandMark size="sm" />
        </Link>
        <span className="text-xs text-[#8C8C85]">
          &copy; {new Date().getFullYear()} Shortli
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-5 text-[13px] text-[#6B6B65]">
        <a href="/#features" className="transition-colors hover:text-[#0D0D0D]">
          Features
        </a>
        <Link to="/dashboard" className="transition-colors hover:text-[#0D0D0D]">
          Dashboard
        </Link>
        <a
          href="https://github.com/abhi-2028/URL-Shortner"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 transition-colors hover:text-[#0D0D0D]"
        >
          GitHub
          <ArrowUpRight className="h-3.5 w-3.5 text-[#8C8C85]" />
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
