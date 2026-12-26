import { useEffect, useRef, useState } from 'react';
import { Check, ImagePlus, Plus, X } from 'lucide-react';
import {
  CLASSIC_WHITE_PRODUCT,
  getProductImage,
  HoodieColor,
  Product,
  SPECIAL_PRINT_PRODUCT,
} from '../data/catalog';
import { ScribbledPrice } from './ScribbledPrice';

interface SpecialZonesProps {
  onAddSpecialPrint: (
    product: Product,
    color: HoodieColor,
    size: string,
    customMeta: {
      customNote: string;
      customPlacement: 'back' | 'front';
      customImageName?: string;
    }
  ) => void;
  onAddClassic: (product: Product, color: HoodieColor, size: string) => void;
  onInspectProduct: (product: Product, color: HoodieColor) => void;
}

export function SpecialZones({
  onAddSpecialPrint,
  onAddClassic,
  onInspectProduct,
}: SpecialZonesProps) {
  // Special Print state
  const [spColor, setSpColor] = useState<HoodieColor>('White');
  const [spPlacement, setSpPlacement] = useState<'back' | 'front'>('back');
  const [spSize, setSpSize] = useState<string>('XL');
  const [spNote, setSpNote] = useState('');
  const [spImageName, setSpImageName] = useState<string | undefined>(undefined);
  const [spPreviewUrl, setSpPreviewUrl] = useState<string | null>(null);
  const [spAdded, setSpAdded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Classic Hoodie state
  const [cwColor, setCwColor] = useState<HoodieColor>('White');
  const [cwSize, setCwSize] = useState<string>('XL');
  const [cwAdded, setCwAdded] = useState(false);

  useEffect(() => {
    return () => {
      if (spPreviewUrl) {
        URL.revokeObjectURL(spPreviewUrl);
      }
    };
  }, [spPreviewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (spPreviewUrl) URL.revokeObjectURL(spPreviewUrl);
    setSpImageName(file.name);
    setSpPreviewUrl(URL.createObjectURL(file));
  };

  const handleClearUpload = () => {
    if (spPreviewUrl) URL.revokeObjectURL(spPreviewUrl);
    setSpPreviewUrl(null);
    setSpImageName(undefined);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddSpecial = () => {
    onAddSpecialPrint(SPECIAL_PRINT_PRODUCT, spColor, spSize, {
      customNote: spNote.trim() || 'Custom design — send details via phone/email',
      customPlacement: spPlacement,
      customImageName: spImageName,
    });
    setSpAdded(true);
    window.setTimeout(() => setSpAdded(false), 1400);
  };

  const handleAddClassicClick = () => {
    onAddClassic(CLASSIC_WHITE_PRODUCT, cwColor, cwSize);
    setCwAdded(true);
    window.setTimeout(() => setCwAdded(false), 1300);
  };

  const spActiveImage = getProductImage(SPECIAL_PRINT_PRODUCT, spColor, spPlacement);
  const cwActiveImage = getProductImage(CLASSIC_WHITE_PRODUCT, cwColor, 'front');

  return (
    <>
      {/* ZONE A: Special Print — Your Design */}
      <section
        id="special-print"
        className="border-t border-black/10 bg-[#111113] text-white"
      >
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Visual Stage */}
            <div className="lg:col-span-6 space-y-3">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#1A1A1F]">
                <img
                  src={spActiveImage}
                  alt={`Special Print ${spColor} hoodie ${spPlacement} view ready for your custom design`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />

                {/* Optional live uploaded artwork preview badge */}
                {spPreviewUrl && (
                  <div className="absolute inset-x-0 bottom-5 flex justify-center px-5">
                    <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-[#111113]/92 p-2.5 pr-3.5 backdrop-blur-md shadow-xl">
                      <img
                        src={spPreviewUrl}
                        alt="Uploaded design preview"
                        className="h-12 w-12 rounded-lg object-cover bg-white"
                      />
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#F472B6]">
                          Your Design Preview
                        </div>
                        <div className="max-w-[180px] truncate text-xs font-semibold text-white">
                          {spImageName}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearUpload}
                        aria-label="Remove uploaded design"
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-[#E11D74] transition-colors cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="absolute top-4 left-4 rounded-md bg-[#111113]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F472B6] border border-white/10">
                  {spColor} · {spPlacement === 'back' ? 'Back Print View' : 'Front Print View'}
                </div>
              </div>
            </div>

            {/* Customizer Form */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-2">
                <div className="text-xs font-bold tracking-[0.16em] uppercase text-[#F472B6]">
                  Special Print Zone · Custom Order
                </div>
                <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.05] text-white">
                  Special Print — Your Design
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-zinc-400">
                  Put your own graphic, name, quote, or artwork on our 500gsm white or black
                  hoodie. Describe what you want printed or attach a reference photo.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 border-y border-white/10 py-4">
                <div className="flex items-baseline gap-1.5">
                  <span className="tabular-nums font-display text-4xl font-extrabold text-white">
                    {SPECIAL_PRINT_PRODUCT.price.toLocaleString()}
                  </span>
                  <span className="text-sm font-bold text-zinc-400">EGP</span>
                </div>
                {SPECIAL_PRINT_PRODUCT.originalPrice && (
                  <ScribbledPrice value={SPECIAL_PRINT_PRODUCT.originalPrice} dark size="lg" />
                )}
                <span className="text-xs font-semibold text-[#F472B6]">
                  Custom print included
                </span>
              </div>

              {/* Color + Placement Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Hoodie Color
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['White', 'Black'] as HoodieColor[]).map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSpColor(color)}
                        className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                          spColor === color
                            ? 'bg-white text-[#111113]'
                            : 'border border-white/15 bg-white/5 text-zinc-300 hover:border-white/40 hover:text-white'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-2.5 w-2.5 rounded-full border ${
                            color === 'White'
                              ? 'bg-white border-black/30'
                              : 'bg-black border-white/60'
                          }`}
                        />
                        <span>{color}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Print Placement
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['back', 'front'] as const).map((side) => (
                      <button
                        key={side}
                        type="button"
                        onClick={() => setSpPlacement(side)}
                        className={`rounded-lg py-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                          spPlacement === side
                            ? 'bg-[#E11D74] text-white'
                            : 'border border-white/15 bg-white/5 text-zinc-300 hover:border-white/40 hover:text-white'
                        }`}
                      >
                        {side === 'back' ? 'Back' : 'Front'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Design Note + Reference Upload */}
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="special-print-note"
                    className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5"
                  >
                    Describe Your Design or Text
                  </label>
                  <textarea
                    id="special-print-note"
                    rows={3}
                    maxLength={280}
                    value={spNote}
                    onChange={(e) => setSpNote(e.target.value)}
                    placeholder='Example: My name "OMAR" in Gothic letters on the back, or a custom wolf illustration...'
                    className="w-full rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#E11D74] focus:outline-none resize-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="special-print-file"
                  />
                  <label
                    htmlFor="special-print-file"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-bold text-white hover:border-[#F472B6] hover:text-[#F472B6] transition-colors cursor-pointer"
                  >
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>{spImageName ? 'Change Design Image' : 'Attach Design Image'}</span>
                  </label>
                  {spImageName && (
                    <span className="max-w-[200px] truncate text-xs text-zinc-400">
                      {spImageName}
                    </span>
                  )}
                </div>
              </div>

              {/* Size Selector */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Size
                </div>
                <div className="grid grid-cols-3 gap-2.5 max-w-sm">
                  {SPECIAL_PRINT_PRODUCT.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSpSize(size)}
                      className={`rounded-lg py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                        spSize === size
                          ? 'bg-white text-[#111113]'
                          : 'border border-white/15 bg-white/5 text-zinc-300 hover:border-white/40 hover:text-white'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddSpecial}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-lg py-3.5 text-xs font-bold tracking-wider uppercase text-white transition-colors cursor-pointer ${
                  spAdded ? 'bg-emerald-600' : 'bg-[#E11D74] hover:bg-[#BE185D]'
                }`}
              >
                {spAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Added {spColor} Custom ({spSize})</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add {spColor} Your Design Hoodie — 800 EGP</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ZONE B: Classic Hoodie (White & Black, 750 EGP with scribbled-out 900) */}
      <section
        id="classic-white"
        className="border-t border-black/10 bg-[#F5F4F0]"
      >
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Details & Pricing */}
            <div className="lg:col-span-6 space-y-6 order-2 lg:order-1">
              <div className="space-y-2">
                <div className="text-xs font-bold tracking-[0.16em] uppercase text-[#E11D74]">
                  Classic Zone · White &amp; Black Blanks
                </div>
                <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.05] text-[#111113]">
                  Classic Hoodie
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-[#52525B]">
                  No loud print, no clutter—just our heavyweight 500gsm blank hoodie in optic
                  white or jet black with a double-lined hood, dropped shoulders, and deep
                  kangaroo pocket.
                </p>
              </div>

              {/* 750 EGP Price next to bold black scribbled-out 900 */}
              <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-black/10 bg-white px-6 py-5">
                <div className="flex items-baseline gap-1.5">
                  <span className="tabular-nums font-display text-4xl sm:text-5xl font-extrabold text-[#111113]">
                    750
                  </span>
                  <span className="text-sm font-bold text-[#52525B]">EGP</span>
                </div>

                <ScribbledPrice value={CLASSIC_WHITE_PRODUCT.originalPrice ?? 900} size="lg" />

                <span className="text-xs font-bold uppercase tracking-wider text-[#E11D74]">
                  Classic Price
                </span>
              </div>

              {/* Color Selector */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#52525B]">
                  Color
                </div>
                <div className="grid grid-cols-2 gap-2.5 max-w-xs">
                  {(['White', 'Black'] as HoodieColor[]).map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setCwColor(color)}
                      className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                        cwColor === color
                          ? 'bg-[#111113] text-white'
                          : 'border border-black/15 bg-white text-[#111113] hover:border-[#111113]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-3 w-3 rounded-full border ${
                          color === 'White'
                            ? 'bg-white border-black/30'
                            : 'bg-black border-white/60'
                        }`}
                      />
                      <span>{color}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selector */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#52525B]">
                  Size
                </div>
                <div className="grid grid-cols-3 gap-2.5 max-w-sm">
                  {CLASSIC_WHITE_PRODUCT.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setCwSize(size)}
                      className={`rounded-lg py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                        cwSize === size
                          ? 'bg-[#111113] text-white'
                          : 'border border-black/15 bg-white text-[#111113] hover:border-[#111113]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleAddClassicClick}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg px-7 py-3.5 text-xs font-bold tracking-wider uppercase text-white transition-colors cursor-pointer ${
                    cwAdded ? 'bg-emerald-600' : 'bg-[#111113] hover:bg-[#E11D74]'
                  }`}
                >
                  {cwAdded ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Added {cwColor} ({cwSize})</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add Classic {cwColor} — 750 EGP</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onInspectProduct(CLASSIC_WHITE_PRODUCT, cwColor)}
                  className="rounded-lg border border-black/15 bg-white px-5 py-3.5 text-xs font-bold tracking-wider uppercase text-[#111113] hover:border-[#111113] transition-colors cursor-pointer"
                >
                  Details
                </button>
              </div>
            </div>

            {/* Blank Classic Hoodie Image */}
            <div className="lg:col-span-6 order-1 lg:order-2">
              <button
                type="button"
                onClick={() => onInspectProduct(CLASSIC_WHITE_PRODUCT, cwColor)}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl border border-black/10 bg-[#111113] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D74]"
              >
                <img
                  src={cwActiveImage}
                  alt={`Classic blank heavyweight hoodie in ${cwColor}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute top-4 left-4 rounded-md bg-white/92 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#111113]">
                  {cwColor} · Blank
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
