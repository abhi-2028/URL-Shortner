import { Link } from '@tanstack/react-router';

const NotFoundPage = () => (
  <section className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
    <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
      <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
        <svg
          aria-hidden="true"
          className="size-10"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M13.5 6.75 15 5.25a4.243 4.243 0 0 1 6 6l-3 3a4.243 4.243 0 0 1-6 0m-1.5 3-1.5 1.5a4.243 4.243 0 0 1-6-6l3-3a4.243 4.243 0 0 1 6 0m-3 3 6 6"
          />
          <path strokeLinecap="round" d="m4 4 16 16" />
        </svg>
      </div>

      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">
        Link unavailable
      </p>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        We couldn’t find that short link
      </h1>
      <p className="mx-auto mt-4 max-w-md text-base leading-7 text-slate-600">
        It may have been deleted by its creator, or the address may have been entered incorrectly.
      </p>

      <div className="mx-auto mt-7 flex max-w-md items-start gap-3 rounded-xl bg-slate-50 p-4 text-left">
        <span className="rounded-md bg-white px-2 py-1 text-xs font-bold text-slate-500 shadow-sm">
          404
        </span>
        <p className="text-sm leading-6 text-slate-600">
          Short links can stop working when they’re removed.
        </p>
      </div>

      <Link
        to="/"
        className="mt-8 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        Go to URL Shortener
      </Link>
    </div>
  </section>
);

export default NotFoundPage;
