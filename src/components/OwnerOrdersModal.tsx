import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Download,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { OrderRecord, OrderStatus } from '../data/catalog';

interface OwnerOrdersModalProps {
  isOpen: boolean;
  adminToken: string | null;
  orders: OrderRecord[];
  ordersError?: string;
  soundEnabled: boolean;
  onAuthenticated: (token: string) => void;
  onSignOut: () => void;
  onRefresh: () => Promise<void>;
  onToggleSound: () => void;
  onUpdateStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
  onClose: () => void;
}

const STATUS_FILTERS: Array<OrderStatus | 'all'> = [
  'all',
  'new',
  'packed',
  'shipped',
  'delivered',
];

const STATUS_STYLES: Record<OrderStatus, string> = {
  new: 'bg-[#E11D74] text-white',
  packed: 'bg-amber-500 text-white',
  shipped: 'bg-sky-600 text-white',
  delivered: 'bg-emerald-600 text-white',
};

export function OwnerOrdersModal({
  isOpen,
  adminToken,
  orders,
  ordersError,
  soundEnabled,
  onAuthenticated,
  onSignOut,
  onRefresh,
  onToggleSound,
  onUpdateStatus,
  onDeleteOrder,
  onClose,
}: OwnerOrdersModalProps) {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Check whether owner password needs first-run setup
  useEffect(() => {
    if (!isOpen || adminToken) return;
    let cancelled = false;
    setAuthError('');
    setNeedsSetup(null);
    fetch('/api/admin/status', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setNeedsSetup(Boolean(data?.needsSetup));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNeedsSetup(false);
          setAuthError('Could not connect to server.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, adminToken]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (o.total || 0), 0),
    [orders]
  );

  const newOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'new').length,
    [orders]
  );

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pwd = passwordInput;
    if (pwd.length < 4) {
      setAuthError('Password must be at least 4 characters.');
      return;
    }
    if (needsSetup && pwd !== confirmInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthBusy(true);
    setAuthError('');
    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.token) {
        setAuthError(data?.error || 'Could not unlock orders.');
        return;
      }
      setPasswordInput('');
      setConfirmInput('');
      setNeedsSetup(false);
      onAuthenticated(data.token as string);
    } catch {
      setAuthError('Connection error. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusClick = async (orderId: string, nextStatus: OrderStatus) => {
    setBusyId(orderId);
    try {
      await onUpdateStatus(orderId, nextStatus);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteClick = async (orderId: string) => {
    setBusyId(orderId);
    try {
      await onDeleteOrder(orderId);
    } finally {
      setBusyId(null);
    }
  };

  const handleEnableBrowserNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
    } catch {
      // Ignore unsupported permission errors
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Order Number',
      'Status',
      'Placed At',
      'Customer Name',
      'Phone',
      'Email',
      'Address',
      'Apartment',
      'Landmark',
      'City',
      'Items',
      'Total (EGP)',
    ];
    const rows = orders.map((o) => [
      o.orderNumber,
      o.status,
      o.placedAt,
      o.customerName,
      o.phone,
      o.email,
      o.address,
      o.apartment ?? '',
      o.landmark ?? '',
      o.city,
      o.items
        .map((i) => {
          const customPart = i.customNote
            ? ` [${i.customPlacement ?? 'back'}: ${i.customNote}${i.customImageName ? ` | file: ${i.customImageName}` : ''}]`
            : '';
          return `${i.quantity}x ${i.name} (${i.color ?? 'White'}, ${i.size})${customPart}`;
        })
        .join('; '),
      String(o.total),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `shadow-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Owner Orders Inbox"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex w-full max-w-5xl max-h-[90vh] flex-col rounded-2xl border border-black/15 bg-[#F5F4F0] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-black/10 bg-white px-6 py-5">
          <div>
            <div className="text-xs font-bold tracking-wider uppercase text-[#E11D74]">
              Private Owner Feed
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[#111113]">
              Orders Inbox
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {adminToken && (
              <>
                <button
                  type="button"
                  onClick={handleManualRefresh}
                  disabled={refreshing}
                  aria-label="Refresh orders"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3 py-2 text-xs font-bold text-[#111113] hover:border-[#111113] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3 py-2 text-xs font-bold text-[#52525B] hover:border-[#E11D74] hover:text-[#E11D74] transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Lock</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close orders inbox"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 bg-white text-[#111113] hover:bg-[#111113] hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {!adminToken ? (
            needsSetup === null ? (
              <div className="py-16 text-center text-sm text-[#52525B]">
                Checking access...
              </div>
            ) : (
              <form
                onSubmit={handleAuthSubmit}
                className="mx-auto max-w-sm rounded-2xl border border-black/10 bg-white p-7 space-y-5"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E11D74]/10 text-[#E11D74]">
                  <Lock className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="text-center space-y-1.5">
                  <h3 className="font-display text-2xl font-extrabold text-[#111113]">
                    {needsSetup ? 'Set Owner Password' : 'Owner Access Only'}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#52525B]">
                    {needsSetup
                      ? 'Create your private password to lock this inbox. Only you will be able to view orders from all devices.'
                      : 'Enter your private password to view customer orders.'}
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="owner-password"
                      className="block text-xs font-semibold text-[#52525B] mb-1"
                    >
                      {needsSetup ? 'New Password' : 'Password'}
                    </label>
                    <input
                      id="owner-password"
                      type="password"
                      required
                      autoComplete={needsSetup ? 'new-password' : 'current-password'}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter password"
                      className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {needsSetup && (
                    <div>
                      <label
                        htmlFor="owner-password-confirm"
                        className="block text-xs font-semibold text-[#52525B] mb-1"
                      >
                        Confirm Password
                      </label>
                      <input
                        id="owner-password-confirm"
                        type="password"
                        required
                        autoComplete="new-password"
                        value={confirmInput}
                        onChange={(e) => setConfirmInput(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {authError && <p className="text-xs font-medium text-rose-600">{authError}</p>}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-lg bg-[#111113] py-3 text-xs font-bold tracking-wider uppercase text-white hover:bg-[#E11D74] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {authBusy
                    ? 'Unlocking...'
                    : needsSetup
                      ? 'Save Password & Open'
                      : 'Unlock Orders'}
                </button>
              </form>
            )
          ) : (
            <div className="space-y-6">
              {/* Alert Controls + KPI Summary */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <div className="rounded-xl border border-black/10 bg-white p-4">
                  <div className="text-xs font-semibold text-[#52525B]">Total Orders</div>
                  <div className="mt-1 tabular-nums font-display text-2xl font-extrabold text-[#111113]">
                    {orders.length}
                  </div>
                </div>
                <div className="rounded-xl border border-black/10 bg-white p-4">
                  <div className="text-xs font-semibold text-[#52525B]">New / Unpacked</div>
                  <div className="mt-1 tabular-nums font-display text-2xl font-extrabold text-[#E11D74]">
                    {newOrdersCount}
                  </div>
                </div>
                <div className="rounded-xl border border-black/10 bg-white p-4">
                  <div className="text-xs font-semibold text-[#52525B]">Total Revenue</div>
                  <div className="mt-1 tabular-nums font-display text-2xl font-extrabold text-[#111113]">
                    {totalRevenue.toLocaleString()} EGP
                  </div>
                </div>
                <div className="rounded-xl border border-black/10 bg-white p-4 flex flex-col justify-between gap-2">
                  <div className="text-xs font-semibold text-[#52525B]">Order Alerts</div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onToggleSound}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                        soundEnabled
                          ? 'bg-[#111113] text-white'
                          : 'bg-[#F5F4F0] text-[#52525B] hover:text-[#111113]'
                      }`}
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
                    </button>

                    {typeof Notification !== 'undefined' && notifPermission !== 'granted' && (
                      <button
                        type="button"
                        onClick={handleEnableBrowserNotifications}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#E11D74] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#BE185D] transition-colors cursor-pointer"
                      >
                        <Bell className="h-3 w-3" aria-hidden="true" />
                        <span>Desktop Alerts</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Filter Tabs + Export */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-1 overflow-x-auto rounded-lg border border-black/10 bg-white p-1">
                  {STATUS_FILTERS.map((status) => {
                    const active = statusFilter === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`rounded-md px-3 py-1.5 text-xs font-bold capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#111113] text-white'
                            : 'text-[#52525B] hover:text-[#111113]'
                        }`}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>

                {orders.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-2 rounded-lg border border-black/15 bg-white px-4 py-2 text-xs font-bold text-[#111113] hover:border-[#111113] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>
                )}
              </div>

              {/* Fetch Error Notice */}
              {ordersError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                  {ordersError}
                </div>
              )}

              {/* Orders List */}
              {filteredOrders.length === 0 ? (
                <div className="rounded-2xl border border-black/10 bg-white px-6 py-14 text-center">
                  <p className="font-display text-xl font-bold text-[#111113]">
                    No orders yet in this view
                  </p>
                  <p className="mt-1 text-xs text-[#52525B]">
                    Orders placed from any phone or device appear right here automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => (
                    <article
                      key={order.id}
                      className="rounded-xl border border-black/10 bg-white p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono text-sm font-bold text-[#111113]">
                            {order.orderNumber}
                          </span>
                          <span
                            className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${STATUS_STYLES[order.status]}`}
                          >
                            {order.status}
                          </span>
                          <span className="text-xs text-[#52525B]">{order.placedAt}</span>
                        </div>

                        <span className="tabular-nums font-display text-lg font-extrabold text-[#111113]">
                          {order.total.toLocaleString()} EGP
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                        {/* Buyer Info */}
                        <div className="md:col-span-5 space-y-1.5 text-xs">
                          <div className="font-bold text-sm text-[#111113]">
                            {order.customerName}
                          </div>
                          <div className="flex items-center gap-2 text-[#52525B]">
                            <Phone className="h-3.5 w-3.5 text-[#E11D74] shrink-0" aria-hidden="true" />
                            <a
                              href={`tel:${order.phone}`}
                              className="font-semibold text-[#111113] hover:text-[#E11D74]"
                            >
                              {order.phone}
                            </a>
                          </div>
                          {order.email && order.email !== 'No email provided' && (
                            <div className="flex items-center gap-2 text-[#52525B]">
                              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <a href={`mailto:${order.email}`} className="hover:text-[#111113] truncate">
                                {order.email}
                              </a>
                            </div>
                          )}
                          <div className="flex items-start gap-2 text-[#52525B]">
                            <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                            <span>
                              {[
                                order.address,
                                order.apartment,
                                order.city,
                              ]
                                .filter(Boolean)
                                .join(', ')}
                              {order.landmark ? ` · Landmark: ${order.landmark}` : ''}
                            </span>
                          </div>
                        </div>

                        {/* Ordered Items */}
                        <div className="md:col-span-4 space-y-1.5 text-xs border-t md:border-t-0 md:border-l border-black/10 pt-3 md:pt-0 md:pl-4">
                          <div className="font-bold text-[#111113]">Hoodies Ordered</div>
                          <ul className="space-y-2 text-[#52525B]">
                            {order.items.map((item, idx) => (
                              <li key={`${order.id}-${idx}`} className="space-y-0.5">
                                <div className="flex justify-between gap-2">
                                  <span className="truncate">
                                    {item.quantity} × {item.name} ({item.color ?? 'White'}, {item.size})
                                  </span>
                                  <span className="tabular-nums font-semibold text-[#111113] shrink-0">
                                    {(item.unitPrice * item.quantity).toLocaleString()} EGP
                                  </span>
                                </div>
                                {item.customNote && (
                                  <div className="text-[11px] text-[#E11D74]">
                                    Print ({item.customPlacement ?? 'back'}): {item.customNote}
                                  </div>
                                )}
                                {item.customImageName && (
                                  <div className="text-[11px] font-medium text-[#111113]">
                                    Ref image: {item.customImageName}
                                  </div>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Fulfillment Controls */}
                        <div className="md:col-span-3 flex flex-wrap md:flex-col justify-end gap-2 border-t md:border-t-0 md:border-l border-black/10 pt-3 md:pt-0 md:pl-4">
                          {order.status === 'new' && (
                            <button
                              type="button"
                              disabled={busyId === order.id}
                              onClick={() => handleStatusClick(order.id, 'packed')}
                              className="rounded-lg bg-[#111113] px-3 py-2 text-xs font-bold text-white hover:bg-[#E11D74] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              Mark Packed
                            </button>
                          )}
                          {order.status === 'packed' && (
                            <button
                              type="button"
                              disabled={busyId === order.id}
                              onClick={() => handleStatusClick(order.id, 'shipped')}
                              className="rounded-lg bg-sky-600 px-3 py-2 text-xs font-bold text-white hover:bg-sky-700 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              Mark Shipped
                            </button>
                          )}
                          {order.status === 'shipped' && (
                            <button
                              type="button"
                              disabled={busyId === order.id}
                              onClick={() => handleStatusClick(order.id, 'delivered')}
                              className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              Mark Delivered
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() => handleDeleteClick(order.id)}
                            className="inline-flex items-center justify-center gap-1 rounded-lg border border-black/15 px-3 py-1.5 text-xs font-semibold text-[#52525B] hover:border-rose-600 hover:text-rose-600 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
