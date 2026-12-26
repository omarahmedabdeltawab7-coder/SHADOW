import { MapPin } from 'lucide-react';
import { OrderRecord, SavedLocation } from '../data/catalog';
import { ShadowLogo } from './ShadowLogo';

interface AtelierSectionProps {
  lastOrder: OrderRecord | null;
  savedLocation: SavedLocation | null;
  onOpenReceipt: () => void;
  onOpenLocationSettings: () => void;
}

export function AtelierSection({
  lastOrder,
  savedLocation,
  onOpenReceipt,
  onOpenLocationSettings,
}: AtelierSectionProps) {
  return (
    <footer className="border-t border-black/10 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#52525B]">
          <ShadowLogo className="h-7 w-auto text-[#111113]" />
          <span aria-hidden="true">·</span>
          <span>500gsm Heavyweight Streetwear</span>
          <span aria-hidden="true">·</span>
          <span>© {new Date().getFullYear()} SHADOW</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#52525B]">
          <button
            type="button"
            onClick={onOpenLocationSettings}
            className="inline-flex items-center gap-1.5 font-bold text-[#111113] underline underline-offset-4 hover:text-[#E11D74] transition-colors cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5 text-[#E11D74]" aria-hidden="true" />
            <span>
              {savedLocation ? `Location: ${savedLocation.city}` : 'Location Settings'}
            </span>
          </button>
          {lastOrder && (
            <button
              type="button"
              onClick={onOpenReceipt}
              className="font-bold text-[#E11D74] underline underline-offset-4 hover:text-[#111113] transition-colors cursor-pointer"
            >
              Order {lastOrder.orderNumber} Receipt
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
