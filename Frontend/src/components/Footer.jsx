import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import BrandMark from './ui/BrandMark.jsx';

const Footer = () => (
  <footer className="border-t border-[#E5E5E0] bg-white">
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <Link to="/" className="inline-flex">
            <BrandMark />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#6B6B65]">
            A simpler way to shorten, manage, and share your links—with custom slugs, expiration
            controls, and QR codes.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0D0D0D]">
              Product
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#6B6B65]">
              <li>
                <a href="/#product" className="transition-colors hover:text-[#0D0D0D]">
                  Overview
                </a>
              </li>
              <li>
                <a href="/#features" className="transition-colors hover:text-[#0D0D0D]">
                  Features
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="transition-colors hover:text-[#0D0D0D]">
                  How it works
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0D0D0D]">
              Workspace
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#6B6B65]">
              <li>
                <Link to="/dashboard" className="transition-colors hover:text-[#0D0D0D]">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/auth" className="transition-colors hover:text-[#0D0D0D]">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to="/auth" className="transition-colors hover:text-[#0D0D0D]">
                  Create account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0D0D0D]">
              Source
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#6B6B65]">
              <li>
                <a
                  href="https://github.com/abhi-2028/URL-Shortner"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#0D0D0D]"
                >
                  GitHub Repository
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#8C8C85]" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E5E5E0] pt-6 text-xs text-[#6B6B65] sm:flex-row sm:items-center">
        <p>&copy; {new Date().getFullYear()} Shortli. Built by Abhirup Biswas.</p>
        <p className="font-mono text-[11px] text-[#8C8C85]">url-sml.vercel.app</p>
      </div>
    </div>
  </footer>
);

export default Footer;
