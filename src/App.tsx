import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { AtelierSection } from './components/AtelierSection';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Hero } from './components/Hero';
import { LocationSettingsModal } from './components/LocationSettingsModal';
import { Navbar } from './components/Navbar';
import { OwnerOrdersModal } from './components/OwnerOrdersModal';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { SpecialZones } from './components/SpecialZones';
import {
  ALL_PRODUCTS,
  CartItem,
  HoodieColor,
  OrderRecord,
  OrderStatus,
  Product,
  PRODUCTS,
  SavedLocation,
} from './data/catalog';

const CART_STORAGE_KEY = 'shadow_hoodies_cart_v4';
const LAST_ORDER_STORAGE_KEY = 'shadow_hoodies_order_v5';
const LOCATION_STORAGE_KEY = 'shadow_location_v1';

function playOrderChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.08, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.28);
    });
  } catch {
    // Ignore audio context restriction errors
  }
}

function Storefront() {
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [inspectedColor, setInspectedColor] = useState<HoodieColor>('White');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Owner session token kept strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersError, setOrdersError] = useState('');
  const [latestAlertOrder, setLatestAlertOrder] = useState<OrderRecord | null>(null);
  const knownOrderIdsRef = useRef<Set<string> | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as CartItem[];
      return parsed
        .map((item) => {
          const latest = ALL_PRODUCTS.find((p) => p.id === item.product.id);
          if (!latest) return null;
          const validSize = latest.sizes.includes(item.size)
            ? item.size
            : latest.sizes[0];
          const validColor: HoodieColor = item.color === 'Black' ? 'Black' : 'White';
          return { ...item, product: latest, color: validColor, size: validSize };
        })
        .filter((item): item is CartItem => item !== null);
    } catch {
      return [];
    }
  });

  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(() => {
    try {
      const saved = localStorage.getItem(LAST_ORDER_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord) : null;
    } catch {
      return null;
    }
  });

  const [savedLocation, setSavedLocation] = useState<SavedLocation | null>(() => {
    try {
      const saved = localStorage.getItem(LOCATION_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as SavedLocation) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage write errors
    }
  }, [cartItems]);

  useEffect(() => {
    if (!lastOrder) return;
    try {
      localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(lastOrder));
    } catch {
      // Ignore storage write errors
    }
  }, [lastOrder]);

  useEffect(() => {
    try {
      if (savedLocation) {
        localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(savedLocation));
      } else {
        localStorage.removeItem(LOCATION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage write errors
    }
  }, [savedLocation]);

  const fetchServerOrders = useCallback(
    async (token: string) => {
      try {
        const res = await fetch('/api/orders', {
          cache: 'no-store',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          setAdminToken(null);
          setOrders([]);
          setOrdersError('');
          knownOrderIdsRef.current = null;
          return;
        }
        if (!res.ok) {
          setOrdersError('Could not load orders from the server. Tap Refresh to try again.');
          return;
        }
        const data = await res.json().catch(() => ({}));
        const nextOrders = Array.isArray(data?.orders) ? (data.orders as OrderRecord[]) : [];
        setOrdersError('');
        setOrders(nextOrders);

        if (knownOrderIdsRef.current === null) {
          knownOrderIdsRef.current = new Set(nextOrders.map((o) => o.id));
        } else {
          const brandNew = nextOrders.find((o) => !knownOrderIdsRef.current?.has(o.id));
          nextOrders.forEach((o) => knownOrderIdsRef.current?.add(o.id));
          if (brandNew) {
            setLatestAlertOrder(brandNew);
            if (soundEnabled) {
              playOrderChime();
            }
            if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
              new Notification(`New SHADOW Order ${brandNew.orderNumber}`, {
                body: `${brandNew.customerName} ordered ${brandNew.total.toLocaleString()} EGP`,
              });
            }
          }
        }
      } catch {
        setOrdersError('Connection issue while loading orders. Tap Refresh to try again.');
      }
    },
    [soundEnabled]
  );

  // Poll server orders when owner is unlocked so orders from other phones appear live
  useEffect(() => {
    if (!adminToken) return;
    fetchServerOrders(adminToken);
    const interval = window.setInterval(() => {
      fetchServerOrders(adminToken);
    }, isOrdersModalOpen ? 4000 : 10000);
    return () => window.clearInterval(interval);
  }, [adminToken, isOrdersModalOpen, fetchServerOrders]);

  const handleAddToBag = (
    product: Product,
    color: HoodieColor,
    size: string,
    quantity = 1,
    customMeta?: {
      customNote: string;
      customPlacement: 'back' | 'front';
      customImageName?: string;
    }
  ) => {
    const itemId = customMeta
      ? `${product.id}-${color}-${size}-${customMeta.customPlacement}-${Date.now()}`
      : `${product.id}-${color}-${size}`;

    setCartItems((prev) => {
      if (!customMeta) {
        const existing = prev.find((item) => item.id === itemId);
        if (existing) {
          return prev.map((item) =>
            item.id === itemId ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
      }
      return [
        ...prev,
        {
          id: itemId,
          product,
          color,
          size,
          quantity,
          ...(customMeta
            ? {
                customNote: customMeta.customNote,
                customPlacement: customMeta.customPlacement,
                customImageName: customMeta.customImageName,
              }
            : {}),
        },
      ];
    });
  };

  const handleUpdateQuantity = (itemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === itemId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleOrderConfirmed = (order: OrderRecord) => {
    setLastOrder(order);
    if (adminToken) {
      fetchServerOrders(adminToken);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    if (!adminToken) return;
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await fetchServerOrders(adminToken);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      await fetchServerOrders(adminToken);
    }
  };

  const handleSignOut = async () => {
    if (adminToken) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken(null);
    setOrders([]);
    setOrdersError('');
    setLatestAlertOrder(null);
    knownOrderIdsRef.current = null;
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const scrollToHoodies = () => {
    const el = document.getElementById('collection');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#111113] flex flex-col">
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* New Order Alert Banner (strictly visible when owner is unlocked) */}
      {latestAlertOrder && adminToken && (
        <div className="border-b border-[#E11D74]/30 bg-[#111113] text-white px-6 py-3">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs">
              <Bell className="h-4 w-4 text-[#F472B6] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#F472B6]">
                  New Order {latestAlertOrder.orderNumber}:
                </strong>{' '}
                {latestAlertOrder.customerName} ({latestAlertOrder.phone}) —{' '}
                <strong className="tabular-nums">
                  {latestAlertOrder.total.toLocaleString()} EGP
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setLatestAlertOrder(null);
                  setIsOrdersModalOpen(true);
                }}
                className="rounded-md bg-[#E11D74] px-3 py-1 text-xs font-bold text-white hover:bg-[#BE185D] transition-colors cursor-pointer"
              >
                View Order
              </button>
              <button
                type="button"
                aria-label="Dismiss new order alert"
                onClick={() => setLatestAlertOrder(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        <Hero
          hoodies={PRODUCTS}
          savedLocation={savedLocation}
          onExplore={scrollToHoodies}
          onInspectProduct={(p, color) => {
            setInspectedColor(color);
            setInspectedProduct(p);
          }}
          onQuickAdd={(p, color, size) => handleAddToBag(p, color, size, 1)}
          onOpenLocationSettings={() => setIsLocationModalOpen(true)}
          onOpenOwnerOrders={() => setIsOrdersModalOpen(true)}
        />

        {/* White & Black Hoodies 3-Column Showcase */}
        <section id="collection" className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
          <div className="flex flex-col gap-3 border-b border-black/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <div className="text-xs font-bold tracking-[0.14em] uppercase text-[#E11D74]">
                Drop 01 · White &amp; Black
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111113]">
                The Three Editions
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#52525B]">
              Pick White or Black in L, XL, or XXL and add any heavyweight hoodie straight to your bag.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {PRODUCTS.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onInspect={(p, color) => {
                  setInspectedColor(color);
                  setInspectedProduct(p);
                }}
                onAddToBag={(p, color, size) => handleAddToBag(p, color, size, 1)}
              />
            ))}
          </div>
        </section>

        {/* Special Print — Your Design & Classic Hoodie (White & Black) */}
        <SpecialZones
          onAddSpecialPrint={(product, color, size, customMeta) =>
            handleAddToBag(product, color, size, 1, customMeta)
          }
          onAddClassic={(product, color, size) => handleAddToBag(product, color, size, 1)}
          onInspectProduct={(p, color) => {
            setInspectedColor(color);
            setInspectedProduct(p);
          }}
        />

        <AtelierSection
          lastOrder={lastOrder}
          savedLocation={savedLocation}
          onOpenReceipt={() => setIsCartOpen(true)}
          onOpenLocationSettings={() => setIsLocationModalOpen(true)}
        />
      </main>

      <ProductModal
        product={inspectedProduct}
        initialColor={inspectedColor}
        onClose={() => setInspectedProduct(null)}
        onAddToBag={(p, color, size, qty) => {
          handleAddToBag(p, color, size, qty);
        }}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        lastOrder={lastOrder}
        savedLocation={savedLocation}
        onOpenLocationSettings={() => setIsLocationModalOpen(true)}
        onSaveLocation={(loc) => setSavedLocation(loc)}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onOrderConfirmed={handleOrderConfirmed}
      />

      <OwnerOrdersModal
        isOpen={isOrdersModalOpen}
        adminToken={adminToken}
        orders={orders}
        ordersError={ordersError}
        soundEnabled={soundEnabled}
        onAuthenticated={(token) => {
          knownOrderIdsRef.current = null;
          setOrdersError('');
          setAdminToken(token);
        }}
        onSignOut={handleSignOut}
        onRefresh={async () => {
          if (adminToken) await fetchServerOrders(adminToken);
        }}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onUpdateStatus={handleUpdateOrderStatus}
        onDeleteOrder={handleDeleteOrder}
        onClose={() => setIsOrdersModalOpen(false)}
      />

      <LocationSettingsModal
        isOpen={isLocationModalOpen}
        savedLocation={savedLocation}
        onSave={(loc) => setSavedLocation(loc)}
        onClear={() => setSavedLocation(null)}
        onClose={() => setIsLocationModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Storefront />
    </ErrorBoundary>
  );
}
