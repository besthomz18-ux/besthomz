"use client";

import Image from "next/image";
import { ArrowRight, FileText, ShieldCheck } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/Button";
import { useQuote } from "@/components/providers/QuoteProvider";

const HERO_IMAGE = "/Products/OFFICE%20CHAIR/OC-1021-7900/01_front.webp";

export function HomeHero() {
  const { openQuote } = useQuote();

  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative isolate min-h-[43rem] overflow-hidden bg-[#f4eadb] sm:min-h-[39rem] lg:min-h-[42rem]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_28%_25%,rgba(255,255,255,.88),transparent_42%),linear-gradient(105deg,#f8f0e4_0%,#efe1ce_57%,#d9c2a4_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[34%] border-t border-[#bca17d]/30 bg-[linear-gradient(180deg,#dfc9ac_0%,#c9ae8b_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 right-0 top-0 hidden w-[24%] border-l-[10px] border-[#8d603c]/20 bg-[repeating-linear-gradient(90deg,#805638_0px,#805638_7px,#a47b54_8px,#a47b54_13px)] opacity-70 lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[2%] right-[2%] hidden h-[22rem] w-[26%] rounded-tl-[2rem] bg-[linear-gradient(180deg,rgba(91,59,37,.72),rgba(56,39,28,.94))] shadow-2xl lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[31%] right-[2%] hidden h-2 w-[28%] bg-[#9b714b] shadow-lg lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[2%] right-[3%] hidden h-3 w-[25%] rounded-full bg-[#6f4c32] lg:block"
      />

      <PageContainer className="relative z-10 grid min-h-[43rem] grid-cols-1 items-center gap-0 py-7 sm:min-h-[39rem] sm:py-9 md:min-h-[40rem] md:grid-cols-[1.08fr_0.92fr] md:gap-2 lg:min-h-[42rem] lg:py-10">
        <div className="relative z-20 order-2 w-full max-w-[39rem] pb-5 md:order-1 md:pb-10">
          <p className="bh-type-eyebrow font-bold tracking-[0.13em] text-[#26231f]">
            NEW YEAR COLLECTION · BEST HOMZ
          </p>
          <h1 id="home-hero-title" className="bh-type-hero mt-3 max-w-[39rem] text-[#171612]">
            A Better Year
            <br />
            <span className="text-[#075b35]">Starts Here.</span>
          </h1>
          <p className="mt-3 max-w-[39rem] bh-type-body text-[#302d28] lg:text-[length:var(--bh-text-body)]">
            Upgrade your workspace with ergonomic comfort, modern design and lasting quality.
          </p>

          <div className="mt-5 max-w-[37rem] rounded-[1.35rem] border border-[#d9bd76] bg-[#fffdf8]/95 p-4 shadow-[0_12px_34px_rgba(74,54,31,.12)] backdrop-blur-sm sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#075b35] px-4 py-1.5 text-[10px] font-extrabold tracking-[0.16em] text-white sm:text-xs">
                NEW YEAR OFFER
              </span>
              <span className="text-xs font-extrabold tracking-[0.09em] text-[#075b35] sm:text-sm">
                LIMITED-TIME OFFICE CHAIR DEAL
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="text-lg font-bold text-[#77716a] line-through sm:text-2xl">₹9,000</span>
              <span className="text-3xl font-black tracking-tight text-[#075b35] sm:text-[2.75rem]">₹7,900</span>
              <span className="text-sm font-bold text-[#075b35]">Save ₹1,100</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-[#24211d]">
              Includes 2-year warranty + service support
            </p>
          </div>
          <p className="mt-3 text-xs text-[#51483e]">
            Offer price on selected office chair. Confirm stock and terms.
          </p>

          <div className="mt-6 flex flex-col gap-3 min-[430px]:flex-row">
            <Button
              href="/furniture/office-chairs"
              className="h-12 w-full rounded-full bg-[#075b35] px-7 text-sm text-white shadow-[0_10px_24px_rgba(7,91,53,.2)] hover:bg-[#06482c] min-[430px]:w-auto"
              icon={<ArrowRight className="h-4 w-4" />}
              iconPosition="right"
            >
              Shop Office Chairs
            </Button>
            <button
              type="button"
              onClick={() => openQuote()}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#d5b96d] bg-[#fffdf8]/95 px-6 text-sm font-bold text-[#075b35] shadow-sm transition hover:bg-white bh-focus-ring min-[430px]:w-auto"
            >
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              Get a Quote
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative order-1 mx-auto flex min-h-[17rem] w-full max-w-[39rem] items-end justify-center md:order-2 md:min-h-[34rem] lg:min-h-[37rem]">
          <div
            aria-hidden="true"
            className="absolute bottom-[3%] left-[4%] right-[4%] h-[23%] rounded-[50%] bg-[#f7ead8] shadow-[0_12px_24px_rgba(73,52,29,.14)]"
          />
          <Image
            src={HERO_IMAGE}
            alt="Black ergonomic mesh office chair"
            width={900}
            height={900}
            priority
            className="relative z-10 max-h-[19rem] w-full object-contain mix-blend-multiply drop-shadow-[0_28px_28px_rgba(35,30,22,0.22)] sm:max-h-[23rem] md:max-h-[31rem] lg:max-h-[34rem]"
            sizes="(max-width: 767px) 92vw, 48vw"
          />
          <div className="absolute right-[1%] top-[8%] z-20 flex h-24 w-24 rotate-[-8deg] flex-col items-center justify-center rounded-full border-[3px] border-[#d6b64f] bg-[#075b35] px-2 text-center text-white shadow-lg sm:right-[3%] sm:h-32 sm:w-32">
            <span className="text-[8px] font-bold tracking-[0.15em] sm:text-[10px]">NEW YEAR</span>
            <span className="mt-1 text-sm font-extrabold leading-tight sm:text-lg">Special<br />Offer</span>
            <span className="mt-1 h-px w-10 bg-[#e5cb75]" />
          </div>
          <div className="absolute bottom-[7%] right-0 z-20 hidden rotate-[7deg] rounded-2xl border-2 border-[#d5b96d] bg-[#075b35] px-4 py-3 text-center text-white shadow-xl sm:block lg:bottom-[9%]">
            <ShieldCheck className="mx-auto h-6 w-6" />
            <p className="mt-1 text-xl font-black leading-none">2 YEAR</p>
            <p className="mt-1 text-[10px] font-bold tracking-wide">WARRANTY</p>
            <p className="mt-1 text-[9px]">With service support</p>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
