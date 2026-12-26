import { useState } from 'react';
import { ArrowRight, Check, MapPin, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getProductImage, HoodieColor, Product, SavedLocation } from '../data/catalog';
import { ScribbledPrice } from './ScribbledPrice';

interface HeroProps {
  hoodies: Product[];
  savedLocation: SavedLocation | null;
  onExplore: () => void;
  onInspectProduct: (product: Product, color: HoodieColor) => void;
  onQuickAdd: (product: Product, color: HoodieColor, size: string) => void;
  onOpenLocationSettings: () => void;
  onOpenOwnerOrders: () => void;
}

export function Hero({
  hoodies,
  savedLocation,
  onExplore,
  onInspectProduct,
  onQuickAdd,
  onOpenLocationSettings,
  onOpenOwnerOrders,
}: HeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeColor, setActiveColor] = useState<HoodieColor>('White');
  const [quickAddedKey, setQuickAddedKey] = useState<string | null>(null);

  const activeHoodie = hoodies[activeIndex] ?? hoodies[0];
  const heroImage = getProductImage(activeHoodie, activeColor, 'back');
  const quickKey = `${activeHoodie.id}-${activeColor}`;

  const handleHeroQuickAdd = () => {
    onQuickAdd(activeHoodie, activeColor, 'XL');
    setQuickAddedKey(quickKey);
    window.setTimeout(() => setQuickAddedKey(null), 1200);
  };

  return (
    <section id="top" className="border-b border-black/10 bg-[#F5F4F0]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Interactive Drop Control Column */}
        <div className="lg:col-span-6 flex flex-col justify-between px-6 py-10 lg:px-10 lg:py-14">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wider text-[#52525B]">
              <button
                type="button"
                onClick={onOpenOwnerOrders}
                className="text-[#E11D74] bg-transparent border-0 p-0 font-semibold tracking-wider select-none focus:outline-none"
              >
                SHADOW Drop 01
              </button>
              <span aria-hidden="true">·</span>
              <span>White &amp; Black</span>
              <span aria-hidden="true">·</span>
              <span>L · XL · XXL</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.03] tracking-tight text-[#111113] text-balance">
              White &amp; Black Heavyweight Hoodies.
            </h1>

            <p className="max-w-lg text-[15px] leading-relaxed text-[#52525B]">
              Cut from 500gsm French terry in optic white or matte black, featuring{' '}
              <strong className="font-semibold text-[#111113]">Chase Gains</strong>,{' '}
              <strong className="font-semibold text-[#111113]">Fallen Angel</strong>, and{' '}
              <strong className="font-semibold text-[#111113]">Domino Sessions</strong>.
            </p>

            {/* Interactive 3-Hoodie Spotlight Switcher */}
            <div className="pt-2 space-y-3">
              <div className="text-xs font-semibold text-[#52525B]">
                Switch Preview Design &amp; Color
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {hoodies.map((hoodie, index) => {
                  const isActive = index === activeIndex;
                  const shortLabels = [
                    '01 · Chase Gains',
                    '02 · Fallen Angel',
                    '03 · Domino Sessions',
                  ];
                  const shortLabel = shortLabels[index] ?? `0${index + 1} · ${hoodie.name}`;
                  return (
                    <button
                      key={hoodie.id}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      className={`rounded-lg px-3 py-3 text-left text-xs font-bold transition-all duration-150 whitespace-nowrap truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74] ${
                        isActive
                          ? 'bg-[#111113] text-white shadow-sm'
                          : 'bg-white border border-black/10 text-[#111113] hover:border-[#E11D74]'
                      }`}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-2 rounded-lg border border-black/10 bg-white p-1">
                {(['White', 'Black'] as HoodieColor[]).map((color) => {
                  const active = activeColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setActiveColor(color)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#111113] text-white'
                          : 'text-[#52525B] hover:text-[#111113]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full border ${
                          color === 'White'
                            ? 'bg-white border-black/30'
                            : 'bg-black border-white/50'
                        }`}
                      />
                      <span>{color}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-4 pt-6 border-t border-black/10">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExplore}
                className="inline-flex items-center gap-2.5 rounded-lg bg-[#E11D74] px-6 py-3.5 text-xs font-bold tracking-wider uppercase text-white hover:bg-[#BE185D] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111113]"
              >
                <span>Shop All Hoodies</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onInspectProduct(activeHoodie, activeColor)}
                className="inline-flex items-center gap-2 rounded-lg border border-black/15 bg-white px-5 py-3.5 text-xs font-bold tracking-wider uppercase text-[#111113] hover:border-[#111113] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74]"
              >
                <span>Inspect {activeHoodie.sku}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenLocationSettings}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#52525B] hover:text-[#E11D74] transition-colors cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5 text-[#E11D74] shrink-0" aria-hidden="true" />
              <span>
                {savedLocation
                  ? `Deliver to: ${savedLocation.label} — ${savedLocation.city} (Change)`
                  : 'Set Delivery Location & Address'}
              </span>
            </button>
          </div>
        </div>

        {/* Right Live Interactive Hoodie Stage */}
        <div className="lg:col-span-6 relative bg-[#111113] min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] flex flex-col justify-between overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeHoodie.id}-${activeColor}`}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex-1 w-full cursor-pointer"
              onClick={() => onInspectProduct(activeHoodie, activeColor)}
            >
              <img
                src={heroImage}
                alt={`${activeHoodie.name} in ${activeColor}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center lg:absolute lg:inset-0"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111113] via-transparent to-transparent opacity-90"
              />
            </motion.div>
          </AnimatePresence>

          {/* Interactive Stage Footer Bar */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 py-5 bg-[#111113]/90 border-t border-white/10">
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#F472B6]">
                {activeColor} · L / XL / XXL
              </div>
              <div className="font-display text-lg font-bold text-white truncate">
                {activeHoodie.name}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <span className="tabular-nums text-base font-bold text-white">
                  {activeHoodie.price.toLocaleString()} EGP
                </span>
                {activeHoodie.originalPrice && (
                  <ScribbledPrice value={activeHoodie.originalPrice} dark size="sm" />
                )}
              </div>
              <button
                type="button"
                onClick={handleHeroQuickAdd}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  quickAddedKey === quickKey
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white text-[#111113] hover:bg-[#E11D74] hover:text-white'
                }`}
              >
                {quickAddedKey === quickKey ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Added (XL)</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Quick Add (XL)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Kinetic Drop Marquee */}
      <div className="overflow-hidden border-t border-black/10 bg-[#111113] py-3 text-white">
        <div className="animate-marquee flex w-max items-center gap-8 text-xs font-bold tracking-[0.16em] uppercase whitespace-nowrap">
          <span>SHADOW DROP 01</span>
          <span aria-hidden="true" className="text-[#E11D74]">★</span>
          <span>WHITE &amp; BLACK 500GSM HOODIES</span>
          <span aria-hidden="true" className="text-[#E11D74]">★</span>
          <span>CHASE GAINS · FALLEN ANGEL · DOMINO SESSIONS</span>
          <span aria-hidden="true" className="text-[#E11D74]">★</span>
          <span>SIZES L · XL · XXL</span>
          <span aria-hidden="true" className="text-[#E11D74]">★</span>
          <span>SHADOW DROP 01</span>
          <span aria-hidden="true" className="text-[#E11D74]">★</span>
          <span>WHITE &amp; BLACK 500GSM HOODIES</span>
          <span aria-hidden="true" className="text-[#E11D74]">★</span>
          <span>CHASE GAINS · FALLEN ANGEL · DOMINO SESSIONS</span>
          <span aria-hidden="true" className="text-[#E11D74]">★</span>
          <span>SIZES L · XL · XXL</span>
        </div>
      </div>
    </section>
  );
}
