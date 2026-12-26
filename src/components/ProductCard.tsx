import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { getProductImage, HoodieColor, Product } from '../data/catalog';
import { ScribbledPrice } from './ScribbledPrice';

interface ProductCardProps {
  product: Product;
  onInspect: (product: Product, color: HoodieColor) => void;
  onAddToBag: (product: Product, color: HoodieColor, size: string) => void;
}

export function ProductCard({ product, onInspect, onAddToBag }: ProductCardProps) {
  const [selectedColor, setSelectedColor] = useState<HoodieColor>('White');
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0]);
  const [viewSide, setViewSide] = useState<'back' | 'front'>('back');
  const [justAdded, setJustAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToBag(product, selectedColor, selectedSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const activeSrc = getProductImage(product, selectedColor, viewSide);

  return (
    <article className="group flex flex-col rounded-xl border border-black/10 bg-white overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      {/* 4:3 Studio Visual with Back / Front Toggle */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#111113]">
        <button
          type="button"
          onClick={() => onInspect(product, selectedColor)}
          aria-label={`Inspect ${product.name} in ${selectedColor}`}
          className="h-full w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74]"
        >
          {!imgFailed ? (
            <img
              src={activeSrc}
              alt={`${product.name} (${selectedColor}, ${viewSide} view)`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`h-full w-full object-cover ${product.imageFocus ?? 'object-center'} transition-transform duration-500 ease-out group-hover:scale-[1.04]`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#111113] p-6 text-center">
              <span className="font-display text-xl font-bold text-white">{product.name}</span>
              <span className="mt-1 text-xs text-zinc-400">{product.sku}</span>
            </div>
          )}
        </button>

        {/* Color Swatches */}
        <div
          className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 rounded-lg bg-[#111113]/85 px-2 py-1.5 backdrop-blur-sm border border-white/15"
          role="group"
          aria-label={`Select color for ${product.name}`}
        >
          {product.colors.map((color) => {
            const active = selectedColor === color;
            return (
              <button
                key={color}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedColor(color);
                  setImgFailed(false);
                }}
                aria-label={`${color} color`}
                title={color}
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-bold transition-colors cursor-pointer ${
                  active ? 'bg-white text-[#111113]' : 'text-zinc-300 hover:text-white'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 rounded-full border ${
                    color === 'White'
                      ? 'bg-[#F5F4F0] border-black/30'
                      : 'bg-[#111113] border-white/60'
                  }`}
                />
                <span>{color}</span>
              </button>
            );
          })}
        </div>

        {/* Back / Front View Switcher */}
        <div
          className="absolute bottom-3 right-3 z-10 flex items-center gap-1 rounded-lg bg-[#111113]/85 p-1 backdrop-blur-sm border border-white/15"
          role="group"
          aria-label={`Switch view for ${product.name}`}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setViewSide('back');
            }}
            className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
              viewSide === 'back' ? 'bg-[#E11D74] text-white' : 'text-zinc-300 hover:text-white'
            }`}
          >
            Back
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setViewSide('front');
            }}
            className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
              viewSide === 'front' ? 'bg-[#E11D74] text-white' : 'text-zinc-300 hover:text-white'
            }`}
          >
            Front
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#52525B]">
            <div className="flex items-center gap-1.5 truncate">
              <span className="font-semibold text-[#E11D74]">{selectedColor}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{product.edition}</span>
            </div>
            <span className="font-mono text-[11px] font-medium text-[#52525B] shrink-0">
              {product.sku}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onInspect(product, selectedColor)}
              className="text-left font-display text-lg font-bold leading-snug text-[#111113] hover:text-[#E11D74] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74]"
            >
              {product.name}
            </button>
            <div className="flex items-center gap-2 shrink-0">
              {product.originalPrice && (
                <ScribbledPrice value={product.originalPrice} size="sm" />
              )}
              <span className="tabular-nums text-base font-bold text-[#111113]">
                {product.price.toLocaleString()} EGP
              </span>
            </div>
          </div>

          <p className="mt-1.5 text-xs text-[#52525B]">{product.material}</p>
        </div>

        {/* Interactive Size & Quick Add Bar */}
        <div className="mt-5 flex items-center justify-between gap-2 pt-4 border-t border-black/10">
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label={`Select size for ${product.name}`}
          >
            {product.sizes.map((size) => {
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[32px] rounded-md px-2 py-1 text-[11px] font-bold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74] ${
                    active
                      ? 'bg-[#111113] text-white'
                      : 'bg-[#F5F4F0] text-[#52525B] hover:bg-black/10 hover:text-[#111113]'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74] ${
              justAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-[#E11D74] text-white hover:bg-[#BE185D]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
