import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';

const NotFoundPage = () => (
  <section className="flex min-h-[calc(100vh-176px)] items-center justify-center bg-white px-4 py-12 text-center">
    <div className="w-full max-w-[620px]">
      <img src="/art/shortli-broken.svg" alt="" width="330" height="280" className="mx-auto h-auto w-[330px] max-w-full" />
      <p className="mt-4 font-mono text-[13px] tracking-[0.12em] text-accent">
        404 / SHORT LINK
      </p>
      <h1 className="mt-4 font-display text-[52px] leading-[1.02] tracking-[-0.055em] text-ink max-sm:text-[38px]">
        This link is unavailable
      </h1>
      <p className="mx-auto mt-6 max-w-[520px] text-[16px] leading-7 text-ink-muted">
        Check the spelling or ask the sender for a new link. It may have expired, been paused or been deleted.
      </p>

      <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
        <Link
          to="/"
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] border border-accent bg-accent px-5 text-[15px] font-display text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          Go to Shortli
        </Link>
        <Link
          to="/dashboard"
          className="inline-flex h-12 w-full items-center justify-center rounded-[10px] border border-line bg-white px-5 text-[15px] font-display text-ink transition-colors hover:bg-subtle sm:w-auto"
        >
          Open dashboard
        </Link>
      </div>
    </div>
  </section>
);

export default NotFoundPage;
