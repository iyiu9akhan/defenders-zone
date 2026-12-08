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
 *   fb     #1877F2   Facebook blue (logo and button hover only)
 */

const DAY = 86_400_000;
const launchAt = new Date(`${LAUNCH_DATE}T23:59:59+06:00`).getTime();
const launchNoon = new Date(`${LAUNCH_DATE}T12:00:00+06:00`);
const launchLabel = launchNoon.toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  timeZone: "Asia/Dhaka",
});
const launchDay = launchNoon.toLocaleDateString("en-GB", {
  day: "numeric",
  timeZone: "Asia/Dhaka",
});
const launchMonth = launchNoon.toLocaleDateString("en-GB", {
  month: "short",
  timeZone: "Asia/Dhaka",
});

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

/** Official Facebook logo (full colour). */
function FacebookLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden className={className}>
      <path
        fill="#1877F2"
        d="M20.181 35.87C29.094 34.791 36 27.202 36 18c0-9.941-8.059-18-18-18S0 8.059 0 18c0 8.442 5.811 15.526 13.652 17.471L14 34h5.5l.681 1.87Z"
      />
      <path
        fill="#fff"
        d="M13.651 35.471v-11.97H9.936V18h3.715v-2.37c0-6.127 2.772-8.964 8.784-8.964 1.138 0 3.103.223 3.91.446v4.983c-.425-.043-1.167-.065-2.081-.065-2.952 0-4.09 1.116-4.09 4.025V18h5.883l-1.008 5.5h-4.867v12.37a18.183 18.183 0 0 1-6.53-.399Z"
      />
    </svg>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export default function ComingSoon() {
  const [time, setTime] = useState<ReturnType<typeof getTimeLeft> | null>(null);

  // Start on the client only, so server and client HTML never mismatch.
  useEffect(() => {
    const init = setTimeout(() => setTime(getTimeLeft()), 0);
    const id = setInterval(() => setTime(getTimeLeft()), 1000);
    return () => {
      clearTimeout(init);
      clearInterval(id);
    };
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

            {/* COUNTDOWN CARD: launch date header + timer */}
            <div
              role="timer"
              aria-label={
                time
                  ? `${time.days} days, ${time.hours} hours, ${time.minutes} minutes and ${time.seconds} seconds until launch`
                  : "Countdown to launch"
              }
              className="dz-rise mt-10 overflow-hidden rounded-2xl border border-[#17120f]/[0.07] bg-white/70 text-left shadow-[0_18px_40px_-24px_rgba(23,18,15,0.3)]"
              style={delay(400)}
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#17120f]/10 bg-[#17120f]/[0.03] px-4 py-3 sm:px-6">
                <div className="flex items-center gap-3">
                  <span className="relative flex size-2.5 shrink-0">
                    <span className="absolute inline-flex size-full rounded-full bg-[#c8161d] opacity-60 motion-safe:animate-ping" />
                    <span className="relative inline-flex size-2.5 rounded-full bg-[#c8161d]" />
                  </span>
                  <p className="text-xs leading-tight text-[#6b645c] sm:text-sm">
                    Launching on
                    <span className="mt-0.5 block text-[15px] font-extrabold tracking-[-0.02em] text-[#17120f] sm:text-base">
                      {launchLabel}
                    </span>
                  </p>
                </div>

                {/* date tile */}
                <div
                  aria-hidden
                  className="flex w-12 shrink-0 flex-col items-center overflow-hidden rounded-lg border border-[#17120f]/10 bg-white text-[#17120f] shadow-[0_6px_14px_-8px_rgba(23,18,15,0.5)]"
                >
                  <span className="w-full bg-[#c8161d] py-px text-center text-[9px] font-semibold uppercase tracking-[0.12em] text-white">
                    {launchMonth}
                  </span>
                  <span className="py-0.5 text-lg font-extrabold leading-none tracking-[-0.04em]">
                    {launchDay}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-4 divide-x divide-[#17120f]/10 py-5 sm:py-6">
                {units.map((u) => (
                  <div
                    key={u.label}
                    className="flex flex-col items-center px-2 sm:px-6 lg:items-start"
                  >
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
            </div>

            {/* FOLLOW BUTTON */}
            <div
              className="dz-rise mt-6 flex justify-center lg:justify-start"
              style={delay(550)}
            >
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Defenders Zone on Facebook"
                className="group inline-flex h-[52px] w-full items-center justify-center gap-3 rounded-full border border-[#17120f]/15 bg-white px-6 text-[#17120f] shadow-[0_1px_2px_rgba(23,18,15,0.06)] transition-all duration-300 hover:border-[#17120f] hover:bg-[#17120f] hover:text-[#f7f5f0] hover:shadow-[0_16px_30px_-14px_rgba(23,18,15,0.55)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#17120f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f5f0] sm:w-auto sm:min-w-[260px]"
              >
                <FacebookLogo className="size-6 shrink-0" />
                <span className="text-[15px] font-semibold tracking-[-0.01em]">
                  Follow on Facebook
                </span>
                <ArrowIcon className="size-4 shrink-0 opacity-50 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </a>
            </div>
          </div>

          {/* PHOTO: clean arch, nothing covering the bike */}
          <div
            className="dz-rise relative mx-auto w-full max-w-[360px] lg:max-w-[420px]"
            style={delay(300)}
          >
            {/* offset outline */}
            <div
              aria-hidden
              className="absolute inset-0 translate-x-4 -translate-y-3 rounded-t-[999px] rounded-b-[28px] border border-[#17120f]/20"
            />
            <div className="relative aspect-[4/4.7] overflow-hidden rounded-t-[999px] rounded-b-[28px] bg-[#d9d4ca]">
              <Image
                src={RIDER_IMAGE}
                alt="Rider in a red helmet leaning on a red Honda adventure motorcycle"
                fill
                priority
                sizes="(min-width: 1024px) 420px, 360px"
                className="object-cover object-[30%_62%] [filter:saturate(0.95)_contrast(1.03)]"
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}