"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Plus_Jakarta_Sans } from "next/font/google";

const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "800"],
});

const BRAND = "Defenders Zone";
const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61572081826873";

/** Put the rider photo at: public/images/rider.jpg */
const RIDER_IMAGE = "/images/rider.jpg";

/**
 * Launch day (Dhaka time). The timer counts down through the whole day,
 * so on 6 Dec it shows 10 days, on 16 Dec it shows 00 days and the hours run out.
 */
const LAUNCH_DATE = "2026-12-16";

/**
 * Palette (from the bike + brand poster):
 *   page   #e4e0d8   warm stone (poster taupe, lightened)
 *   sheet  #f7f5f0   off-white
 *   ink    #17120f   warm black (fairing, hoodie)
 *   red    #c8161d   tank, helmet (Honda red): the only accent
 *   muted  #6b645c
 */

const DAY = 86_400_000;
const launchAt = new Date(`${LAUNCH_DATE}T23:59:59+06:00`).getTime();
const launchLabel = new Date(`${LAUNCH_DATE}T12:00:00+06:00`).toLocaleDateString(
  "en-GB",
  { day: "numeric", month: "long", timeZone: "Asia/Dhaka" },
);

function getTimeLeft() {
  const diff = Math.max(0, launchAt - Date.now());
  return {
    days: Math.floor(diff / DAY),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    done: diff === 0,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Temporary monogram. Swap for the real logo when it's ready. */
function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <rect width="24" height="24" rx="7" fill="currentColor" />
      <text
        x="12"
        y="16.2"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        letterSpacing="-0.5"
        fill="#f7f5f0"
        fontFamily="inherit"
      >
        DZ
      </text>
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.9S15.6 3.6 14.3 3.6c-2.6 0-4.3 1.6-4.3 4.5v2.4H7.2v3.3H10V22h3.5Z" />
    </svg>
  );
}

