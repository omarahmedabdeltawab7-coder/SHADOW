import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CartItem, getProductImage, OrderRecord, SavedLocation } from '../data/catalog';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  lastOrder: OrderRecord | null;
  savedLocation: SavedLocation | null;
  onOpenLocationSettings: () => void;
  onSaveLocation: (location: SavedLocation) => void;
  onClose: () => void;
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  onOrderConfirmed: (order: OrderRecord) => void;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export function CartDrawer({
  isOpen,
  items,
  lastOrder,
  savedLocation,
  onOpenLocationSettings,
  onSaveLocation,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderConfirmed,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');

  // Checkout form fields
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [saveAsDefault, setSaveAsDefault] = useState(true);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  // Sync saved location into checkout fields whenever savedLocation updates
  useEffect(() => {
    if (!savedLocation) return;
    setAddress(savedLocation.address || '');
    setApartment(savedLocation.apartment || '');
    setLandmark(savedLocation.landmark || '');
    setCity(savedLocation.city || '');
    if (savedLocation.phone && !phone) {
      setPhone(savedLocation.phone);
    }
  }, [savedLocation]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && items.length > 0 && step === 'confirmed') {
      setStep('bag');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const total = subtotal;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim().slice(0, 100);
    const cleanEmail = email.trim().slice(0, 120);
    const cleanPhone = phone.trim().slice(0, 30);
    const cleanAddress = address.trim().slice(0, 200);
    const cleanApartment = apartment.trim().slice(0, 60);
    const cleanLandmark = landmark.trim().slice(0, 120);
    const cleanCity = city.trim().slice(0, 80);

    if (
      !cleanName ||
      cleanPhone.length < 6 ||
      cleanAddress.length < 3 ||
      !cleanCity
    ) {
      setFormError('Please enter your name, phone number, street address, and city.');
      return;
    }
    if (cleanEmail && !cleanEmail.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          address: cleanAddress,
          apartment: cleanApartment,
          landmark: cleanLandmark,
          city: cleanCity,
          items: items.map((item) => ({
            productId: item.product.id,
            color: item.color ?? 'White',
            size: item.size,
            quantity: item.quantity,
            ...(item.customNote ? { customNote: item.customNote } : {}),
            ...(item.customPlacement ? { customPlacement: item.customPlacement } : {}),
            ...(item.customImageName ? { customImageName: item.customImageName } : {}),
          })),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.order) {
        setFormError(data?.error || 'Could not place your order. Please try again.');
        return;
      }

      if (saveAsDefault) {
        onSaveLocation({
          label: savedLocation?.label || 'Home',
          city: cleanCity,
          address: cleanAddress,
          apartment: cleanApartment,
          landmark: cleanLandmark,
          phone: cleanPhone,
          coordinates: savedLocation?.coordinates ?? null,
        });
      }

      const savedOrder = data.order as OrderRecord;
      setConfirmedOrder(savedOrder);
      onOrderConfirmed(savedOrder);
      onClearCart();
      setStep('confirmed');
    } catch {
      setFormError('Connection error. Please check your internet and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const receiptOrder = confirmedOrder ?? lastOrder;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={onClose}
    >
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="flex h-full w-full max-w-md flex-col bg-white text-[#111113] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Return to bag"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-[#52525B] hover:text-[#111113] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <h2 className="font-display text-2xl font-extrabold text-[#111113]">
              {step === 'bag' && 'Your Bag'}
              {step === 'checkout' && 'Checkout'}
              {step === 'confirmed' && 'Drop Secured'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 text-[#52525B] hover:bg-[#111113] hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* STEP 1: BAG REVIEW */}
        {step === 'bag' && (
          <>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="h-9 w-9 text-[#52525B]/50" aria-hidden="true" />
                  <p className="mt-4 font-display text-2xl font-bold text-[#111113]">
                    Your bag is empty
                  </p>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#52525B]">
                    Pick a white hoodie, customize a Special Print, or grab the Classic White hoodie.
                  </p>
                  {lastOrder && (
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmedOrder(lastOrder);
                        setStep('confirmed');
                      }}
                      className="mt-6 rounded-lg border border-black/15 px-4 py-2 text-xs font-bold text-[#E11D74] hover:border-[#E11D74] transition-colors cursor-pointer"
                    >
                      View Last Receipt ({lastOrder.orderNumber})
                    </button>
                  )}
                </div>
              ) : (
                <ul className="divide-y divide-black/10">
                  {items.map((item) => (
                    <li key={item.id} className="flex gap-4 py-5 first:pt-0">
                      <div
                        className={`h-24 w-20 shrink-0 overflow-hidden rounded-lg ${
                          item.product.imageFit === 'contain'
                            ? 'bg-[#FAF9F6] border border-black/10'
                            : 'bg-[#111113]'
                        }`}
                      >
                        <img
                          src={getProductImage(
                            item.product,
                            item.color ?? 'White',
                            item.customPlacement ?? 'back'
                          )}
                          alt={`${item.product.name} in ${item.color ?? 'White'}`}
                          referrerPolicy="no-referrer"
                          className={`h-full w-full object-cover ${item.product.imageFocus ?? 'object-center'}`}
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="font-display text-base font-bold leading-snug text-[#111113] truncate">
                              {item.product.name}
                            </h3>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#52525B]">
                              <span className="font-semibold text-[#111113]">
                                {item.color ?? 'White'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>Size {item.size}</span>
                              {item.customPlacement && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="capitalize font-semibold text-[#E11D74]">
                                    {item.customPlacement} Print
                                  </span>
                                </>
                              )}
                            </div>
                            {item.customNote && (
                              <p className="mt-1 text-[11px] leading-snug text-[#52525B] line-clamp-2">
                                Design: {item.customNote}
                              </p>
                            )}
                            {item.customImageName && (
                              <p className="mt-0.5 text-[11px] font-medium text-[#111113] truncate">
                                File: {item.customImageName}
                              </p>
                            )}
                          </div>
                          <span className="tabular-nums text-sm font-bold text-[#111113] shrink-0">
                            {(item.product.price * item.quantity).toLocaleString()} EGP
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center rounded-lg border border-black/15 bg-[#F5F4F0]">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.product.name}`}
                              onClick={() => onUpdateQuantity(item.id, -1)}
                              className="flex h-7 w-7 items-center justify-center text-[#52525B] hover:text-[#111113] cursor-pointer"
                            >
                              <Minus className="h-3 w-3" aria-hidden="true" />
                            </button>
                            <span className="tabular-nums w-7 text-center text-xs font-bold text-[#111113]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.product.name}`}
                              onClick={() => onUpdateQuantity(item.id, 1)}
                              className="flex h-7 w-7 items-center justify-center text-[#52525B] hover:text-[#111113] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={`Remove ${item.product.name}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#52525B] hover:text-[#E11D74] transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-black/10 bg-[#F5F4F0] px-6 py-5 space-y-4">
                <div className="flex justify-between text-sm font-bold text-[#111113]">
                  <span>Total</span>
                  <span className="tabular-nums text-lg font-extrabold text-[#111113]">
                    {total.toLocaleString()} EGP
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full rounded-lg bg-[#E11D74] py-3.5 text-xs font-bold tracking-wider uppercase text-white hover:bg-[#BE185D] transition-colors cursor-pointer"
                >
                  Checkout Now
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP 2: CHECKOUT FORM */}
        {step === 'checkout' && (
          <form onSubmit={handlePlaceOrder} className="flex flex-1 flex-col overflow-y-auto">
            <div className="flex-1 space-y-5 px-6 py-6">
              {/* Saved Location Quick Bar */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-black/10 bg-[#F5F4F0] px-4 py-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <MapPin className="h-4 w-4 text-[#E11D74] mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0 text-xs">
                    <div className="font-bold text-[#111113]">
                      {savedLocation ? `${savedLocation.label} · ${savedLocation.city}` : 'No saved location'}
                    </div>
                    <div className="text-[#52525B] truncate">
                      {savedLocation
                        ? savedLocation.address
                        : 'Set your default delivery address anytime.'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenLocationSettings}
                  className="rounded-lg bg-white border border-black/15 px-3 py-1.5 text-[11px] font-bold text-[#111113] hover:border-[#E11D74] hover:text-[#E11D74] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {savedLocation ? 'Edit' : 'Set'}
                </button>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#E11D74]">
                  Contact Info
                </div>
                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-semibold text-[#52525B] mb-1">
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    maxLength={100}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Omar Ahmed"
                    className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs font-semibold text-[#52525B] mb-1">
                      Phone Number
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      minLength={6}
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01012345678"
                      className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-email" className="block text-xs font-semibold text-[#52525B] mb-1">
                      Email (optional)
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 border-t border-black/10 pt-5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#E11D74]">
                  Delivery Address
                </div>
                <div>
                  <label htmlFor="checkout-address" className="block text-xs font-semibold text-[#52525B] mb-1">
                    Street Address &amp; Building
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    required
                    minLength={3}
                    maxLength={200}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="14 El-Gezira St, Building 6"
                    className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="checkout-city" className="block text-xs font-semibold text-[#52525B] mb-1">
                      City / Governorate
                    </label>
                    <input
                      id="checkout-city"
                      type="text"
                      required
                      maxLength={80}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Cairo"
                      className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-apartment" className="block text-xs font-semibold text-[#52525B] mb-1">
                      Floor / Apt
                    </label>
                    <input
                      id="checkout-apartment"
                      type="text"
                      maxLength={60}
                      value={apartment}
                      onChange={(e) => setApartment(e.target.value)}
                      placeholder="Floor 3, Apt 12"
                      className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="checkout-landmark" className="block text-xs font-semibold text-[#52525B] mb-1">
                    Landmark (optional)
                  </label>
                  <input
                    id="checkout-landmark"
                    type="text"
                    maxLength={120}
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Next to Metro station"
                    className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-[#52525B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveAsDefault}
                    onChange={(e) => setSaveAsDefault(e.target.checked)}
                    className="h-4 w-4 accent-[#E11D74] rounded"
                  />
                  <span>Save this address in Location Settings</span>
                </label>
              </div>

              {formError && <p className="text-xs font-medium text-rose-600">{formError}</p>}
            </div>

            <div className="border-t border-black/10 bg-[#F5F4F0] px-6 py-5 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#52525B]">Total Due</span>
                <span className="tabular-nums text-xl font-extrabold text-[#111113]">
                  {total.toLocaleString()} EGP
                </span>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-lg bg-[#E11D74] py-3.5 text-xs font-bold tracking-wider uppercase text-white hover:bg-[#BE185D] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: ORDER CONFIRMED RECEIPT */}
        {step === 'confirmed' && receiptOrder && (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-8">
            <div className="space-y-6">
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-xl border border-[#E11D74]/30 bg-[#E11D74]/5 p-5"
              >
                <div className="flex items-center gap-2 text-[#E11D74]">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-bold tracking-wider uppercase">
                    Order Confirmed
                  </span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-extrabold text-[#111113]">
                  {receiptOrder.orderNumber} — Sent to SHADOW
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
                  Order placed {receiptOrder.placedAt}. This copy is your personal receipt — we will contact you shortly to confirm delivery.
                </p>
              </motion.div>

              <div className="space-y-1.5 border-t border-black/10 pt-5 text-xs">
                <div className="font-bold text-[#111113]">Delivering To</div>
                <p className="text-[#52525B]">
                  {receiptOrder.customerName} · {receiptOrder.phone}
                </p>
                <p className="text-[#52525B]">
                  {[
                    receiptOrder.address,
                    receiptOrder.apartment,
                    receiptOrder.city,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                {receiptOrder.landmark && (
                  <p className="text-[#52525B]">Landmark: {receiptOrder.landmark}</p>
                )}
              </div>

              <div className="space-y-3 border-t border-black/10 pt-5">
                <div className="text-xs font-bold text-[#111113]">Items</div>
                <ul className="space-y-2 text-xs">
                  {receiptOrder.items.map((item) => (
                    <li key={item.id} className="space-y-0.5">
                      <div className="flex justify-between gap-3 text-[#52525B]">
                        <span className="truncate">
                          {item.quantity} × {item.name} ({item.color ?? 'White'}, {item.size})
                        </span>
                        <span className="tabular-nums font-semibold text-[#111113] shrink-0">
                          {(item.unitPrice * item.quantity).toLocaleString()} EGP
                        </span>
                      </div>
                      {item.customNote && (
                        <div className="text-[11px] text-[#E11D74]">
                          Custom ({item.customPlacement ?? 'back'}): {item.customNote}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                <div className="flex justify-between border-t border-black/10 pt-3 text-sm font-bold text-[#111113]">
                  <span>Total Due</span>
                  <span className="tabular-nums text-[#E11D74]">
                    {receiptOrder.total.toLocaleString()} EGP
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setStep('bag');
                onClose();
              }}
              className="mt-8 w-full rounded-lg bg-[#111113] py-3.5 text-xs font-bold tracking-wider uppercase text-white hover:bg-[#E11D74] transition-colors cursor-pointer"
            >
              Keep Shopping
            </button>
          </div>
        )}
      </motion.aside>
    </div>
  );
}
