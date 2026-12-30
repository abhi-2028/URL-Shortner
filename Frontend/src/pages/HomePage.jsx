import { Suspense, lazy, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useSelector } from 'react-redux';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Copy,
  Link2,
  PauseCircle,
  PlayCircle,
  QrCode,
  ShieldCheck,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import UrlForm from '../components/UrlForm.jsx';
import { copyToClipboard } from '../utils/clipboard.js';

const QrCodeModal = lazy(() => import('../components/QrCodeModal.jsx'));
const QrPreviewCanvas = lazy(() => import('../components/QrPreviewCanvas.jsx'));

const PREVIEW_TABS = [
  { id: 'link', label: 'Short link' },
  { id: 'controls', label: 'Alias & expiry' },
  { id: 'qr', label: 'QR export' },
];

const STEPS = [
  {
    number: '01',
    title: 'Paste your long URL',
    description:
      'Enter any http or https address directly in the hero composer—no sign-up required for quick anonymous links.',
  },
  {
    number: '02',
    title: 'Customize when you need control',
    description:
      'Sign in to pick readable custom slugs (2–40 chars) and optional future expiration timestamps.',
  },
  {
    number: '03',
    title: 'Share and manage anytime',
    description:
      'Copy short links, export crisp PNG QR codes, edit destinations, or pause and resume redirects immediately.',
  },
];

