import { useEffect, useState } from 'react';
import { Check, LocateFixed, MapPin, Trash2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { EGYPT_CITIES, SavedLocation } from '../data/catalog';

interface LocationSettingsModalProps {
  isOpen: boolean;
  savedLocation: SavedLocation | null;
  onSave: (location: SavedLocation) => void;
  onClear: () => void;
  onClose: () => void;
}

const EMPTY_LOCATION: SavedLocation = {
  label: 'Home',
  city: 'Cairo',
  address: '',
  apartment: '',
  landmark: '',
  phone: '',
  coordinates: null,
};

export function LocationSettingsModal({
  isOpen,
  savedLocation,
  onSave,
  onClear,
  onClose,
}: LocationSettingsModalProps) {
  const [form, setForm] = useState<SavedLocation>(savedLocation ?? EMPTY_LOCATION);
  const [customCity, setCustomCity] = useState('');
  const [error, setError] = useState('');
  const [geoStatus, setGeoStatus] = useState<'idle' | 'locating' | 'found' | 'denied'>('idle');
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (savedLocation) {
      const inList = EGYPT_CITIES.includes(savedLocation.city);
      setForm({
        ...savedLocation,
        city: inList ? savedLocation.city : 'Other',
      });
      setCustomCity(inList ? '' : savedLocation.city);
    } else {
      setForm(EMPTY_LOCATION);
      setCustomCity('');
    }
    setError('');
    setGeoStatus('idle');
    setSavedFeedback(false);
  }, [isOpen, savedLocation]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('denied');
      return;
    }
    setGeoStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          coordinates: {
            lat: Number(pos.coords.latitude.toFixed(5)),
            lng: Number(pos.coords.longitude.toFixed(5)),
          },
        }));
        setGeoStatus('found');
      },
      () => {
        setGeoStatus('denied');
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedCity = form.city === 'Other' ? customCity.trim() : form.city;
    if (!resolvedCity || form.address.trim().length < 3) {
      setError('Please enter your city and street address.');
      return;
    }
    const cleanLocation: SavedLocation = {
      label: form.label.trim() || 'Home',
      city: resolvedCity.slice(0, 80),
      address: form.address.trim().slice(0, 200),
      apartment: form.apartment.trim().slice(0, 60),
      landmark: form.landmark.trim().slice(0, 120),
      phone: form.phone.trim().slice(0, 30),
      coordinates: form.coordinates ?? null,
    };
    setError('');
    onSave(cleanLocation);
    setSavedFeedback(true);
    window.setTimeout(() => {
      setSavedFeedback(false);
      onClose();
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Location Settings"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="flex w-full max-w-xl max-h-[90vh] flex-col rounded-2xl border border-black/15 bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-5 bg-[#F5F4F0]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111113] text-white">
              <MapPin className="h-5 w-5 text-[#F472B6]" aria-hidden="true" />
            </div>
            <div>
              <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#E11D74]">
                Delivery Settings
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#111113]">
                Location &amp; Address
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close location settings"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 bg-white text-[#111113] hover:bg-[#111113] hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto">
          <div className="space-y-4 p-6">
            {/* Label quick selector */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {['Home', 'Work', 'Studio'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, label: preset }))}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      form.label === preset
                        ? 'bg-[#111113] text-white'
                        : 'border border-black/15 bg-white text-[#52525B] hover:border-[#111113]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={geoStatus === 'locating'}
                className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 bg-[#F5F4F0] px-3 py-1.5 text-xs font-bold text-[#111113] hover:border-[#E11D74] hover:text-[#E11D74] transition-colors cursor-pointer disabled:opacity-60"
              >
                <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {geoStatus === 'locating'
                    ? 'Locating...'
                    : geoStatus === 'found'
                      ? 'Pin Saved'
                      : 'Use My Pin'}
                </span>
              </button>
            </div>

            {form.coordinates && (
              <div className="rounded-lg border border-emerald-600/25 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800 tabular-nums">
                Saved GPS pin: {form.coordinates.lat}, {form.coordinates.lng}
              </div>
            )}
            {geoStatus === 'denied' && (
              <div className="rounded-lg border border-amber-500/25 bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
                Could not read GPS pin automatically. Enter your address below.
              </div>
            )}

            <div>
              <label
                htmlFor="loc-city"
                className="block text-xs font-semibold text-[#52525B] mb-1"
              >
                Governorate / City
              </label>
              <select
                id="loc-city"
                value={form.city}
                onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
              >
                {EGYPT_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            {form.city === 'Other' && (
              <div>
                <label
                  htmlFor="loc-custom-city"
                  className="block text-xs font-semibold text-[#52525B] mb-1"
                >
                  Enter City Name
                </label>
                <input
                  id="loc-custom-city"
                  type="text"
                  required
                  maxLength={80}
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder="Ismailia"
                  className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="loc-address"
                className="block text-xs font-semibold text-[#52525B] mb-1"
              >
                Street Address &amp; Building No.
              </label>
              <input
                id="loc-address"
                type="text"
                required
                minLength={3}
                maxLength={200}
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                placeholder="14 El-Gezira St, Building 6"
                className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="loc-apartment"
                className="block text-xs font-semibold text-[#52525B] mb-1"
              >
                Floor / Apartment (optional)
              </label>
              <input
                id="loc-apartment"
                type="text"
                maxLength={60}
                value={form.apartment}
                onChange={(e) => setForm((prev) => ({ ...prev, apartment: e.target.value }))}
                placeholder="Floor 3, Apt 12"
                className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="loc-landmark"
                  className="block text-xs font-semibold text-[#52525B] mb-1"
                >
                  Nearest Landmark (optional)
                </label>
                <input
                  id="loc-landmark"
                  type="text"
                  maxLength={120}
                  value={form.landmark}
                  onChange={(e) => setForm((prev) => ({ ...prev, landmark: e.target.value }))}
                  placeholder="Near Cairo Tower / Metro"
                  className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="loc-phone"
                  className="block text-xs font-semibold text-[#52525B] mb-1"
                >
                  Delivery Phone (optional)
                </label>
                <input
                  id="loc-phone"
                  type="tel"
                  maxLength={30}
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="01012345678"
                  className="w-full rounded-lg border border-black/15 bg-[#F5F4F0] px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#E11D74] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 bg-[#F5F4F0] px-6 py-4">
            {savedLocation ? (
              <button
                type="button"
                onClick={() => {
                  onClear();
                  setForm(EMPTY_LOCATION);
                  setCustomCity('');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-xs font-bold text-[#52525B] hover:border-rose-600 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            ) : (
              <span className="text-[11px] text-[#52525B]">
                Auto-fills your address at checkout.
              </span>
            )}

            <button
              type="submit"
              className={`inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-xs font-bold tracking-wider uppercase text-white transition-colors cursor-pointer ${
                savedFeedback ? 'bg-emerald-600' : 'bg-[#E11D74] hover:bg-[#BE185D]'
              }`}
            >
              {savedFeedback ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Saved</span>
                </>
              ) : (
                <span>Save Location</span>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
