"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight, FileText, ShieldCheck } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/Button";
import { useQuote } from "@/components/providers/QuoteProvider";

const HERO_IMAGE = "/Products/OFFICE%20CHAIR/OC-1021-7900/01_front.webp";
const HERO_BACKGROUND = "/Modern%20Office%20Chair%20Sale%20Setting.png";

function HeroActions({ mobile = false }) {
  const { openQuote } = useQuote();
  return (
    <div className={mobile ? "flex flex-row gap-2.5 sm:gap-3" : "mt-7 flex flex-col gap-3 sm:flex-row sm:items-center"}>
      <Button
        href="/furniture/office-chairs"
        className={mobile
          ? "h-11 min-h-0 flex-1 rounded-full bg-bh-green px-4 text-sm text-white shadow-[0_10px_24px_rgba(27,61,47,0.22)] hover:bg-bh-green-light sm:flex-none sm:px-6"
          : "h-11 rounded-full bg-bh-green text-white shadow-[0_10px_28px_rgba(27,61,47,0.22)] hover:bg-bh-green-light sm:w-auto"}
        icon={<ArrowRight className="h-4 w-4" />}
        iconPosition="right"
      >
        Shop Office Chairs
      </Button>
      <button
        type="button"
        onClick={() => openQuote()}
        className={mobile
          ? "inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-white/70 bg-white/85 px-4 text-sm font-semibold text-bh-charcoal shadow-[0_8px_24px_rgba(27,61,47,0.1)] backdrop-blur-md bh-focus-ring sm:flex-none sm:px-6"
          : "inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-bh-green bh-glass-panel shadow-[0_10px_28px_rgba(27,61,47,0.12)] transition hover:shadow-[0_14px_36px_rgba(27,61,47,0.14)] bh-focus-ring sm:w-auto"}
      >
        <FileText className="h-4 w-4 shrink-0" aria-hidden />
        Get a Quote
        {!mobile && <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />}
      </button>
    </div>
  );
}


