import { useMemo, useRef, useState } from 'react';
import { ArrowRight, Award, Building2, Calculator, Heart, KeyRound, Search, SearchX, ShieldCheck, SlidersHorizontal, Users } from 'lucide-react';
import { CITIES, PROPERTY_TYPES, formatPrice, type ListingKind } from '../lib';
import { useStore } from '../store';
import PropertyCard from '../components/PropertyCard';
import { Avatar, EmptyState } from '../components/ui';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'newest' | 'area-desc';

const PRICE_BANDS: Record<ListingKind, { label: string; min: number; max: number }[]> = {
  buy: [
    { label: 'Any price', min: 0, max: Infinity },
    { label: 'Under Rs 3 Crore', min: 0, max: 30_000_000 },
    { label: 'Rs 3 – 6 Crore', min: 30_000_000, max: 60_000_000 },
    { label: 'Rs 6 – 10 Crore', min: 60_000_000, max: 100_000_000 },
    { label: 'Over Rs 10 Crore', min: 100_000_000, max: Infinity },
  ],
  rent: [
    { label: 'Any rent', min: 0, max: Infinity },
    { label: 'Under Rs 1.5 Lakh', min: 0, max: 150_000 },
    { label: 'Rs 1.5 – 2.5 Lakh', min: 150_000, max: 250_000 },
    { label: 'Over Rs 2.5 Lakh', min: 250_000, max: Infinity },
  ],
};

