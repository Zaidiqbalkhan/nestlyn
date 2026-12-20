import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, Bath, BedDouble, CalendarDays, Car, Check, ChevronLeft, ChevronRight,
  Eye, Heart, Mail, MapPin, Phone, Ruler, Send,
} from 'lucide-react';
import { formatFull, formatPrice, monthlyPayment } from '../lib';
import { useStore } from '../store';
import PropertyCard from '../components/PropertyCard';
import { Avatar, Field, inputCls } from '../components/ui';

export default function Detail({ propertyId }: { propertyId: string }) {
  const { properties, favorites, toggleFavorite, navigate, agentById, addLead, recordView, toast } = useStore();
  const property = properties.find((p) => p.id === propertyId);
  const [photo, setPhoto] = useState(0);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const viewedRef = useRef<string | null>(null);

  useEffect(() => {
    if (property && viewedRef.current !== property.id) {
      viewedRef.current = property.id;
      recordView(property.id);
    }
  }, [property, recordView]);

  const similar = useMemo(
    () => properties.filter((p) => p.id !== propertyId && p.kind === property?.kind && !p.sold).slice(0, 3),
    [properties, propertyId, property?.kind],
  );

  if (!property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-navy-900">This listing is no longer available</h1>
        <button onClick={() => navigate({ name: 'home' })} className="mt-6 cursor-pointer rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white">
          Back to listings
        </button>
      </div>
    );
  }

  const agent = agentById(property.agentId);
  const isFav = favorites.includes(property.id);
  const emi = monthlyPayment(property.price * 0.8, 12, 20);

  const submitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (form.phone.replace(/\D/g, '').length < 10) errs.phone = 'Enter a valid phone number.';
    if (form.message.trim().length < 10) errs.message = 'Tell the agent a little more (10+ characters).';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    addLead({
      name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(),
      message: form.message.trim(), propertyId: property.id, propertyTitle: property.title,
    });
    setSent(true);
    toast('Inquiry sent', `${agent.name} received your message about ${property.title}.`);
  };

  return (
    <div className="fade-in mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <button onClick={() => navigate({ name: 'home' })} className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-brass-700">
        <ArrowLeft className="h-4 w-4" /> Back to listings
      </button>

      {/* Gallery */}
      <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_320px]">
        <div className="relative overflow-hidden rounded-2xl ring-1 ring-line">
          <img src={property.images[photo]} alt={`${property.title} — photo ${photo + 1}`} className="aspect-[16/10] w-full object-cover" />
          <span className="absolute left-4 top-4 rounded-full bg-navy-900/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            {property.sold ? (property.kind === 'buy' ? 'Sold' : 'Rented') : property.kind === 'buy' ? 'For Sale' : 'For Rent'}
          </span>
          <div className="absolute bottom-4 right-4 flex items-center gap-2">
            <button
              onClick={() => setPhoto((photo - 1 + property.images.length) % property.images.length)}
              aria-label="Previous photo"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 shadow ring-1 ring-line hover:scale-105"
            >
              <ChevronLeft className="h-5 w-5 text-navy-900" />
            </button>
            <span className="rounded-full bg-navy-950/75 px-3 py-1.5 text-xs font-semibold text-white">
              {photo + 1} / {property.images.length}
            </span>
            <button
              onClick={() => setPhoto((photo + 1) % property.images.length)}
              aria-label="Next photo"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 shadow ring-1 ring-line hover:scale-105"
            >
              <ChevronRight className="h-5 w-5 text-navy-900" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-3 lg:grid-cols-1 lg:grid-rows-4">
          {property.images.map((src, i) => (
            <button
              key={src + i}
              onClick={() => setPhoto(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={photo === i}
              className={`cursor-pointer overflow-hidden rounded-xl ring-2 transition ${photo === i ? 'ring-brass-500' : 'ring-transparent opacity-75 hover:opacity-100'}`}
            >
              <img src={src} alt="" className="aspect-[4/3] h-full w-full object-cover lg:aspect-auto" />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        {/* Main column */}
        <div>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">{property.title}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-[15px] text-muted">
                <MapPin className="h-4 w-4 text-brass-600" /> {property.address}, {property.area}, {property.city}
              </p>
            </div>
            <div className="text-right">
              <p className="font-display text-3xl font-bold text-navy-900">
                {formatPrice(property.price, property.kind)}
                {property.kind === 'rent' && <span className="font-sans text-sm font-medium text-muted"> /month</span>}
              </p>
              <p className="mt-0.5 text-[13px] text-muted">{formatFull(property.price)}{property.kind === 'rent' ? ' per month' : ''}</p>
            </div>
          </div>

          {/* Three-fact hierarchy + facts */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: BedDouble, label: 'Bedrooms', value: String(property.beds) },
              { icon: Bath, label: 'Bathrooms', value: String(property.baths) },
              { icon: Ruler, label: 'Covered area', value: `${property.areaSqft.toLocaleString('en-IN')} sq ft` },
              { icon: Car, label: 'Parking', value: `${property.parking} car${property.parking === 1 ? '' : 's'}` },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-xl bg-white p-4 ring-1 ring-line">
                <Icon className="h-5 w-5 text-brass-600" />
                <p className="mt-2 text-[15px] font-bold text-navy-900">{value}</p>
                <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
              </div>
            ))}
          </div>

          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> Built {property.yearBuilt}</span>
            <span className="inline-flex items-center gap-1.5"><Eye className="h-3.5 w-3.5" /> {property.views.toLocaleString('en-IN')} views</span>
            <span>{property.type} · Listed {property.listedDaysAgo === 0 ? 'today' : `${property.listedDaysAgo} days ago`}</span>
          </p>

          <h2 className="mt-9 font-display text-2xl font-bold text-navy-900">About this home</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-ink-soft">{property.description}</p>

          <h2 className="mt-9 font-display text-2xl font-bold text-navy-900">Features & amenities</h2>
          <ul className="mt-4 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
            {property.amenities.map((a) => (
              <li key={a} className="flex items-center gap-2.5 text-[15px] text-ink-soft">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brass-50 ring-1 ring-brass-100">
                  <Check className="h-3 w-3 text-brass-700" />
                </span>
                {a}
              </li>
            ))}
          </ul>

          {property.kind === 'buy' && (
            <div className="mt-9 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy-900 p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-brass-400">Estimated monthly payment</p>
                <p className="mt-1.5 font-display text-3xl font-bold text-white">{formatFull(Math.round(emi))}<span className="font-sans text-sm font-medium text-navy-100"> /month</span></p>
                <p className="mt-1 text-[13px] text-navy-100">20% down · 12% annual rate · 20 years. Adjust it in the calculator.</p>
              </div>
              <button
                onClick={() => navigate({ name: 'calculator', propertyId: property.id })}
                className="cursor-pointer rounded-xl bg-brass-500 px-6 py-3 text-sm font-bold text-navy-950 transition hover:bg-brass-400"
              >
                Open EMI calculator
              </button>
            </div>
          )}
        </div>

        {/* Agent + inquiry (sticky instant-lead card) */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl bg-white p-6 shadow-[0_8px_30px_rgb(11_31_58/0.10)] ring-1 ring-line">
            <div className="flex items-center gap-3.5">
              <Avatar name={agent.name} size="lg" />
              <div>
                <p className="font-display text-lg font-bold leading-tight text-navy-900">{agent.name}</p>
                <p className="text-[13px] font-medium text-brass-700">{agent.title}</p>
                <p className="text-xs text-muted">{agent.years} years · {agent.listings} active listings</p>
              </div>
            </div>
            <div className="mt-4 space-y-1.5 border-y border-line py-4 text-sm text-ink-soft">
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-brass-600" /> {agent.phone} <span className="text-xs text-faint">(sample)</span></p>
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-brass-600" /> {agent.email}</p>
            </div>

            {sent ? (
              <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-center ring-1 ring-emerald-200">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <Check className="h-5 w-5" />
                </span>
                <p className="mt-3 font-semibold text-emerald-900">Inquiry sent to {agent.name.split(' ')[0]}</p>
                <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                  Your message is now a lead in the agency pipeline. See it under Agency → Leads.
                </p>
                <button
                  onClick={() => navigate({ name: 'agency', tab: 'leads' })}
                  className="mt-4 cursor-pointer rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"
                >
                  View lead pipeline
                </button>
              </div>
            ) : (
              <form onSubmit={submitInquiry} noValidate className="mt-5 space-y-3.5">
                <h2 className="font-display text-lg font-bold text-navy-900">Ask about this home</h2>
                <Field label="Your name" error={errors.name}>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ahmed Khan" className={inputCls} autoComplete="name" />
                </Field>
                <Field label="Email" error={errors.email}>
                  <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className={inputCls} autoComplete="email" />
                </Field>
                <Field label="Phone" error={errors.phone}>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+92 300 1234567" className={inputCls} autoComplete="tel" />
                </Field>
                <Field label="Message" error={errors.message}>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder={`Hi ${agent.name.split(' ')[0]}, I would like to view ${property.title} this week…`}
                    rows={3}
                    className={`${inputCls} resize-none`}
                  />
                </Field>
                <button type="submit" className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy-900 py-3 text-sm font-bold text-white transition hover:bg-navy-800">
                  <Send className="h-4 w-4" /> Send inquiry
                </button>
                <p className="text-center text-xs leading-relaxed text-faint">No spam — your details go only to the listing agent.</p>
              </form>
            )}

            <button
              onClick={() => toggleFavorite(property.id)}
              aria-pressed={isFav}
              className={`mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold ring-1 transition ${isFav ? 'bg-red-50 text-red-700 ring-red-200' : 'bg-white text-navy-900 ring-line-strong hover:ring-brass-500'}`}
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-red-600 text-red-600' : ''}`} />
              {isFav ? 'Saved to favorites' : 'Save to favorites'}
            </button>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-3xl font-bold text-navy-900">Similar homes</h2>
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
