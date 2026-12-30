"use client";

import Image from "next/image";
import { ArrowRight, FileText } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/Button";
import { useQuote } from "@/components/providers/QuoteProvider";

const HERO_IMAGE = "/BestHomz/Homepage/hero/office-chair-new-year.svg";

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
  const benefits = ["Ergonomic Comfort", "Adjustable Support", "Premium Quality", "Corporate & Bulk Orders"];
  return (
    <div className={mobile
      ? "mt-4 grid grid-cols-4 gap-2 text-center text-[10px] font-semibold leading-tight text-bh-charcoal sm:text-xs"
      : "mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-bh-text/85"}>
      {benefits.map((benefit) => <span key={benefit}>{benefit}</span>)}
    </div>
  );
}

function HomeHeroMobile() {
  return (
    <section className="relative min-h-[27rem] overflow-hidden bg-bh-cream sm:min-h-[30rem] md:min-h-[32rem]">
      <Image
        src={HERO_IMAGE}
        alt="Premium ergonomic office chair in a modern workspace for the Best Homz New Year promotion"
        fill
        priority
        className="object-cover object-[62%_center]"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-bh-warm-white via-bh-warm-white/75 to-transparent" aria-hidden />
      <PageContainer className="relative flex min-h-[27rem] flex-col justify-end pb-5 pt-16 sm:min-h-[30rem] md:min-h-[32rem]">
        <div className="w-full max-w-md">
          <p className="bh-type-eyebrow font-semibold tracking-[0.18em] text-bh-green">NEW YEAR · OFFICE CHAIR COLLECTION</p>
          <h1 className="bh-type-hero mt-2">
            Work Better.
            <br />
            Sit Better.
          </h1>
          <p className="mt-2 max-w-sm bh-type-body text-bh-muted">
            Start the New Year with ergonomic comfort and premium seating for your workspace.
          </p>
          <HeroActions mobile />
          <HeroBenefits mobile />
        </div>
      </PageContainer>
    </section>
  );
}

function HomeHeroDesktop() {
  return (
    <section className="relative min-h-[36rem] overflow-hidden bg-bh-cream">
      <Image
        src={HERO_IMAGE}
        alt="Premium ergonomic office chair in a refined modern workspace for the Best Homz New Year promotion"
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-bh-warm-white via-bh-warm-white/90 to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 left-[44%] w-[16%] bg-gradient-to-r from-bh-warm-white/60 to-transparent" aria-hidden />
      <PageContainer className="relative flex min-h-[36rem] flex-col justify-center py-14">
        <div className="max-w-xl">
          <p className="bh-type-eyebrow font-semibold tracking-[0.2em] text-bh-green">NEW YEAR · OFFICE CHAIR COLLECTION</p>
          <h1 className="bh-type-hero mt-3">
            Work Better.
            <br />
            <span className="text-bh-green">Sit Better.</span>
          </h1>
          <p className="mt-4 max-w-md bh-type-body text-bh-muted lg:text-[length:var(--bh-text-body)]">
            Start the New Year with ergonomic comfort and premium office seating designed for modern workspaces.
          </p>
          <HeroActions />
          <HeroBenefits />
        </div>
      </PageContainer>
    </section>
  );
}

export function HomeHero() {
  return (
    <>
      <div className="lg:hidden"><HomeHeroMobile /></div>
      <div className="hidden lg:block"><HomeHeroDesktop /></div>
    </>
  );
}
