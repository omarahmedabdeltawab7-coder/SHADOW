import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { motion } from 'motion/react';
import { getProductImage, HoodieColor, Product } from '../data/catalog';
import { ScribbledPrice } from './ScribbledPrice';

interface ProductModalProps {
  product: Product | null;
  initialColor?: HoodieColor;
  onClose: () => void;
  onAddToBag: (product: Product, color: HoodieColor, size: string, quantity: number) => void;
}

export function ProductModal({
  product,
  initialColor = 'White',
  onClose,
  onAddToBag,
}: ProductModalProps) {
  const [selectedColor, setSelectedColor] = useState<HoodieColor>(initialColor);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [viewSide, setViewSide] = useState<'back' | 'front'>('back');
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  useEffect(() => {
    if (product) {
      setSelectedColor(initialColor);
      setSelectedSize(product.sizes[0]);
      setQuantity(1);
      setViewSide('back');
      setAddedFeedback(false);
    }
  }, [product, initialColor]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToBag(product, selectedColor, selectedSize, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const activeImage = getProductImage(product, selectedColor, viewSide);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative grid w-full max-w-4xl max-h-[90vh] overflow-y-auto grid-cols-1 md:grid-cols-12 rounded-2xl border border-black/15 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 bg-white/90 text-[#111113] hover:bg-[#111113] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left Dark Studio Stage with Back / Front Toggle */}
        <div className="relative md:col-span-6 bg-[#111113] flex items-center justify-center min-h-[280px]">
          <img
            src={activeImage}
            alt={`${product.name} (${selectedColor}, ${viewSide} view)`}
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover ${product.imageFocus ?? 'object-center'}`}
          />
          <div className="absolute bottom-4 left-4 flex items-center gap-1 rounded-lg bg-[#111113]/85 p-1 backdrop-blur-sm border border-white/15">
            <button
              type="button"
              onClick={() => setViewSide('back')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                viewSide === 'back' ? 'bg-[#E11D74] text-white' : 'text-zinc-300 hover:text-white'
              }`}
            >
              Back View
            </button>
            <button
              type="button"
              onClick={() => setViewSide('front')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                viewSide === 'front' ? 'bg-[#E11D74] text-white' : 'text-zinc-300 hover:text-white'
              }`}
            >
              Front View
            </button>
          </div>
        </div>

        {/* Right Purchase Module */}
        <div className="md:col-span-6 flex flex-col justify-between p-6 sm:p-8">
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#52525B] pr-10">
              <span className="text-[#E11D74]">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.origin}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>

            <div>
              <h2
                id="modal-product-title"
                className="font-display text-3xl font-extrabold leading-tight text-[#111113]"
              >
                {product.name}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="tabular-nums text-2xl font-bold text-[#E11D74]">
                  {product.price.toLocaleString()} EGP
                </span>
                {product.originalPrice && (
                  <ScribbledPrice value={product.originalPrice} size="md" />
                )}
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#52525B]">{product.description}</p>

            {/* Color Selection */}
            <div className="border-t border-black/10 pt-4">
              <div className="text-xs font-bold text-[#111113]">
                Color: <span className="text-[#E11D74]">{selectedColor}</span>
              </div>
              <div className="mt-2.5 flex gap-2.5">
                {product.colors.map((color) => {
                  const active = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#111113] text-white'
                          : 'border border-black/15 bg-[#F5F4F0] text-[#111113] hover:border-[#E11D74]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-3 w-3 rounded-full border ${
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

            {/* Size Selection */}
            <div className="border-t border-black/10 pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#111113]">Select Size</span>
                <span className="text-[#52525B]">{product.edition}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[52px] rounded-lg px-3.5 py-2 text-xs font-bold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74] ${
                        active
                          ? 'bg-[#111113] text-white'
                          : 'border border-black/15 bg-[#F5F4F0] text-[#111113] hover:border-[#E11D74]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[#52525B]">{product.fitNote}</p>
            </div>
          </div>

          {/* Contiguous Purchase Actions */}
          <div className="mt-6 flex items-center gap-3 border-t border-black/10 pt-5">
            <div className="flex items-center rounded-lg border border-black/15 bg-[#F5F4F0]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-11 w-10 items-center justify-center text-[#52525B] hover:text-[#111113] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="tabular-nums w-8 text-center text-sm font-bold text-[#111113]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="flex h-11 w-10 items-center justify-center text-[#52525B] hover:text-[#111113] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`flex-1 inline-flex h-11 items-center justify-center gap-2 rounded-lg px-6 text-xs font-bold tracking-wider uppercase text-white transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111113] ${
                addedFeedback ? 'bg-emerald-600' : 'bg-[#E11D74] hover:bg-[#BE185D]'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Added to Bag!</span>
                </>
              ) : (
                <span>Add to Bag — {(product.price * quantity).toLocaleString()} EGP</span>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
