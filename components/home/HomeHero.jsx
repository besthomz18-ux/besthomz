"use client";

import Image from "next/image";
import { ArrowRight, FileText, ShieldCheck } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/Button";
import { useQuote } from "@/components/providers/QuoteProvider";

const CHAIR_IMAGE =
  "/BestHomz_Office_Chair_Transparent_Thumbnails_v2(1)/BH-OC-001/thumbnail-transparent.webp";

export function HomeHero() {
  const { openQuote } = useQuote();

  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative isolate min-h-[48rem] overflow-hidden bg-[#f4e8d8] md:min-h-[46rem] lg:min-h-[42rem]"
    >
      {/* Use purpose-made image crops at each breakpoint to avoid awkward cover-cropping. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-[url('/besthomz-hero-background.webp')] bg-cover bg-center lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-[url('/besthomz-hero-tablet.webp')] bg-cover bg-center md:block lg:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[url('/besthomz-hero-mobile.webp')] bg-cover bg-center md:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#fffaf1]/90 via-[#fffaf1]/68 to-[#fffaf1]/12 md:from-[#fffaf1]/88 md:via-[#fffaf1]/60 md:to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[24%] bg-gradient-to-t from-[#c9ad8a]/25 to-transparent md:h-[20%]"
      />

      <PageContainer className="relative z-10 grid min-h-[48rem] grid-cols-1 items-center gap-1 py-8 md:min-h-[46rem] md:grid-cols-[1.08fr_0.92fr] md:gap-0 md:py-8 lg:min-h-[42rem] lg:py-9">
        <div className="relative z-20 order-1 w-full max-w-[39rem] pb-0 md:pb-8 lg:pb-10">
          <p className="bh-type-eyebrow font-bold tracking-[0.13em] text-[#26231f]">
            NEW YEAR COLLECTION · BEST HOMZ
          </p>

          <h1
            id="home-hero-title"
            className="bh-type-hero mt-3 max-w-[39rem] text-[#171612]"
          >
            A Better Year
            <br />
            <span className="text-[#075b35]">Starts Here.</span>
          </h1>

          <p className="mt-3 max-w-[39rem] bh-type-body text-[#302d28] lg:text-[length:var(--bh-text-body)]">
            Upgrade your workspace with ergonomic comfort, modern design and lasting quality.
          </p>

          <div className="mt-5 max-w-[37rem] rounded-[1.35rem] border border-[#d9bd76] bg-[#fffdf8]/95 p-4 shadow-[0_12px_34px_rgba(74,54,31,.16)] backdrop-blur-sm sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#075b35] px-4 py-1.5 text-[10px] font-extrabold tracking-[0.16em] text-white sm:text-xs">
                NEW YEAR OFFER
              </span>
              <span className="text-xs font-extrabold tracking-[0.09em] text-[#075b35] sm:text-sm">
                LIMITED-TIME OFFICE CHAIR DEAL
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="text-lg font-bold text-[#77716a] line-through sm:text-2xl">
                ₹9,000
              </span>
              <span className="text-3xl font-black tracking-tight text-[#075b35] sm:text-[2.75rem]">
                ₹7,900
              </span>
              <span className="text-sm font-bold text-[#075b35]">
                Save ₹1,100
              </span>
            </div>

            <p className="mt-1 text-sm font-semibold text-[#24211d]">
              Includes 2-year warranty + service support
            </p>
          </div>

          <p className="mt-3 text-xs text-[#51483e]">
            Offer price on selected office chair. Confirm stock and terms.
          </p>

          <div className="mt-5 flex flex-col gap-3 min-[430px]:flex-row md:flex-wrap">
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

        <div className="relative order-2 mx-auto mt-1 flex min-h-[22rem] w-full max-w-[34rem] items-end justify-center md:mt-0 md:min-h-[34rem] lg:min-h-[37rem]">
          <div
            aria-hidden="true"
            className="absolute bottom-[4%] left-[7%] right-[7%] h-[12%] rounded-[50%] bg-[#5f4a35]/20 blur-xl"
          />

          <Image
            src={CHAIR_IMAGE}
            alt="Black ergonomic mesh office chair"
            width={720}
            height={900}
            priority
            className="relative z-10 h-auto max-h-[22rem] w-[78%] object-contain drop-shadow-[0_24px_24px_rgba(35,30,22,0.25)] sm:max-h-[25rem] md:max-h-[31rem] md:w-[92%] lg:max-h-[34rem]"
            sizes="(max-width: 767px) 78vw, (max-width: 1023px) 42vw, 40vw"
          />

          <div className="absolute right-[2%] top-[4%] z-20 flex h-20 w-20 rotate-[-8deg] flex-col items-center justify-center rounded-full border-[3px] border-[#d6b64f] bg-[#075b35] px-2 text-center text-white shadow-lg sm:right-[4%] sm:h-24 sm:w-24 md:top-[7%] md:h-28 md:w-28">
            <span className="text-[7px] font-bold tracking-[0.15em] sm:text-[8px]">
              NEW YEAR
            </span>
            <span className="mt-1 text-xs font-extrabold leading-tight sm:text-sm md:text-base">
              Special
              <br />
              Offer
            </span>
            <span className="mt-1 h-px w-8 bg-[#e5cb75]" />
          </div>

          <div className="absolute bottom-[7%] right-0 z-20 hidden rotate-[7deg] rounded-2xl border-2 border-[#d5b96d] bg-[#075b35] px-3 py-2.5 text-center text-white shadow-xl min-[430px]:block md:bottom-[9%] md:right-[-1%] md:px-4 md:py-3">
            <ShieldCheck className="mx-auto h-5 w-5 md:h-6 md:w-6" />
            <p className="mt-1 text-lg font-black leading-none md:text-xl">
              2 YEAR
            </p>
            <p className="mt-1 text-[9px] font-bold tracking-wide md:text-[10px]">
              WARRANTY
            </p>
            <p className="mt-1 text-[8px] md:text-[9px]">
              With service support
            </p>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
