import { ShoppingBag } from 'lucide-react';
import { ShadowLogo } from './ShadowLogo';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const handleNavClick = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-[#F5F4F0]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6 lg:px-10">
        {/* Zone 1: Single-element SHADOW brand logo */}
        <a
          href="#top"
          aria-label="SHADOW Home"
          className="text-[#111113] hover:text-[#E11D74] transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74]"
        >
          <ShadowLogo className="h-9 w-auto" />
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#52525B]"
        >
          <button
            type="button"
            onClick={() => handleNavClick('collection')}
            className="hover:text-[#111113] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74]"
          >
            Hoodies
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('special-print')}
            className="hover:text-[#111113] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74]"
          >
            Special Print
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('classic-white')}
            className="hover:text-[#111113] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74]"
          >
            Classic
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${cartCount} items`}
            className="inline-flex items-center gap-2.5 rounded-lg bg-[#111113] px-4 py-2 text-xs font-bold tracking-wide text-white hover:bg-[#E11D74] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74]"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bag</span>
            <span className="tabular-nums text-[#F472B6]">({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