function HomeHeroMobile() {
  return (
    <section className="bh-new-year-hero relative isolate overflow-hidden bg-[linear-gradient(145deg,#fffaf0_0%,#f5eddf_58%,#eee3d1_100%)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_at_70%_20%,rgba(215,180,94,.22),transparent_62%)] sm:h-80 md:hidden" aria-hidden />
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-0 px-4 pb-7 pt-5 sm:px-6 sm:pb-9 sm:pt-7 md:min-h-[34rem] md:grid-cols-[0.95fr_1.05fr] md:gap-6 md:px-8 md:py-10 lg:px-10">
        <div className="relative order-2 z-10 mx-auto w-full max-w-xl md:order-1 md:mx-0 md:py-8">
          <p className="bh-type-eyebrow font-semibold tracking-[0.16em] text-bh-green sm:tracking-[0.2em]">NEW YEAR COLLECTION · BEST HOMZ</p>
          <h1 className="bh-type-hero mt-2 text-[clamp(2.25rem,8vw,3.5rem)] leading-[1.04] md:text-[clamp(2.6rem,4.2vw,4rem)]">
            A Better Year
            <br />
            <span className="text-bh-green">Starts Here.</span>
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-bh-muted sm:text-base">
            Upgrade your workspace with ergonomic comfort, modern design and lasting quality.
          </p>
          <div className="bh-offer-card mt-4 w-full max-w-[27rem] rounded-2xl border border-bh-gold/60 bg-white/95 px-4 py-3 shadow-[0_12px_30px_rgba(27,61,47,0.12)] backdrop-blur-sm sm:px-5 sm:py-4 motion-reduce:animate-none">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-bh-green sm:text-[10px]">
              <span className="rounded-full bg-bh-green px-2.5 py-1 text-white">New Year Offer</span>
              <span>Limited-time office chair deal</span>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-sm font-semibold text-bh-muted line-through sm:text-base">₹9,000</span>
              <span className="text-3xl font-extrabold tracking-tight text-bh-green sm:text-4xl">₹7,900</span>
              <span className="text-[11px] font-bold text-bh-green sm:text-xs">Save ₹1,100</span>
            </div>
            <p className="mt-1 text-[11px] font-semibold leading-snug text-bh-charcoal sm:text-xs">Includes 2-year warranty + service support</p>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-bh-muted sm:text-[11px]">Offer price on selected office chair. Confirm stock and terms.</p>
          <div className="mt-4 flex flex-col gap-2.5 min-[390px]:flex-row sm:mt-5">
            <Button
              href="/furniture/office-chairs"
              className="h-11 w-full rounded-full bg-bh-green px-5 text-sm text-white shadow-[0_10px_24px_rgba(27,61,47,0.2)] hover:bg-bh-green-light min-[390px]:flex-1"
              icon={<ArrowRight className="h-4 w-4" />}
              iconPosition="right"
            >
              Shop Office Chairs
            </Button>
            <QuoteHeroButton />
          </div>
        </div>
        <div className="relative order-1 mx-auto flex h-56 w-full max-w-md items-center justify-center sm:h-72 md:order-2 md:h-full md:min-h-[28rem] md:max-w-none">
          <div className="absolute inset-x-8 bottom-5 h-10 rounded-[50%] bg-[#9c8665]/15 blur-xl sm:bottom-7 sm:h-12" aria-hidden />
          <Image src={HERO_IMAGE} alt="Black ergonomic mesh office chair" width={620} height={620} priority className="relative z-10 h-full w-full object-contain drop-shadow-[0_22px_24px_rgba(35,30,22,0.18)]" sizes="(max-width: 767px) 90vw, 48vw" />
          <div className="absolute right-1 top-2 z-20 flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-[#d7b45e] bg-[#174b30] text-center text-white shadow-lg sm:right-3 sm:top-3 sm:h-24 sm:w-24">
            <span className="text-[7px] font-bold uppercase tracking-wider text-[#f1d99d] sm:text-[8px]">New Year</span>
            <span className="font-serif text-sm font-bold leading-tight sm:text-base">Special</span>
            <span className="font-serif text-sm font-bold leading-tight sm:text-base">Offer</span>
          </div>
          <div className="absolute bottom-1 left-1 z-20 rounded-xl border border-[#e7c66f] bg-[#174b30] px-3 py-2 text-white shadow-lg sm:bottom-3 sm:left-3">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#f0d28d]" />
              <span className="text-xs font-extrabold">2 YEAR WARRANTY</span>
            </div>
            <p className="mt-0.5 text-[9px] text-[#f1d99d]">Service support included</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function QuoteHeroButton() {
  const { openQuote } = useQuote();
  return (
    <button
      type="button"
      onClick={() => openQuote()}
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/70 bg-white/90 px-5 text-sm font-semibold text-bh-green shadow-[0_8px_24px_rgba(27,61,47,0.1)] backdrop-blur-md transition hover:bg-white bh-focus-ring min-[390px]:flex-1"
    >
      <FileText className="h-4 w-4 shrink-0" aria-hidden />
      Get a Quote
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
    </button>
  );
}

function HomeHeroDesktop() {
  return (
    <section className="bh-new-year-hero relative min-h-[34rem] overflow-hidden bg-bh-cream lg:min-h-[36rem]">
      <Image src={HERO_BACKGROUND} alt="" fill priority className="object-cover object-[center_56%]" sizes="100vw" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#fbf8f1]/35 via-transparent to-[#4b3825]/[0.04]" aria-hidden />
      <div className="pointer-events-none absolute left-[48%] top-[12%] z-20 hidden aspect-square h-28 w-28 min-h-28 min-w-28 flex-none box-border -translate-x-1/2 rotate-[-8deg] flex-col items-center justify-center overflow-hidden rounded-full border-[3px] border-double border-[#d7b45e] bg-[#174b30] text-center text-white shadow-[0_12px_28px_rgba(27,61,47,.25)] lg:flex">
        <span className="text-[9px] font-bold uppercase tracking-[.16em] text-[#f1d99d]">New Year</span>
        <span className="font-serif text-lg font-bold leading-tight">Special</span>
        <span className="font-serif text-lg font-bold leading-tight">Offer</span>
        <span className="mt-1 h-px w-12 bg-[#d7b45e]" />
      </div>
      <div className="pointer-events-none absolute bottom-[8%] right-[4%] z-20 hidden aspect-square h-32 w-32 flex-none flex-col items-center justify-center rounded-[1.35rem] border-2 border-[#e7c66f] bg-[#174b30] px-3 py-3 text-center text-white shadow-[0_14px_30px_rgba(27,61,47,.24)] lg:flex">
        <ShieldCheck className="mb-1 h-6 w-6 text-[#f0d28d]" />
        <span className="text-xl font-extrabold leading-none">2 YEAR</span>
        <span className="mt-1 text-[10px] font-bold uppercase leading-tight tracking-[0.14em]">Warranty</span>
        <span className="mt-2 h-px w-12 bg-[#d7b45e]" />
        <span className="mt-1 text-[9px] font-semibold leading-tight text-[#f1d99d]">Service Support</span>
      </div>
      <PageContainer className="relative z-10 flex min-h-[34rem] flex-col justify-center py-10 lg:min-h-[36rem] lg:py-12">
        <div className="max-w-xl">
          <p className="bh-type-eyebrow font-semibold tracking-[0.2em] text-bh-green">NEW YEAR COLLECTION · BEST HOMZ</p>
          <h1 className="bh-type-hero mt-3">
            A Better Year
            <br />
            <span className="text-bh-green">Starts Here.</span>
          </h1>
          <p className="mt-4 max-w-md bh-type-body text-bh-muted lg:text-[length:var(--bh-text-body)]">
            Upgrade your workspace with ergonomic comfort, modern design and lasting quality.
          </p>
          <div className="bh-offer-card mt-4 inline-flex w-full max-w-[26rem] flex-col gap-2 rounded-2xl border border-bh-gold/60 bg-white/95 px-5 py-4 shadow-[0_12px_32px_rgba(27,61,47,0.14)] backdrop-blur-sm motion-reduce:animate-none">
            <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.15em] text-bh-green">
              <span className="rounded-full bg-bh-green px-2.5 py-1 text-[9px] text-white">New Year Offer</span>
              Limited-time office chair deal
            </span>
            <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-base font-semibold text-bh-muted line-through">₹9,000</span>
              <span className="text-4xl font-extrabold tracking-tight text-bh-green">₹7,900</span>
              <span className="text-xs font-bold text-bh-green">Save ₹1,100</span>
            </span>
            <span className="text-xs font-semibold text-bh-charcoal">Includes 2-year warranty + service support</span>
          </div>
          <p className="mt-2 text-[11px] font-medium text-bh-muted">Offer price on selected office chair. Confirm stock and terms.</p>
          <HeroActions />
        </div>
      </PageContainer>
    </section>
  );
}

function NewYearPageCelebration() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showTimer = window.setTimeout(() => setVisible(true), 350);
    const hideTimer = window.setTimeout(() => setVisible(false), 4300);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="bh-new-year-celebration" aria-hidden="true">
      <div className="bh-celebration-glow" />
      <div className="bh-celebration-spark bh-celebration-spark-one">✦</div>
      <div className="bh-celebration-spark bh-celebration-spark-two">✧</div>
      <div className="bh-celebration-spark bh-celebration-spark-three">✦</div>
      {Array.from({ length: 28 }, (_, index) => (
        <span className="bh-confetti-piece" key={index} />
      ))}
    </div>
  );
}

export function HomeHero() {
  return (
    <>
      <NewYearPageCelebration />
      <div className="lg:hidden"><HomeHeroMobile /></div>
      <div className="hidden lg:block"><HomeHeroDesktop /></div>
    </>
  );
}
