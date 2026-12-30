import Link from "next/link";
import { ArrowRight, Armchair, BadgeCheck, Sparkles } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { ProductGrid } from "@/components/product/ProductGrid";

export function HomeOfficeChairs({ products = [] }) {
  if (!products.length) return null;

  return (
    <section className="bh-section overflow-hidden bg-bh-cream">
      <PageContainer>
        <div className="relative overflow-hidden rounded-[1.75rem] border border-bh-green/10 bg-gradient-to-br from-[#f8f3e9] via-[#f1eadc] to-[#e7dfcf] p-5 shadow-[0_16px_48px_rgba(55,48,34,0.07)] sm:rounded-[2rem] sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-bh-green/10" />
          <div className="pointer-events-none absolute -right-5 -top-9 h-44 w-44 rounded-full border border-bh-green/10" />
          <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-bh-green">
                <Sparkles className="h-4 w-4" aria-hidden />
                New Year Workspace Edit
              </p>
              <h2 className="mt-3 font-sans text-3xl font-semibold leading-tight tracking-tight text-bh-charcoal sm:text-4xl lg:text-5xl">
                Make room for <span className="text-bh-green">better work.</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-bh-muted sm:text-base">
                Find your everyday comfort with ergonomic and executive office chairs made for focused work.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-bh-charcoal/75 sm:text-sm">
                <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-bh-green" /> Ergonomic options</span>
                <span className="inline-flex items-center gap-1.5"><Armchair className="h-4 w-4 text-bh-green" /> Home & office seating</span>
              </div>
            </div>
            <div className="flex flex-col items-start gap-2 lg:items-end">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-bh-muted">Office chairs from</span>
              <span className="font-sans text-4xl font-bold tracking-tight text-bh-green sm:text-5xl">₹7,900</span>
              <Link href="/furniture/office-chairs" className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-full bg-bh-green px-5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(27,61,47,0.18)] transition hover:bg-bh-green-light bh-focus-ring">
                Explore Office Chairs <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>

        <div className="mb-5 mt-9 flex items-end justify-between gap-4 sm:mt-12">
          <div>
            <p className="bh-type-eyebrow font-semibold tracking-[0.18em] text-bh-green">THE WORKSPACE EDIT</p>
            <h2 className="mt-1 bh-type-h2">Office Chair Best Picks</h2>
            <p className="mt-1 bh-type-body text-bh-muted">Comfort and style for every workday, starting at ₹7,900.</p>
          </div>
          <Link href="/furniture/office-chairs" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-bh-green bh-focus-ring">
            View All <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <ProductGrid products={products} cardVariant="home" className="lg:grid-cols-4" />
      </PageContainer>
    </section>
  );
}
