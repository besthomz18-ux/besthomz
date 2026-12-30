"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight, FileText, ShieldCheck, SlidersHorizontal, Award, Building2 } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/Button";
import { useQuote } from "@/components/providers/QuoteProvider";

const HERO_IMAGE = "/Products/OFFICE%20CHAIR/OC-1021-7900/01_front.webp";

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

function HeroBenefits({ mobile = false }) {
  const benefits = [
    { label: "Ergonomic Comfort", Icon: ShieldCheck },
    { label: "Adjustable Support", Icon: SlidersHorizontal },
    { label: "Premium Quality", Icon: Award },
    { label: "Corporate & Bulk Orders", Icon: Building2 },
  ];
  return (
    <div className={mobile
      ? "mt-4 grid grid-cols-4 divide-x divide-bh-green/15 border-t border-bh-green/15 pt-3 text-center"
      : "mt-5 grid max-w-xl grid-cols-4 divide-x divide-bh-green/15 border-t border-bh-green/15 pt-3"}>
      {benefits.map(({ label, Icon }) => (
        <span key={label} className="flex flex-col items-center gap-1 px-1 text-[9px] font-semibold leading-tight text-bh-charcoal sm:text-[10px]">
          <Icon className="h-4 w-4 text-bh-green" strokeWidth={1.7} aria-hidden />
          <span>{label}</span>
        </span>
      ))}
    </div>
  );
}

function HomeHeroMobile() {
  return (
    <section className="bh-new-year-hero relative min-h-[35rem] overflow-hidden bg-bh-cream sm:min-h-[36rem] md:min-h-[38rem]">
      <Image
        src={HERO_IMAGE}
        alt="Premium ergonomic office chair in a modern workspace for the Best Homz New Year promotion"
        fill
        priority
        className="bh-chair-float object-contain object-center px-4 py-5"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-bh-warm-white via-bh-warm-white/75 to-transparent" aria-hidden />
      <PageContainer className="relative flex min-h-[35rem] flex-col justify-end pb-5 pt-16 sm:min-h-[36rem] md:min-h-[38rem]">
        <div className="w-full max-w-md">
          <p className="bh-type-eyebrow font-semibold tracking-[0.18em] text-bh-green">NEW YEAR COLLECTION · BEST HOMZ</p>
          <h1 className="bh-type-hero mt-2">
            A Better Year
            <br />
            <span className="text-bh-green">Starts Here.</span>
          </h1>
          <p className="mt-2 max-w-sm bh-type-body text-bh-muted">
            Upgrade your workspace with ergonomic comfort, modern design and lasting quality.
          </p>
          <div className="bh-offer-card mt-4 inline-flex flex-col gap-1 rounded-2xl border border-bh-gold/50 bg-white/95 px-4 py-3 shadow-[0_10px_28px_rgba(27,61,47,0.12)] backdrop-blur-sm motion-reduce:animate-none">
            <span className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-bh-green">
              <span className="rounded-full bg-bh-green px-2 py-0.5 text-[9px] text-white">New Year Offer</span>
              Limited-time deal
            </span>
            <span className="flex items-baseline gap-2">
              <span className="text-sm font-semibold text-bh-muted line-through">₹9,000</span>
              <span className="text-3xl font-extrabold tracking-tight text-bh-green">₹7,900</span>
              <span className="text-[10px] font-bold text-bh-green">Save ₹1,100</span>
            </span>
            <span className="text-[10px] font-semibold text-bh-charcoal">2-year warranty + service support</span>
          </div>
          <p className="mt-1.5 text-[10px] font-medium text-bh-muted">Offer price on selected office chair. Confirm stock and terms.</p>
          <HeroActions mobile />
          <HeroBenefits mobile />
        </div>
      </PageContainer>
    </section>
  );
}

function HomeHeroDesktop() {
  return (
    <section className="bh-new-year-hero relative min-h-[27rem] overflow-hidden bg-bh-cream">
      <div className="absolute inset-y-0 right-0 w-full bg-gradient-to-br from-[#f5f0e7] via-[#eee7da] to-[#d9d0c1] lg:w-[58%]">
        <Image
          src={HERO_IMAGE}
          alt="HTC OC-1021 ergonomic office chair featured in the Best Homz New Year collection"
          fill
          priority
          className="bh-chair-float object-contain object-center px-4 py-5 lg:px-8 lg:py-8"
          sizes="(max-width: 1024px) 100vw, 58vw"
        />
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[62%] bg-gradient-to-r from-bh-warm-white via-bh-warm-white/95 to-bh-warm-white/0 lg:block" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 right-[48%] hidden w-[12%] bg-gradient-to-r from-bh-warm-white/95 to-transparent lg:block" aria-hidden />
      <div className="pointer-events-none absolute left-[48%] top-[12%] z-20 hidden h-28 w-28 -translate-x-1/2 rotate-[-8deg] flex-col items-center justify-center rounded-full border-[3px] border-double border-[#d7b45e] bg-[#174b30] text-center text-white shadow-[0_12px_28px_rgba(27,61,47,.25)] lg:flex">
        <span className="text-[9px] font-bold uppercase tracking-[.16em] text-[#f1d99d]">New Year</span>
        <span className="font-serif text-lg font-bold leading-tight">Special</span>
        <span className="font-serif text-lg font-bold leading-tight">Offer</span>
        <span className="mt-1 h-px w-12 bg-[#d7b45e]" />
      </div>
      <div className="pointer-events-none absolute bottom-[12%] right-[5%] z-20 hidden w-28 rotate-[7deg] flex-col items-center rounded-2xl border border-[#e7d39b] bg-[#174b30] px-3 py-3 text-center text-white shadow-[0_14px_30px_rgba(27,61,47,.24)] lg:flex">
        <ShieldCheck className="mb-1 h-6 w-6 text-[#f0d28d]" />
        <span className="text-xl font-extrabold leading-none">2 YEAR</span>
        <span className="mt-1 text-[9px] font-bold uppercase leading-tight tracking-wider">Warranty</span>
        <span className="mt-1 text-[8px] leading-tight text-[#f1d99d]">With service support</span>
      </div>
      <PageContainer className="relative flex min-h-[27rem] flex-col justify-center py-8 lg:py-10">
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
          <div className="bh-offer-card mt-4 inline-flex flex-col gap-1 rounded-2xl border border-bh-gold/50 bg-white/95 px-5 py-3 shadow-[0_10px_30px_rgba(27,61,47,0.12)] backdrop-blur-sm motion-reduce:animate-none">
            <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.15em] text-bh-green">
              <span className="rounded-full bg-bh-green px-2.5 py-1 text-[9px] text-white">New Year Offer</span>
              Limited-time office chair deal
            </span>
            <span className="flex items-baseline gap-3">
              <span className="text-base font-semibold text-bh-muted line-through">₹9,000</span>
              <span className="text-4xl font-extrabold tracking-tight text-bh-green">₹7,900</span>
              <span className="text-xs font-bold text-bh-green">Save ₹1,100</span>
            </span>
            <span className="text-xs font-semibold text-bh-charcoal">Includes 2-year warranty + service support</span>
          </div>
          <p className="mt-2 text-[11px] font-medium text-bh-muted">Offer price on selected office chair. Confirm stock and terms.</p>
          <HeroActions />
          <HeroBenefits />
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
