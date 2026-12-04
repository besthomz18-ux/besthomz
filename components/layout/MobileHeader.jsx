"use client";

import { Menu, Search, Heart, ShoppingBag, UserRound } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { cn } from "@/lib/cn";

export function MobileHeader({ scrolled, onMenuOpen, menuOpen = false, user = null }) {
  const { cartCount, wishlistCount } = useCommerce();
  return (
    <div
      className={cn(
        "flex h-14 items-center justify-between gap-1 px-4 sm:gap-2 lg:hidden",
        scrolled && "shadow-sm",
      )}
    >
      <Logo className="min-w-0 max-w-[5rem] min-[360px]:max-w-[7.5rem] sm:max-w-[9.5rem]" />
      <div className="flex shrink-0 items-center gap-0 sm:gap-0.5">
        <Link
          href="/search"
          className="shrink-0 rounded-full p-2 text-bh-charcoal hover:bg-bh-sage/60 bh-focus-ring sm:p-2.5"
          aria-label="Search"
        >
          <Search className="h-5 w-5" strokeWidth={1.75} />
        </Link>
        <Link
          href="/wishlist"
          className="relative shrink-0 rounded-full p-2 text-bh-charcoal hover:bg-bh-sage/60 bh-focus-ring sm:p-2.5"
          aria-label="Wishlist"
        >
          <Heart className="h-5 w-5" strokeWidth={1.75} />
          {wishlistCount > 0 && (
            <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-bh-green px-0.5 text-[9px] font-bold text-white">
              {wishlistCount > 9 ? "9+" : wishlistCount}
            </span>
          )}
        </Link>
        <Link
          href="/cart"
          className="relative shrink-0 rounded-full p-2 text-bh-charcoal hover:bg-bh-sage/60 bh-focus-ring sm:p-2.5"
          aria-label="Cart"
        >
          <ShoppingBag className="h-5 w-5" strokeWidth={1.75} />
          {cartCount > 0 && (
            <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-bh-green px-0.5 text-[9px] font-bold text-white">
              {cartCount > 9 ? "9+" : cartCount}
            </span>
          )}
        </Link>
        <Link
          href={user ? "/account" : "/login"}
          className="shrink-0 rounded-full p-2 text-bh-charcoal hover:bg-bh-sage/60 bh-focus-ring sm:p-2.5"
          aria-label={user ? `My account, ${user.name}` : "Customer sign in"}
        >
          <UserRound className="h-5 w-5" strokeWidth={1.75} />
        </Link>
        <button
          type="button"
          onClick={onMenuOpen}
          className="shrink-0 rounded-full p-2.5 text-bh-charcoal hover:bg-bh-sage/60 bh-focus-ring sm:p-2.5"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
