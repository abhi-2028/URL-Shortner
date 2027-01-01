import { Link } from '@tanstack/react-router';
import { useSelector } from 'react-redux';
import { Link2, QrCode, SlidersHorizontal } from 'lucide-react';
import UrlForm from '../components/UrlForm.jsx';

const FEATURES = [
  {
    icon: Link2,
    title: 'Custom links',
    description: 'Choose a short name people can type and remember.',
  },
  {
    icon: QrCode,
    title: 'QR codes',
    description: 'Download a PNG for a slide, a poster or a menu.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Link controls',
    description: 'Change a destination, pause a link or set an expiry date.',
  },
];

const HomePage = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="bg-white text-ink">
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-4 pb-12 pt-8 sm:px-8 sm:pt-12 lg:grid-cols-[minmax(0,606px)_minmax(0,565px)] lg:gap-8 lg:pb-16 lg:pt-14 xl:px-0">
          <div className="min-w-0">
            <h1 className="font-display text-[44px] font-bold leading-[1.02] tracking-[-0.065em] text-ink sm:text-[68px] lg:text-[86px]">
              <span className="block">Long URL in.</span>
              <span className="block text-accent">Short link out.</span>
            </h1>

            <p className="mt-6 max-w-md text-[16px] leading-[1.55] text-ink-muted sm:mt-7 sm:text-[18px]">
              Paste a link to get a shorter URL and a QR code.
            </p>

            <div className="mt-7 max-w-[606px]">
              <UrlForm variant="hero" />
            </div>

            {!isAuthenticated && (
              <p className="mt-4 text-[14px] text-ink-muted">
                No sign-up needed.{' '}
                <Link
                  to="/auth"
                  search={{ mode: 'register' }}
                  className="font-bold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Create an account
                </Link>{' '}
                to manage future links.
              </p>
            )}
          </div>

          <img
            src="/art/shortli-day.svg"
            alt=""
            width={580}
            height={480}
            className="hidden h-auto w-full max-w-[565px] justify-self-end lg:block"
          />
        </div>
      </section>

      <section
        id="features"
        className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8 lg:py-16 xl:px-0"
      >
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex flex-col">
              <div className="inline-flex h-[50px] w-[50px] items-center justify-center rounded-[12px] bg-accent-soft text-accent">
                <Icon className="h-[22px] w-[22px]" strokeWidth={1.8} aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-[18px] font-bold tracking-[-0.02em] text-ink">
                {title}
              </h2>
              <p className="mt-1.5 max-w-[300px] text-[15px] leading-[1.55] text-ink-muted">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
