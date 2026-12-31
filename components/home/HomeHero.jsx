"use client";

import Image from "next/image";
import { ArrowRight, FileText } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/Button";
import { useQuote } from "@/components/providers/QuoteProvider";

const HERO_IMAGE = "/Products/OFFICE%20CHAIR/OC-1021-7900/01_front.webp";

export function HomeHero() {
  const { openQuote } = useQuote();

  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative isolate overflow-hidden bg-[linear-gradient(120deg,#fffdf8_0%,#f6f0e5_52%,#eee4d4_100%)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_76%_42%,rgba(215,180,94,.22),transparent_42%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-[-8rem] h-[28rem] w-[28rem] rounded-full border border-[#d7b45e]/20"
      />

      <PageContainer className="relative z-10 grid min-h-[34rem] grid-cols-1 items-center gap-2 py-7 sm:py-10 md:min-h-[39rem] md:grid-cols-[0.95fr_1.05fr] md:gap-8 lg:min-h-[42rem] lg:py-12">
        <div className="order-2 mx-auto w-full max-w-xl pb-5 md:order-1 md:mx-0 md:py-10">
          <p className="bh-type-eyebrow font-semibold tracking-[0.2em] text-bh-green">
            THOUGHTFULLY DESIGNED · BEST HOMZ
          </p>
          <h1 id="home-hero-title" className="bh-type-hero mt-3 max-w-xl">
            A Better Year
            <br />
            <span className="text-bh-green">Starts Here.</span>
          </h1>
          <p className="mt-4 max-w-md bh-type-body text-bh-muted lg:text-[length:var(--bh-text-body)]">
            Upgrade your workspace with ergonomic comfort, modern design and lasting quality.
          </p>

          <div className="mt-6 flex flex-col gap-3 min-[420px]:flex-row">
            <Button
              href="/furniture/office-chairs"
              className="h-12 w-full rounded-full bg-bh-green px-6 text-sm text-white shadow-[0_10px_24px_rgba(27,61,47,0.2)] hover:bg-bh-green-light min-[420px]:w-auto"
              icon={<ArrowRight className="h-4 w-4" />}
              iconPosition="right"
            >
              Explore Office Chairs
            </Button>
            <button
              type="button"
              onClick={() => openQuote()}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-bh-green/20 bg-white/80 px-6 text-sm font-semibold text-bh-green shadow-[0_8px_24px_rgba(27,61,47,0.08)] backdrop-blur-md transition hover:bg-white bh-focus-ring min-[420px]:w-auto"
            >
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              Get a Quote
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-bh-muted sm:gap-x-7">
            <span>Ergonomic Comfort</span>
            <span>Adjustable Support</span>
            <span>Premium Quality</span>
          </div>
        </div>

        <div className="relative order-1 mx-auto flex min-h-[16rem] w-full max-w-[38rem] items-center justify-center md:order-2 md:min-h-[31rem] lg:min-h-[35rem]">
          <div
            aria-hidden="true"
            className="absolute inset-x-[12%] bottom-[8%] h-12 rounded-[50%] bg-[#8d7657]/20 blur-2xl"
          />
          <Image
            src={HERO_IMAGE}
            alt="Black ergonomic mesh office chair"
            width={900}
            height={900}
            priority
            className="bh-chair-float relative z-10 max-h-[19rem] w-full object-contain drop-shadow-[0_28px_28px_rgba(35,30,22,0.18)] sm:max-h-[24rem] md:max-h-[34rem]"
            sizes="(max-width: 767px) 92vw, 50vw"
          />
        </div>
      </PageContainer>
    </section>
  );
}
