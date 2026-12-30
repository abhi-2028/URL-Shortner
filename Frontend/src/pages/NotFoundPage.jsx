import { Link } from '@tanstack/react-router';
import { ArrowLeft, Link2Off } from 'lucide-react';

const NotFoundPage = () => (
  <section className="relative flex min-h-[calc(100vh-8rem)] items-center justify-center bg-[#FAFAFA] px-4 py-14">
    <div
      aria-hidden="true"
      className="bg-hairline-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_40%,#000_25%,transparent_100%)]"
    />

    <div className="relative w-full max-w-lg rounded-[14px] border border-[#E5E5E0] bg-white p-8 text-center shadow-[0_14px_38px_-24px_rgba(13,13,13,0.16)] sm:p-11">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[10px] border border-[#E5E5E0] bg-[#FAFAFA] text-[#0D0D0D]">
        <Link2Off className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
      </div>

      <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0F766E]">
        404 · Link unavailable
      </p>
      <h1 className="mt-2.5 text-[1.65rem] font-semibold tracking-[-0.03em] text-[#0D0D0D] sm:text-[2rem]">
        We couldn&apos;t find that short link
      </h1>
      <p className="mx-auto mt-3 max-w-sm text-[14.5px] leading-relaxed text-[#6B6B65]">
        This link may have been paused, expired, deleted by its owner, or typed incorrectly.
      </p>

      <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
        <Link
          to="/"
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border border-[#0D0D0D] bg-[#0D0D0D] px-5 text-sm font-medium text-white transition-colors hover:bg-[#262624] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D]/25 sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          Go to Shortli
        </Link>
        <Link
          to="/dashboard"
          className="inline-flex h-10 w-full items-center justify-center rounded-[8px] border border-[#E5E5E0] bg-white px-5 text-sm font-medium text-[#0D0D0D] transition-colors hover:bg-[#F4F4F2] sm:w-auto"
        >
          Open dashboard
        </Link>
      </div>
    </div>
  </section>
);

export default NotFoundPage;