export default function Home() {
  const { properties, leads, agents, navigate } = useStore();
  const [kind, setKind] = useState<ListingKind>('buy');
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('All cities');
  const [type, setType] = useState('All types');
  const [beds, setBeds] = useState(0);
  const [band, setBand] = useState(0);
  const [sort, setSort] = useState<SortKey>('featured');
  const listingsRef = useRef<HTMLElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const priceBand = PRICE_BANDS[kind][band] ?? PRICE_BANDS[kind][0];
    const filtered = properties.filter((p) => {
      if (p.kind !== kind) return false;
      if (city !== 'All cities' && p.city !== city) return false;
      if (type !== 'All types' && p.type !== type) return false;
      if (beds > 0 && p.beds < beds) return false;
      if (p.price < priceBand.min || p.price > priceBand.max) return false;
      if (q) {
        const haystack = `${p.title} ${p.area} ${p.city} ${p.type} ${p.address}`.toLowerCase();
        const tokens = q.split(/[\s,]+/).filter(Boolean);
        if (!tokens.every((tok) => haystack.includes(tok))) return false;
      }
      return true;
    });
    const sorted = [...filtered];
    switch (sort) {
      case 'price-asc': sorted.sort((a, b) => a.price - b.price); break;
      case 'price-desc': sorted.sort((a, b) => b.price - a.price); break;
      case 'newest': sorted.sort((a, b) => a.listedDaysAgo - b.listedDaysAgo); break;
      case 'area-desc': sorted.sort((a, b) => b.areaSqft - a.areaSqft); break;
      default: sorted.sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false) || b.views - a.views);
    }
    return sorted;
  }, [properties, kind, query, city, type, beds, band, sort]);

  const scrollToListings = () => listingsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const activeCount = properties.filter((p) => !p.sold).length;
  const citiesServed = new Set(properties.map((p) => p.city)).size;

  const selectCls = 'rounded-lg border border-line-strong bg-white px-3 py-2.5 text-sm font-medium text-ink focus:border-brass-500 focus:outline-none focus:ring-2 focus:ring-brass-500/25';

  return (
    <div className="fade-in">
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-navy-950">
        <img src="images/hero.jpg" alt="Modern villa with pool at dusk" className="absolute inset-0 h-full w-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-navy-950/35" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-brass-400">Nestlyn Estates · Sample Agency</p>
          <h1 className="mt-4 max-w-2xl font-display text-4xl font-bold leading-[1.08] text-white sm:text-6xl">
            Find a home that suits your life.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-navy-100 sm:text-lg">
            Hand-picked villas, houses and apartments across Pakistan’s finest neighbourhoods — with honest advice from agents who know every street.
          </p>

          <div className="mt-9 max-w-3xl rounded-2xl bg-white p-2 shadow-2xl">
            <div className="flex gap-1 px-1 pt-1" role="tablist" aria-label="Listing type">
              {(['buy', 'rent'] as ListingKind[]).map((k) => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={kind === k}
                  onClick={() => { setKind(k); setBand(0); }}
                  className={`cursor-pointer rounded-lg px-5 py-2 text-sm font-bold capitalize transition ${kind === k ? 'bg-navy-900 text-white' : 'text-ink-soft hover:bg-ivory'}`}
                >
                  {k === 'buy' ? 'Buy' : 'Rent'}
                </button>
              ))}
            </div>
            <form
              className="mt-2 flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => { e.preventDefault(); scrollToListings(); }}
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-faint" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by neighbourhood, city or property name…"
                  aria-label="Search properties"
                  className="w-full rounded-xl border border-line bg-paper py-3.5 pl-11 pr-4 text-[15px] text-ink placeholder:text-faint focus:border-brass-500 focus:outline-none focus:ring-2 focus:ring-brass-500/25"
                />
              </div>
              <button type="submit" className="cursor-pointer rounded-xl bg-brass-500 px-7 py-3.5 text-[15px] font-bold text-navy-950 transition hover:bg-brass-400">
                Search homes
              </button>
            </form>
          </div>

          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 text-white">
            {[
              [`${activeCount}`, 'Active listings'],
              [`${citiesServed}`, 'Cities served'],
              [`${agents.length}`, 'Expert agents'],
              [`${leads.filter((l) => l.status === 'Closed').length + 120}+`, 'Families settled'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-3xl font-bold">{value}</dd>
                <dd className="text-[13px] font-medium uppercase tracking-wider text-navy-100">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- Listings ---------- */}
      <section ref={listingsRef} className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-brass-600">{kind === 'buy' ? 'Homes for sale' : 'Homes to rent'}</p>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              {kind === 'buy' ? 'Featured properties' : 'Available rentals'}
            </h2>
          </div>
          <p className="text-sm font-medium text-muted" aria-live="polite">
            {results.length} {results.length === 1 ? 'home' : 'homes'} found
          </p>
        </div>

        {/* Filter toolbar */}
        <div className="mt-7 flex flex-wrap items-center gap-2.5 rounded-2xl bg-white p-3 shadow-[0_1px_3px_rgb(11_31_58/0.08)] ring-1 ring-line">
          <span className="inline-flex items-center gap-1.5 px-1.5 text-sm font-bold text-navy-900">
            <SlidersHorizontal className="h-4 w-4 text-brass-600" /> Filters
          </span>
          <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="City" className={selectCls}>
            <option>All cities</option>
            {CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Property type" className={selectCls}>
            <option>All types</option>
            {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select value={band} onChange={(e) => setBand(Number(e.target.value))} aria-label="Price range" className={selectCls}>
            {PRICE_BANDS[kind].map((b, i) => <option key={b.label} value={i}>{b.label}</option>)}
          </select>
          <div className="flex items-center gap-1" aria-label="Minimum bedrooms">
            {[0, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => setBeds(n)}
                aria-pressed={beds === n}
                className={`cursor-pointer rounded-lg px-3 py-2.5 text-sm font-semibold transition ${beds === n ? 'bg-navy-900 text-white' : 'bg-ivory text-ink-soft ring-1 ring-line hover:ring-line-strong'}`}
              >
                {n === 0 ? 'Any beds' : `${n}+`}
              </button>
            ))}
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort results" className={`${selectCls} ml-auto`}>
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Sort: Price low → high</option>
            <option value="price-desc">Sort: Price high → low</option>
            <option value="area-desc">Sort: Largest area</option>
          </select>
        </div>

        {results.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={<SearchX className="h-6 w-6" />}
              title="No homes match your search"
              body="Try widening the price range, removing the bedroom filter, or searching a different neighbourhood."
              action={
                <button
                  onClick={() => { setQuery(''); setCity('All cities'); setType('All types'); setBeds(0); setBand(0); }}
                  className="cursor-pointer rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-800"
                >
                  Clear all filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </section>

      {/* ---------- Why Nestlyn ---------- */}
      <section className="border-y border-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
          {[
            { icon: ShieldCheck, title: 'Verified listings', body: 'Every home is visited and photographed by our own team. What you see on Nestlyn is what you walk into.' },
            { icon: Users, title: 'Agents who answer', body: 'Send an inquiry and it lands in your agent’s lead pipeline instantly — no lost WhatsApp threads, no forgotten callbacks.' },
            { icon: Calculator, title: 'Know your monthly cost', body: 'Our EMI calculator shows the real monthly payment before you fall in love with a house. Try it on any listing.' },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex gap-4">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy-900 text-brass-400">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-navy-900">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Agents ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-brass-600">Meet the team</p>
        <h2 className="mt-1.5 font-display text-3xl font-bold text-navy-900">Agents buyers trust</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {agents.map((a) => (
            <div key={a.id} className="rounded-2xl bg-white p-6 text-center shadow-[0_1px_3px_rgb(11_31_58/0.08)] ring-1 ring-line">
              <div className="flex justify-center"><Avatar name={a.name} size="lg" /></div>
              <h3 className="mt-4 font-display text-lg font-bold text-navy-900">{a.name}</h3>
              <p className="text-[13px] font-medium text-brass-700">{a.title}</p>
              <p className="mt-3 flex items-center justify-center gap-4 text-[13px] text-muted">
                <span className="inline-flex items-center gap-1"><Building2 className="h-3.5 w-3.5" /> {a.listings} listings</span>
                <span className="inline-flex items-center gap-1"><Award className="h-3.5 w-3.5" /> {a.years} yrs</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-navy-900 px-6 py-12 text-center sm:px-12">
          <KeyRound className="mx-auto h-8 w-8 text-brass-400" />
          <h2 className="mx-auto mt-4 max-w-xl font-display text-3xl font-bold text-white sm:text-4xl">
            Selling or renting out a property?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-navy-100">
            List it with Nestlyn Estates and watch inquiries arrive in one organised pipeline — from first message to signed deal.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => navigate({ name: 'agency', tab: 'add' })}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brass-500 px-6 py-3 text-sm font-bold text-navy-950 transition hover:bg-brass-400"
            >
              Add a listing <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate({ name: 'favorites' })}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white ring-1 ring-white/40 transition hover:bg-white/10"
            >
              <Heart className="h-4 w-4" /> View favorites
            </button>
          </div>
          <p className="mt-6 text-xs text-navy-100/70">
            Demo note: prices shown are sample data, e.g. {formatPrice(57_500_000, 'buy')} — this platform rebrands for any agency.
          </p>
        </div>
      </section>
    </div>
  );
}
