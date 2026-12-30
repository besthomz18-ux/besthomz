import Image from "next/image";
import { cn } from "@/lib/cn";

function Bone({ className }) {
  return (
    <div
      className={cn("animate-pulse rounded-lg bg-bh-beige/80", className)}
      aria-hidden
    />
  );
}

export function CardSkeleton({ className }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-bh-border bg-white p-3", className)}>
      <Bone className="aspect-[4/3] w-full rounded-xl" />
      <Bone className="mt-3 h-4 w-3/4" />
      <Bone className="mt-2 h-3 w-1/2" />
      <Bone className="mt-4 h-9 w-full rounded-full" />
    </div>
  );
}

export function ProductSkeleton() {
  return <CardSkeleton />;
}

export function PageSkeleton() {
  return (
    <div className="bh-new-year-loader" role="status" aria-live="polite" aria-label="Preparing your New Year offer">
      <div className="bh-loader-orbit" aria-hidden="true">
        <span className="bh-loader-orbit-glint" />
        <span className="bh-loader-star bh-loader-star-one">✦</span>
        <span className="bh-loader-star bh-loader-star-two">✧</span>
        <Image src="/Products/OFFICE%20CHAIR/OC-1021-7900/01_front.webp" alt="" width={170} height={170} priority className="bh-loader-chair-image" />
      </div>
      <p className="bh-loader-kicker">BEST HOMZ · NEW YEAR COLLECTION</p>
      <p className="bh-loader-title">Preparing Your</p>
      <p className="bh-loader-offer">New Year Offer</p>
      <div className="bh-loader-progress" aria-hidden="true"><span /></div>
      <p className="bh-loader-caption">A better workspace is just a moment away</p>
      <span className="sr-only">Loading page content</span>
    </div>
  );
}

export function LoadingSkeleton({ className }) {
  return <Bone className={className} />;
}
