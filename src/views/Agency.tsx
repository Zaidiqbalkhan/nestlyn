import { useMemo, useState } from 'react';
import {
  Building2, Eye, Heart, Inbox, LayoutDashboard, ListPlus, Mail, Phone,
  RotateCcw, Search, Trash2, TrendingUp, Users,
} from 'lucide-react';
import {
  CITIES, IMAGE_CHOICES, LEAD_STATUSES, PROPERTY_TYPES, formatPrice, timeAgo,
  type LeadStatus, type ListingKind, type PropertyType,
} from '../lib';
import { useStore } from '../store';
import { Avatar, EmptyState, Field, StatusPill, inputCls } from '../components/ui';

type Tab = 'dashboard' | 'leads' | 'add';

export default function Agency({ tab }: { tab: Tab }) {
  const { navigate, leads } = useStore();
  const newLeads = leads.filter((l) => l.status === 'New').length;
  const tabs: { key: Tab; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'leads', label: 'Leads', icon: Inbox, badge: newLeads },
    { key: 'add', label: 'Add listing', icon: ListPlus },
  ];

  return (
    <div className="fade-in mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-brass-600">Agency workspace</p>
      <h1 className="mt-1.5 font-display text-3xl font-bold text-navy-900 sm:text-4xl">Nestlyn Estates — back office</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted">
        This is the side buyers never see: every inquiry becomes a tracked lead, and the numbers update the moment anything changes.
      </p>

      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Agency sections">
        {tabs.map(({ key, label, icon: Icon, badge }) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => navigate({ name: 'agency', tab: key })}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${tab === key ? 'bg-navy-900 text-white' : 'bg-white text-ink-soft ring-1 ring-line hover:ring-line-strong'}`}
          >
            <Icon className="h-4 w-4" /> {label}
            {badge !== undefined && badge > 0 && (
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${tab === key ? 'bg-brass-500 text-navy-950' : 'bg-brass-50 text-brass-700 ring-1 ring-brass-100'}`}>
                {badge} new
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'leads' && <Leads />}
        {tab === 'add' && <AddListing />}
      </div>
    </div>
  );
}

/* ---------------- Dashboard ---------------- */

