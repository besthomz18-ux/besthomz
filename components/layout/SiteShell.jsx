import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BottomNav } from "@/components/layout/BottomNav";
import { QuoteProvider } from "@/components/providers/QuoteProvider";
import { CommerceProvider } from "@/components/providers/CommerceProvider";
import { GuestCommerceSync } from "@/components/commerce/GuestCommerceSync";
import { NewYearIntroLoader } from "@/components/ui/NewYearIntroLoader";

export function SiteShell({
  children,
  cartCount = 0,
  cartProductKeys = [],
  wishlistCount = 0,
  navMenus = {},
  user = null,
}) {
  return (
    <QuoteProvider>
      <NewYearIntroLoader />
      <CommerceProvider
        initialCartCount={cartCount}
        initialCartProductKeys={cartProductKeys}
        initialWishlistCount={wishlistCount}
      >
        <GuestCommerceSync />
        <Header navMenus={navMenus} user={user} />
        <main className="flex flex-1 flex-col pt-[var(--bh-site-header-offset)] pb-safe-nav lg:pb-0">
          {children}
        </main>
        <Footer />
        <BottomNav />
      </CommerceProvider>
    </QuoteProvider>
  );
}
