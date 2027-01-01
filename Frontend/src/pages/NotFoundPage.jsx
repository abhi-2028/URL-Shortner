import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';

const NotFoundPage = () => (
  <section className="flex min-h-[calc(100vh-176px)] items-center justify-center bg-white px-4 py-12 text-center sm:px-8">
    <div className="w-full max-w-[620px]">
      <img
        src="/art/shortli-broken.svg"
        alt=""
        width={330}
        height={280}
        className="mx-auto h-auto w-[280px] max-w-full sm:w-[330px]"
      />
      <p className="mt-5 font-mono text-[13px] tracking-[0.12em] text-accent">
        404 / SHORT LINK
      </p>
      <h1 className="mt-3.5 font-display text-[38px] font-bold leading-[1.02] tracking-[-0.055em] text-ink sm:text-[52px]">
        This link is unavailable
      </h1>
      <p className="mx-auto mt-5 max-w-[520px] text-[16px] leading-7 text-ink-muted">
        Check the spelling or ask the sender for a new link. It may have expired, been paused or been deleted.
      </p>

      <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          to="/"
          className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[10px] border border-accent bg-accent px-6 font-display text-[15px] font-bold text-white transition-colors hover:border-accent-hover hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          Go to Shortli
        </Link>
        <Link
          to="/dashboard"
          className="inline-flex min-h-[52px] w-full items-center justify-center rounded-[10px] border border-line bg-white px-6 font-display text-[15px] font-bold text-ink transition-colors hover:border-line-strong hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
        >
          Open dashboard
        </Link>
      </div>
    </div>
  </section>
);

export default NotFoundPage;
