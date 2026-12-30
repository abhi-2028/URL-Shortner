import { Link } from '@tanstack/react-router';
import { useSelector } from 'react-redux';
import { ArrowRight, Link2, QrCode, SlidersHorizontal } from 'lucide-react';
import UrlForm from '../components/UrlForm.jsx';

const FEATURES = [
  {
    icon: Link2,
    title: 'Custom slugs',
    description: 'Turn random codes into clean, readable links you can remember and share.',
  },
  {
    icon: QrCode,
    title: 'Instant QR codes',
    description: 'Generate and download crisp PNG QR codes for print, slides, or mobile.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Link controls',
    description: 'Edit destinations, pause redirects, or set expiration dates anytime.',
  },
];

const HomePage = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="bg-[#FAFAFA] text-[#0D0D0D]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#E5E5E0] bg-white">
        <div
          aria-hidden="true"
          className="bg-hairline-grid pointer-events-none absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_70%_65%_at_50%_0%,#000_40%,transparent_100%)]"
        />

        <div className="relative mx-auto max-w-4xl px-4 pb-20 pt-16 sm:px-6 sm:pb-28 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-[2.35rem] font-semibold leading-[1.06] tracking-[-0.035em] text-[#0D0D0D] sm:text-[3.5rem]">
              Short links. More possibilities.
            </h1>

            <p className="mx-auto mt-4 max-w-md text-[15.5px] leading-relaxed text-[#6B6B65] sm:text-[17px]">
              Shorten, customize, and share links in seconds.
            </p>
          </div>

          <div className="mx-auto mt-9 max-w-xl rounded-[12px] border border-[#E5E5E0] bg-white p-3.5 shadow-[0_14px_38px_-22px_rgba(13,13,13,0.16)] sm:p-4">
            <UrlForm variant="hero" />
          </div>

          <p className="mt-4 text-center text-[13px] text-[#6B6B65]">
            {isAuthenticated ? (
              <>
                Need to edit or track links?{' '}
                <Link
                  to="/dashboard"
                  className="font-medium text-[#0F766E] hover:underline"
                >
                  Open dashboard
                </Link>
              </>
            ) : (
              <>
                No sign-up needed.{' '}
                <Link
                  to="/auth"
                  className="font-medium text-[#0F766E] hover:underline"
                >
                  Create an account
                </Link>{' '}
                for custom slugs and link controls.
              </>
            )}
          </p>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex flex-col">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E5E5E0] bg-white text-[#0F766E]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-[16px] font-semibold tracking-[-0.015em] text-[#0D0D0D]">
                {title}
              </h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[#6B6B65]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Simple CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[12px] border border-[#0D0D0D] bg-[#0D0D0D] px-6 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-10">
          <div>
            <h2 className="text-[1.35rem] font-semibold tracking-[-0.025em] text-white sm:text-[1.6rem]">
              Manage all your links in one place.
            </h2>
            <p className="mt-1.5 text-[14px] text-neutral-400">
              Free to use. Takes seconds to get started.
            </p>
          </div>
          <Link
            to={isAuthenticated ? '/dashboard' : '/auth'}
            className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-[8px] bg-white px-5 text-sm font-medium text-[#0D0D0D] transition-colors hover:bg-neutral-200 sm:w-auto"
          >
            {isAuthenticated ? 'Go to dashboard' : 'Get started'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