export default function ComingSoon() {
  const [time, setTime] = useState<ReturnType<typeof getTimeLeft> | null>(null);

  // Start on the client only, so server and client HTML never mismatch.
  useEffect(() => {
    setTime(getTimeLeft());
    const id = setInterval(() => setTime(getTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  const units = [
    { label: "Days", value: time ? pad(time.days) : "--" },
    { label: "Hours", value: time ? pad(time.hours) : "--" },
    { label: "Minutes", value: time ? pad(time.minutes) : "--" },
    { label: "Seconds", value: time ? pad(time.seconds) : "--" },
  ];

  const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

  return (
    <main
      className={`${font.className} min-h-dvh bg-[#e4e0d8] p-3 text-[#17120f] sm:p-6`}
    >
      <style>{`
        @keyframes dz-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
        .dz-rise { animation: dz-rise .9s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .dz-rise { animation: none; } }
      `}</style>

      <div className="relative mx-auto flex min-h-[calc(100dvh-1.5rem)] max-w-[1240px] flex-col overflow-hidden rounded-[28px] bg-[#f7f5f0] shadow-[0_40px_90px_-40px_rgba(23,18,15,0.45)] sm:min-h-[calc(100dvh-3rem)]">
        {/* faint construction circles, like a drafting sheet */}
        <svg
          aria-hidden
          viewBox="0 0 600 400"
          className="pointer-events-none absolute -left-32 top-24 hidden w-[620px] text-[#17120f]/[0.07] lg:block"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="190" cy="200" r="170" />
          <circle cx="360" cy="200" r="170" />
        </svg>

        {/* HEADER */}
        <header className="relative z-10 flex items-center justify-center px-6 pt-6 sm:px-10 sm:pt-8 lg:justify-start lg:px-14">
          <div className="flex items-center gap-2.5">
            <BrandMark className="size-8 text-[#17120f]" />
            <span className="text-base font-extrabold tracking-[-0.02em]">{BRAND}</span>
          </div>
        </header>

        {/* HERO */}
        <div className="relative z-10 grid flex-1 items-center gap-14 px-6 py-12 sm:px-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-6 lg:px-14 lg:py-8">
          {/* copy + countdown */}
          <div className="mx-auto max-w-xl text-center lg:mx-0 lg:text-left">
            <h1
              className="dz-rise text-[clamp(3.5rem,9vw,6.75rem)] font-extrabold leading-[0.92] tracking-[-0.055em]"
              style={delay(100)}
            >
              {time?.done ? (
                "We’re live."
              ) : (
                <>
                  Coming
                  <br />
                  soon.
                </>
              )}
            </h1>

            <p
              className="dz-rise mx-auto mt-6 max-w-md text-base leading-relaxed text-[#6b645c] sm:text-lg lg:mx-0"
              style={delay(250)}
            >
              {time?.done
                ? "Defenders Zone is open. Come in and have a look."
                : "Defenders Zone is almost ready. Follow us on Facebook to be the first to know when we launch."}
            </p>

            <div
              role="timer"
              aria-label={
                time
                  ? `${time.days} days, ${time.hours} hours, ${time.minutes} minutes and ${time.seconds} seconds until launch`
                  : "Countdown to launch"
              }
              className="dz-rise mt-10 grid grid-cols-4 divide-x divide-[#17120f]/10 rounded-2xl border border-[#17120f]/[0.07] bg-white/70 py-5 shadow-[0_18px_40px_-24px_rgba(23,18,15,0.3)] sm:py-6"
              style={delay(400)}
            >
              {units.map((u) => (
                <div key={u.label} className="flex flex-col items-center px-2 sm:px-6 lg:items-start">
                  <span
                    aria-hidden
                    className="text-[clamp(1.9rem,4.6vw,3.25rem)] font-extrabold leading-none tracking-[-0.045em] tabular-nums"
                  >
                    {u.value}
                  </span>
                  <span className="mt-2.5 text-xs text-[#6b645c] sm:text-sm">
                    {u.label}
                  </span>
                </div>
              ))}
            </div>

            <div
              className="dz-rise mt-8 flex flex-col items-center gap-x-7 gap-y-5 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start"
              style={delay(550)}
            >
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#c8161d] px-7 sm:w-auto text-sm font-semibold text-white transition-colors hover:bg-[#a61218] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#17120f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f5f0]"
              >
                <FacebookIcon className="size-[18px]" />
                Follow on Facebook
              </a>

              <span aria-hidden className="hidden h-9 w-px bg-[#17120f]/15 sm:block" />

              <div className="flex items-center gap-3 text-left">
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex size-full rounded-full bg-[#c8161d] opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-[#c8161d]" />
                </span>
                <div className="leading-tight">
                  <p className="text-xs text-[#6b645c]">Launching on</p>
                  <p className="mt-0.5 text-base font-extrabold tracking-[-0.02em]">
                    {launchLabel}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* arch photo */}
          <div className="dz-rise relative mx-auto w-full max-w-[360px] lg:max-w-[420px]" style={delay(300)}>
            {/* offset outline */}
            <div
              aria-hidden
              className="absolute inset-0 translate-x-4 -translate-y-3 rounded-t-[999px] rounded-b-[28px] border border-[#17120f]/20"
            />
            <div className="relative aspect-[3/4.1] overflow-hidden rounded-t-[999px] rounded-b-[28px] bg-[#d9d4ca]">
              <Image
                src={RIDER_IMAGE}
                alt="Rider in a red helmet leaning on a red Honda adventure motorcycle"
                fill
                priority
                sizes="(min-width: 1024px) 420px, 360px"
                className="object-cover object-[64%_58%] [filter:saturate(0.92)_contrast(1.04)]"
              />
              {/* soft warm wash to sit the photo in the palette */}
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-[#17120f]/25 via-transparent to-[#f7f5f0]/10"
              />
            </div>

            {/* rotating badge, links to Facebook */}
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Defenders Zone on Facebook"
              className="group absolute -left-3 bottom-14 grid size-[112px] place-items-center rounded-full bg-[#f7f5f0] shadow-[0_14px_30px_-12px_rgba(23,18,15,0.4)] ring-1 ring-[#17120f]/10 lg:-left-12"
            >
              <svg
                viewBox="0 0 112 112"
                aria-hidden
                className="absolute inset-0 text-[#17120f] motion-safe:animate-[spin_22s_linear_infinite]"
              >
                <defs>
                  <path id="dz-ring" d="M56 56 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0" />
                </defs>
                <text fontSize="9.5" fontWeight="600" fill="currentColor">
                  <textPath href="#dz-ring" textLength="248" lengthAdjust="spacing">
                    FOLLOW US ON FACEBOOK • DEFENDERS ZONE •
                  </textPath>
                </text>
              </svg>
              <span className="grid size-11 place-items-center rounded-full bg-[#c8161d] text-white transition-transform group-hover:scale-105">
                <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </span>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}