const HomePage = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('link');
  const [lastCreated, setLastCreated] = useState(null);
  const [draftUrl, setDraftUrl] = useState('');
  const [copiedPreview, setCopiedPreview] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const previewShortUrl = lastCreated?.shortUrl || 'https://url-sml.vercel.app/your-slug';
  const previewDestination =
    lastCreated?.destination || draftUrl.trim() || 'https://example.com/long-article';
  const previewSlug = lastCreated?.shortUrl
    ? lastCreated.shortUrl.split('/').filter(Boolean).pop()
    : 'launch-notes';
  const previewQrValue = lastCreated?.shortUrl || 'https://url-sml.vercel.app';
  const hasRealLink = Boolean(lastCreated?.shortUrl);

  const handlePreviewCopy = async () => {
    const res = await copyToClipboard(previewShortUrl);
    if (res.ok) {
      setCopiedPreview(true);
      setTimeout(() => setCopiedPreview(false), 1800);
    }
  };

  return (
    <div className="bg-[#FAFAFA] text-[#0D0D0D]">
      {/* Hero Section */}
      <section
        id="product"
        className="relative overflow-hidden border-b border-[#E5E5E0] bg-white"
      >
        <div
          aria-hidden="true"
          className="bg-hairline-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,#000_45%,transparent_100%)]"
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E5E0] bg-[#FAFAFA] px-3 py-1 text-[12px] font-medium text-[#3F3F3B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" aria-hidden="true" />
              Shortli · Custom slugs · Expiration · QR codes
            </div>

            <h1 className="mt-6 text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.035em] text-[#0D0D0D] sm:text-[3.25rem] lg:text-[3.65rem]">
              Short links. More possibilities.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-[15.5px] leading-relaxed text-[#6B6B65] sm:text-[17px]">
              A simpler way to shorten, manage, and share your links. Customize aliases, set
              expiration rules, download PNG QR codes, and pause redirects whenever you need.
            </p>
          </div>

          {/* Functional Hero URL Composer */}
          <div className="mx-auto mt-10 max-w-2xl rounded-[12px] border border-[#E5E5E0] bg-white p-3.5 shadow-[0_14px_38px_-20px_rgba(13,13,13,0.16)] sm:p-4">
            <UrlForm
              variant="hero"
              onUrlChange={(val) => setDraftUrl(val)}
              onCreated={(created) => {
                setLastCreated(created);
                setActiveTab('link');
              }}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-[#F4F4F2] px-1 pt-2.5 text-[12px] text-[#6B6B65]">
              <span>
                {isAuthenticated
                  ? 'Signed in — custom slug & expiration options enabled above.'
                  : 'No account needed to shorten. Sign in for custom slugs & management.'}
              </span>
              {!isAuthenticated && (
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-1 font-medium text-[#0F766E] hover:underline"
                >
                  Create free account
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          </div>

          {/* Live Product Anatomy Preview */}
          <div className="mx-auto mt-12 max-w-4xl">
            <div className="overflow-hidden rounded-[12px] border border-[#E5E5E0] bg-[#FAFAFA] shadow-[0_20px_60px_-28px_rgba(13,13,13,0.18)]">
              {/* Browser Window Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E0] bg-white px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E0]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E0]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E0]" />
                  <span className="ml-2 rounded-[5px] border border-[#EAEAE6] bg-[#FAFAFA] px-2.5 py-0.5 font-mono text-[11px] text-[#6B6B65]">
                    {hasRealLink ? previewShortUrl : 'url-sml.vercel.app'}
                  </span>
                </div>

                <div
                  role="tablist"
                  aria-label="Product interface preview"
                  className="flex items-center gap-1 rounded-[7px] bg-[#F4F4F2] p-0.5"
                >
                  {PREVIEW_TABS.map((tab) => {
                    const selected = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveTab(tab.id)}
                        className={`cursor-pointer rounded-[5px] px-2.5 py-1 text-[12px] font-medium transition-colors ${
                          selected
                            ? 'bg-white text-[#0D0D0D] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                            : 'text-[#6B6B65] hover:text-[#0D0D0D]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preview Body */}
              <div className="p-4 sm:p-6">
                {activeTab === 'link' && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
                    <div className="rounded-[10px] border border-[#E5E5E0] bg-white p-4 md:col-span-8">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11.5px] font-medium text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                          Active · 302 redirect
                        </span>
                        <span className="text-[11.5px] text-[#8C8C85]">
                          {hasRealLink ? 'Generated just now' : 'Example format'}
                        </span>
                      </div>

                      <div className="mt-3.5 min-w-0">
                        <p className="truncate font-mono text-[15px] font-medium text-[#0D0D0D]">
                          {previewShortUrl}
                        </p>
                        <p className="mt-1 truncate text-[13px] text-[#6B6B65]">
                          Redirects to{' '}
                          <span className="text-[#3F3F3B]">{previewDestination}</span>
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F4F4F2] pt-3">
                        <button
                          type="button"
                          onClick={handlePreviewCopy}
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[#E5E5E0] bg-white px-3 text-xs font-medium text-[#0D0D0D] transition-colors hover:bg-[#F4F4F2]"
                        >
                          {copiedPreview ? (
                            <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5 text-[#6B6B65]" />
                          )}
                          {copiedPreview ? 'Copied' : 'Copy link'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setQrOpen(true)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[#E5E5E0] bg-white px-3 text-xs font-medium text-[#0D0D0D] transition-colors hover:bg-[#F4F4F2]"
                        >
                          <QrCode className="h-3.5 w-3.5 text-[#0F766E]" />
                          Preview QR
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-[10px] border border-[#E5E5E0] bg-white p-4 md:col-span-4">
                      <div className="text-[11.5px] font-medium uppercase tracking-[0.05em] text-[#8C8C85]">
                        Redirect lifecycle
                      </div>
                      <ul className="mt-3 space-y-2.5 text-[13px]">
                        <li className="flex items-center justify-between text-[#0D0D0D]">
                          <span className="inline-flex items-center gap-2">
                            <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                            Active
                          </span>
                          <span className="font-mono text-[11px] text-[#6B6B65]">302 live</span>
                        </li>
                        <li className="flex items-center justify-between text-[#6B6B65]">
                          <span className="inline-flex items-center gap-2">
                            <PauseCircle className="h-3.5 w-3.5 text-[#8C8C85]" />
                            Paused
                          </span>
                          <span className="font-mono text-[11px]">/not-found</span>
                        </li>
                        <li className="flex items-center justify-between text-[#6B6B65]">
                          <span className="inline-flex items-center gap-2">
                            <CalendarClock className="h-3.5 w-3.5 text-amber-600" />
                            Expired
                          </span>
                          <span className="font-mono text-[11px]">Auto-stop</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                )}

                {activeTab === 'controls' && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-[10px] border border-[#E5E5E0] bg-white p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0D0D0D]">
                        <SlidersHorizontal className="h-3.5 w-3.5 text-[#0F766E]" />
                        Custom slug rules
                      </div>
                      <p className="mt-2 font-mono text-[13px] text-[#3F3F3B]">
                        url-sml.vercel.app/
                        <span className="rounded bg-[#F0FDFA] px-1.5 py-0.5 text-[#0F766E]">
                          {hasRealLink ? previewSlug : 'launch-notes'}
                        </span>
                      </p>
                      <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#6B6B65]">
                        Letters, numbers, hyphens, and underscores (2–40 chars). System paths like{' '}
                        <code className="font-mono text-[11.5px] text-[#3F3F3B]">/auth</code>,{' '}
                        <code className="font-mono text-[11.5px] text-[#3F3F3B]">/dashboard</code>,
                        and{' '}
                        <code className="font-mono text-[11.5px] text-[#3F3F3B]">/api</code> stay
                        protected.
                      </p>
                    </div>

                    <div className="rounded-[10px] border border-[#E5E5E0] bg-white p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0D0D0D]">
                        <CalendarClock className="h-3.5 w-3.5 text-[#0F766E]" />
                        Optional expiration
                      </div>
                      <p className="mt-2 text-[13px] text-[#3F3F3B]">
                        Set any future timestamp on creation or edit it later from your dashboard.
                      </p>
                      <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#6B6B65]">
                        Expired links stop redirecting atomically on the server and route visitors
                        to the <code className="font-mono text-[11.5px] text-[#3F3F3B]">/not-found</code>{' '}
                        page without incrementing clicks.
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'qr' && (
                  <div className="flex flex-col items-center gap-5 rounded-[10px] border border-[#E5E5E0] bg-white p-5 sm:flex-row sm:justify-between">
                    <div className="max-w-md text-center sm:text-left">
                      <h3 className="text-[15px] font-semibold text-[#0D0D0D]">
                        Ready for print, slides, and mobile sharing
                      </h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#6B6B65]">
                        Every generated link includes a client-side QR code rendered directly from{' '}
                        <span className="font-mono text-[12px] text-[#3F3F3B]">
                          {previewShortUrl}
                        </span>{' '}
                        with one-click PNG download.
                      </p>
                      <button
                        type="button"
                        onClick={() => setQrOpen(true)}
                        className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#0D0D0D] px-4 text-xs font-medium text-white transition-colors hover:bg-[#262624]"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        Open QR downloader
                      </button>
                    </div>

                    <div className="shrink-0 rounded-[10px] border border-[#E5E5E0] bg-[#FAFAFA] p-3">
                      <Suspense
                        fallback={
                          <div className="flex h-[112px] w-[112px] items-center justify-center text-xs text-[#8C8C85]">
                            Loading QR...
                          </div>
                        }
                      >
                        <QrPreviewCanvas url={previewQrValue} size={112} />
                      </Suspense>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features — Asymmetric Hairline Grid */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F766E]">
            Capabilities
          </p>
          <h2 className="mt-2.5 text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-[#0D0D0D] sm:text-[2.25rem]">
            Everything you need to run short links cleanly.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#6B6B65]">
            No bloated marketing suite. Just fast redirects, predictable link controls, and a
            workspace designed to stay out of your way.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-[12px] border border-[#E5E5E0] bg-[#E5E5E0]">
          <div className="grid grid-cols-1 gap-px md:grid-cols-12">
            {/* Lead Feature */}
            <div className="flex flex-col justify-between bg-white p-6 sm:p-8 md:col-span-7">
              <div>
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E5E5E0] bg-[#FAFAFA] text-[#0F766E]">
                  <Zap className="h-4 w-4" />
                </div>
                <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                  Fast 302 redirects you can edit anytime
                </h3>
                <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-[#6B6B65]">
                  Every redirect checks active state and expiration atomically in MongoDB before
                  incrementing click counts. Because links use <code className="font-mono text-[12.5px] text-[#3F3F3B]">302 Found</code>,
                  destination edits, pauses, and expirations take effect immediately.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-[12px]">
                <span className="rounded-[5px] border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700">
                  Active
                </span>
                <span className="text-[#8C8C85]">→</span>
                <span className="rounded-[5px] border border-[#E5E5E0] bg-[#F4F4F2] px-2.5 py-1 text-[#3F3F3B]">
                  Paused
                </span>
                <span className="text-[#8C8C85]">→</span>
                <span className="rounded-[5px] border border-amber-200 bg-amber-50 px-2.5 py-1 text-amber-700">
                  Expired
                </span>
              </div>
            </div>

            {/* Custom Slugs */}
            <div className="bg-white p-6 sm:p-8 md:col-span-5">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E5E5E0] bg-[#FAFAFA] text-[#0D0D0D]">
                <Link2 className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                Readable custom aliases
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#6B6B65]">
                Replace random 7-character NanoID codes with custom slugs between 2 and 40
                characters, enforced unique at the database index level.
              </p>
              <div className="mt-5 rounded-[8px] border border-[#EAEAE6] bg-[#FAFAFA] px-3 py-2 font-mono text-[12.5px] text-[#3F3F3B]">
                /product-notes &nbsp;·&nbsp; /docs-v2 &nbsp;·&nbsp; /invite
              </div>
            </div>

            {/* QR Codes */}
            <div className="bg-white p-6 sm:p-8 md:col-span-4">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E5E5E0] bg-[#FAFAFA] text-[#0D0D0D]">
                <QrCode className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                Built-in QR code export
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#6B6B65]">
                Generate crisp QR codes instantly in the browser for any short URL and download
                them directly as PNG files.
              </p>
            </div>

            {/* Link Expiration */}
            <div className="bg-white p-6 sm:p-8 md:col-span-4">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E5E5E0] bg-[#FAFAFA] text-[#0D0D0D]">
                <CalendarClock className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                Pause, resume & expire
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#6B6B65]">
                Schedule links to stop working at a future date or temporarily pause them from the
                dashboard without deleting your slug.
              </p>
            </div>

            {/* Search, Filter & Sort */}
            <div className="bg-white p-6 sm:p-8 md:col-span-4">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E5E5E0] bg-[#FAFAFA] text-[#0D0D0D]">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                Fast link management
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#6B6B65]">
                Search across slugs and destinations, filter by Active, Paused, or Expired, sort by
                newest or clicks, and edit links inline.
              </p>
            </div>

            {/* Security Foundation */}
            <div className="flex flex-col justify-between gap-4 bg-white p-6 sm:flex-row sm:items-center sm:p-8 md:col-span-12">
              <div className="flex items-start gap-4">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                    Hardened authentication & input validation
                  </h3>
                  <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-[#6B6B65]">
                    Protected by first-party <code className="font-mono text-[12px] text-[#3F3F3B]">httpOnly</code>{' '}
                    cookies with rotating refresh tokens and reuse detection, async{' '}
                    <code className="font-mono text-[12px] text-[#3F3F3B]">crypto.scrypt</code>{' '}
                    password hashing, Zod schema validation, strict ownership scoping, and rate
                    limiting.
                  </p>
                </div>
              </div>
              <Link
                to="/auth"
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[7px] border border-[#E5E5E0] bg-white px-4 text-[13px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#F4F4F2]"
              >
                Open workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-[#E5E5E0] bg-white py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F766E]">
              How it works
            </p>
            <h2 className="mt-2.5 text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-[#0D0D0D] sm:text-[2.15rem]">
              From long address to shareable link in three steps.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.number} className="border-t-2 border-[#0D0D0D]/10 pt-5">
                <span className="tabular-nums font-mono text-xs font-semibold text-[#0F766E]">
                  {step.number}
                </span>
                <h3 className="mt-2.5 text-[16px] font-semibold tracking-[-0.015em] text-[#0D0D0D]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6B6B65]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="rounded-[14px] border border-[#0D0D0D] bg-[#0D0D0D] px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="mx-auto h-0.5 w-10 rounded-full bg-[#2DD4BF]" aria-hidden="true" />
          <h2 className="mx-auto mt-6 max-w-xl text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-white sm:text-[2.25rem]">
            Start shortening with Shortli.
          </h2>
          <p className="mx-auto mt-3.5 max-w-md text-[14.5px] leading-relaxed text-neutral-400">
            Create your Shortli account to claim custom slugs, schedule link expirations, and
            manage every redirect from one clean workspace.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to={isAuthenticated ? '/dashboard' : '/auth'}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-white px-6 text-sm font-medium text-[#0D0D0D] transition-colors hover:bg-neutral-200 sm:w-auto"
            >
              {isAuthenticated ? 'Go to dashboard' : 'Get started'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#product"
              className="inline-flex h-11 w-full items-center justify-center rounded-[8px] border border-white/20 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10 sm:w-auto"
            >
              Shorten a link
            </a>
          </div>
        </div>
      </section>

      {qrOpen && (
        <Suspense fallback={null}>
          <QrCodeModal
            url={previewQrValue}
            filename="short-url-qr.png"
            onClose={() => setQrOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
};

export default HomePage;