function Dashboard() {
  const { properties, leads, favorites, navigate, toggleSold, resetData, toast } = useStore();
  const active = properties.filter((p) => !p.sold);
  const totalViews = properties.reduce((sum, p) => sum + p.views, 0);
  const newLeads = leads.filter((l) => l.status === 'New').length;
  const closed = leads.filter((l) => l.status === 'Closed').length;
  const topViewed = [...properties].sort((a, b) => b.views - a.views).slice(0, 4);
  const recentLeads = leads.slice(0, 5);
  const maxStatus = Math.max(1, ...LEAD_STATUSES.map((s) => leads.filter((l) => l.status === s).length));

  const stats = [
    { icon: Building2, label: 'Active listings', value: String(active.length), sub: `${properties.length - active.length} sold / rented` },
    { icon: Inbox, label: 'New leads', value: String(newLeads), sub: `${leads.length} total inquiries` },
    { icon: Eye, label: 'Listing views', value: totalViews.toLocaleString('en-IN'), sub: 'Across all properties' },
    { icon: TrendingUp, label: 'Deals closed', value: String(closed), sub: `${favorites.length} homes favorited by buyers` },
  ];

  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ icon: Icon, label, value, sub }) => (
          <div key={label} className="rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgb(11_31_58/0.08)] ring-1 ring-line">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brass-50 text-brass-700 ring-1 ring-brass-100">
              <Icon className="h-5 w-5" />
            </span>
            <p className="mt-4 font-display text-4xl font-bold text-navy-900" aria-live="polite">{value}</p>
            <p className="mt-1 text-sm font-bold text-ink">{label}</p>
            <p className="text-[13px] text-muted">{sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Leads by status */}
        <section className="min-w-0 rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgb(11_31_58/0.08)] ring-1 ring-line sm:p-7">
          <h2 className="font-display text-xl font-bold text-navy-900">Lead pipeline</h2>
          <p className="mt-1 text-sm text-muted">Where every inquiry stands right now.</p>
          <div className="mt-6 space-y-4">
            {LEAD_STATUSES.map((status) => {
              const count = leads.filter((l) => l.status === status).length;
              return (
                <div key={status}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <StatusPill status={status} />
                    <span className="font-bold text-navy-900">{count}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-ivory ring-1 ring-line">
                    <div
                      className="h-full rounded-full bg-brass-500 transition-all duration-500"
                      style={{ width: `${(count / maxStatus) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <button
            onClick={() => navigate({ name: 'agency', tab: 'leads' })}
            className="mt-7 cursor-pointer rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-800"
          >
            Manage leads
          </button>
        </section>

        {/* Recent leads */}
        <section className="min-w-0 rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgb(11_31_58/0.08)] ring-1 ring-line sm:p-7">
          <h2 className="font-display text-xl font-bold text-navy-900">Recent inquiries</h2>
          <p className="mt-1 text-sm text-muted">Newest first — straight from the listing pages.</p>
          {recentLeads.length === 0 ? (
            <p className="mt-6 text-sm text-muted">No inquiries yet. When a buyer sends one, it appears here instantly.</p>
          ) : (
            <ul className="mt-5 divide-y divide-line">
              {recentLeads.map((lead) => (
                <li key={lead.id} className="flex items-center gap-3 py-3">
                  <Avatar name={lead.name} size="sm" />
                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="truncate text-sm font-bold text-ink">{lead.name}</p>
                    <p className="truncate text-[13px] text-muted">{lead.propertyTitle} · {timeAgo(lead.createdAt)}</p>
                  </div>
                  <StatusPill status={lead.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Listings table */}
      <section className="mt-6 overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgb(11_31_58/0.08)] ring-1 ring-line">
        <div className="flex flex-wrap items-center justify-between gap-3 p-6 pb-4 sm:px-7">
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900">All listings</h2>
            <p className="mt-1 text-sm text-muted">Top by views: {topViewed[0]?.title ?? '—'}. Mark a home sold and it updates everywhere.</p>
          </div>
          <button
            onClick={() => navigate({ name: 'agency', tab: 'add' })}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brass-500 px-5 py-2.5 text-sm font-bold text-navy-950 hover:bg-brass-400"
          >
            <ListPlus className="h-4 w-4" /> Add listing
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-y border-line bg-paper text-xs uppercase tracking-wide text-muted">
                <th className="px-6 py-3 font-bold sm:px-7">Property</th>
                <th className="px-4 py-3 font-bold">Price</th>
                <th className="px-4 py-3 font-bold">Views</th>
                <th className="px-4 py-3 font-bold">Leads</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-6 py-3 text-right font-bold sm:px-7">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[...properties].sort((a, b) => b.views - a.views).map((p) => (
                <tr key={p.id} className="hover:bg-paper">
                  <td className="px-6 py-3.5 sm:px-7">
                    <div className="flex items-center gap-3">
                      <img src={p.images[0]} alt="" className="h-11 w-16 shrink-0 rounded-lg object-cover ring-1 ring-line" />
                      <div className="leading-tight">
                        <button onClick={() => navigate({ name: 'detail', propertyId: p.id })} className="cursor-pointer font-bold text-ink hover:text-brass-700">
                          {p.title}
                        </button>
                        <p className="text-[13px] text-muted">{p.area}, {p.city} · {p.type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-navy-900">
                    {formatPrice(p.price, p.kind)}{p.kind === 'rent' ? ' /mo' : ''}
                  </td>
                  <td className="px-4 py-3.5 text-ink-soft">{p.views.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3.5 text-ink-soft">{leads.filter((l) => l.propertyId === p.id).length}</td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${p.sold ? 'bg-red-50 text-red-700 ring-red-200' : 'bg-emerald-50 text-emerald-700 ring-emerald-200'}`}>
                      {p.sold ? (p.kind === 'buy' ? 'Sold' : 'Rented') : p.kind === 'buy' ? 'For Sale' : 'For Rent'}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right sm:px-7">
                    <button
                      onClick={() => { toggleSold(p.id); toast(p.sold ? 'Listing reactivated' : 'Marked as ' + (p.kind === 'buy' ? 'sold' : 'rented'), p.title); }}
                      className="cursor-pointer rounded-lg px-3.5 py-2 text-[13px] font-bold text-navy-900 ring-1 ring-line-strong transition hover:ring-brass-500"
                    >
                      {p.sold ? 'Reactivate' : p.kind === 'buy' ? 'Mark sold' : 'Mark rented'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-line-strong bg-paper p-5">
        <p className="flex items-center gap-2 text-sm text-muted">
          <Heart className="h-4 w-4 text-brass-600" />
          Demo data lives in your browser (localStorage). Reset any time to restore the original sample set.
        </p>
        <button
          onClick={resetData}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-navy-900 ring-1 ring-line-strong hover:ring-brass-500"
        >
          <RotateCcw className="h-4 w-4" /> Reset sample data
        </button>
      </div>
    </div>
  );
}

/* ---------------- Leads ---------------- */

function Leads() {
  const { leads, setLeadStatus, deleteLead } = useStore();
  const [filter, setFilter] = useState<'All' | LeadStatus>('All');
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      if (filter !== 'All' && l.status !== filter) return false;
      if (q && !`${l.name} ${l.email} ${l.propertyTitle} ${l.message}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [leads, filter, query]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        {(['All', ...LEAD_STATUSES] as const).map((s) => {
          const count = s === 'All' ? leads.length : leads.filter((l) => l.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              aria-pressed={filter === s}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold transition ${filter === s ? 'bg-navy-900 text-white' : 'bg-white text-ink-soft ring-1 ring-line hover:ring-line-strong'}`}
            >
              {s} <span className={filter === s ? 'text-brass-400' : 'text-faint'}>({count})</span>
            </button>
          );
        })}
        <div className="relative ml-auto w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads…"
            aria-label="Search leads"
            className="w-full rounded-xl border border-line-strong bg-white py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-faint focus:border-brass-500 focus:outline-none focus:ring-2 focus:ring-brass-500/25"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No leads here"
            body={leads.length === 0
              ? 'When a buyer sends an inquiry from a listing page, it will appear here as a New lead.'
              : 'No leads match this filter or search. Try another status.'}
          />
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {visible.map((lead) => (
            <li key={lead.id} className="rounded-2xl bg-white p-5 shadow-[0_1px_3px_rgb(11_31_58/0.08)] ring-1 ring-line sm:p-6">
              <div className="flex flex-wrap items-start gap-4">
                <Avatar name={lead.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <h3 className="font-display text-lg font-bold text-navy-900">{lead.name}</h3>
                    <StatusPill status={lead.status} />
                    <span className="text-[13px] text-faint">{timeAgo(lead.createdAt)}</span>
                  </div>
                  <p className="mt-0.5 text-sm font-semibold text-brass-700">{lead.propertyTitle}</p>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">“{lead.message}”</p>
                  <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
                    <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-brass-600" /> {lead.email}</span>
                    <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-brass-600" /> {lead.phone}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`status-${lead.id}`}>Lead status for {lead.name}</label>
                  <select
                    id={`status-${lead.id}`}
                    value={lead.status}
                    onChange={(e) => setLeadStatus(lead.id, e.target.value as LeadStatus)}
                    className="cursor-pointer rounded-lg border border-line-strong bg-white px-3 py-2 text-sm font-semibold text-ink focus:border-brass-500 focus:outline-none focus:ring-2 focus:ring-brass-500/25"
                  >
                    {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <button
                    onClick={() => deleteLead(lead.id)}
                    aria-label={`Delete lead from ${lead.name}`}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-muted ring-1 ring-line transition hover:bg-red-50 hover:text-red-600 hover:ring-red-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------------- Add listing ---------------- */

function AddListing() {
  const { agents, addProperty, navigate, toast } = useStore();
  const [form, setForm] = useState({
    title: '', kind: 'buy' as ListingKind, type: 'House' as PropertyType,
    price: '', city: 'Islamabad', area: '', address: '',
    beds: '4', baths: '3', areaSqft: '', parking: '2', yearBuilt: '2024',
    agentId: agents[0].id, image: IMAGE_CHOICES[0], description: '', amenities: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const price = Number(form.price);
    const sqft = Number(form.areaSqft);
    if (form.title.trim().length < 4) errs.title = 'Give the listing a proper title (4+ characters).';
    if (!Number.isFinite(price) || price <= 0) errs.price = 'Enter the price in rupees, numbers only.';
    if (form.kind === 'buy' && price > 0 && price < 1_000_000) errs.price = 'That looks too low for a sale price — did you mean rent?';
    if (form.area.trim().length < 2) errs.area = 'Enter the neighbourhood, e.g. F-7 or DHA Phase 6.';
    if (!Number.isFinite(sqft) || sqft < 200) errs.areaSqft = 'Enter the covered area in square feet.';
    if (form.description.trim().length < 30) errs.description = 'Write at least a couple of sentences buyers can picture (30+ characters).';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const created = addProperty({
      title: form.title.trim(),
      kind: form.kind,
      type: form.type,
      price,
      city: form.city,
      area: form.area.trim(),
      address: form.address.trim() || form.area.trim(),
      beds: Number(form.beds),
      baths: Number(form.baths),
      areaSqft: sqft,
      images: [form.image, 'images/i1.jpg', 'images/k1.jpg', 'images/b1.jpg'],
      description: form.description.trim(),
      amenities: form.amenities.split(',').map((a) => a.trim()).filter(Boolean).slice(0, 8).length
        ? form.amenities.split(',').map((a) => a.trim()).filter(Boolean).slice(0, 8)
        : ['Verified listing', 'Agency managed'],
      agentId: form.agentId,
      featured: false,
      yearBuilt: Number(form.yearBuilt) || 2024,
      parking: Number(form.parking) || 0,
    });
    toast('Listing published', `${created.title} is now live on the homepage.`);
    navigate({ name: 'detail', propertyId: created.id });
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgb(11_31_58/0.08)] ring-1 ring-line sm:p-8">
        <h2 className="font-display text-2xl font-bold text-navy-900">Publish a new listing</h2>
        <p className="mt-1 text-sm text-muted">It appears on the public homepage the moment you save.</p>

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <Field label="Listing title" error={errors.title} className="sm:col-span-2">
            <input value={form.title} onChange={set('title')} placeholder="e.g. The Rosewood Courtyard House" className={inputCls} />
          </Field>
          <Field label="Listing type">
            <select value={form.kind} onChange={set('kind')} className={inputCls}>
              <option value="buy">For Sale</option>
              <option value="rent">For Rent (monthly)</option>
            </select>
          </Field>
          <Field label="Property type">
            <select value={form.type} onChange={set('type')} className={inputCls}>
              {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label={form.kind === 'buy' ? 'Price (PKR)' : 'Monthly rent (PKR)'} error={errors.price}>
            <input value={form.price} onChange={set('price')} inputMode="numeric" placeholder={form.kind === 'buy' ? 'e.g. 57500000' : 'e.g. 175000'} className={inputCls} />
          </Field>
          <Field label="City">
            <select value={form.city} onChange={set('city')} className={inputCls}>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Neighbourhood" error={errors.area}>
            <input value={form.area} onChange={set('area')} placeholder="e.g. F-7, DHA Phase 6, Gulberg III" className={inputCls} />
          </Field>
          <Field label="Street address">
            <input value={form.address} onChange={set('address')} placeholder="e.g. Street 12, F-7/2" className={inputCls} />
          </Field>
          <Field label="Bedrooms">
            <select value={form.beds} onChange={set('beds')} className={inputCls}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </Field>
          <Field label="Bathrooms">
            <select value={form.baths} onChange={set('baths')} className={inputCls}>
              {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </Field>
          <Field label="Covered area (sq ft)" error={errors.areaSqft}>
            <input value={form.areaSqft} onChange={set('areaSqft')} inputMode="numeric" placeholder="e.g. 4050" className={inputCls} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Parking (cars)">
              <select value={form.parking} onChange={set('parking')} className={inputCls}>
                {[0, 1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </Field>
            <Field label="Year built">
              <input value={form.yearBuilt} onChange={set('yearBuilt')} inputMode="numeric" className={inputCls} />
            </Field>
          </div>
          <Field label="Listing agent" className="sm:col-span-2">
            <select value={form.agentId} onChange={set('agentId')} className={inputCls}>
              {agents.map((a) => <option key={a.id} value={a.id}>{a.name} — {a.title}</option>)}
            </select>
          </Field>
          <Field label="Description" error={errors.description} className="sm:col-span-2">
            <textarea value={form.description} onChange={set('description')} rows={4} placeholder="What makes this home special? Light, layout, street, schools nearby…" className={`${inputCls} resize-none`} />
          </Field>
          <Field label="Amenities (comma separated)" className="sm:col-span-2">
            <input value={form.amenities} onChange={set('amenities')} placeholder="Private pool, Solar backup, Servant quarter, Gated community" className={inputCls} />
          </Field>
        </div>

        <button type="submit" className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-navy-900 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-navy-800">
          <ListPlus className="h-4 w-4" /> Publish listing
        </button>
      </div>

      <aside className="h-fit rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgb(11_31_58/0.08)] ring-1 ring-line">
        <h3 className="font-display text-lg font-bold text-navy-900">Cover photo</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">
          Choose from the bundled photo set. In a live agency deployment this becomes an upload to cloud storage.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {IMAGE_CHOICES.map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setForm({ ...form, image: src })}
              aria-pressed={form.image === src}
              aria-label={`Use cover photo ${src}`}
              className={`cursor-pointer overflow-hidden rounded-lg ring-2 transition ${form.image === src ? 'ring-brass-500' : 'ring-transparent opacity-80 hover:opacity-100'}`}
            >
              <img src={src} alt="" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
        <div className="mt-5 rounded-xl bg-brass-50 p-4 ring-1 ring-brass-100">
          <p className="text-[13px] leading-relaxed text-brass-700">
            <strong>Preview:</strong> {form.title.trim() || 'Your listing title'} · {form.area.trim() || 'Neighbourhood'}, {form.city}
            {Number(form.price) > 0 && <> · {formatPrice(Number(form.price), form.kind)}{form.kind === 'rent' ? ' /month' : ''}</>}
          </p>
        </div>
      </aside>
    </form>
  );
}
