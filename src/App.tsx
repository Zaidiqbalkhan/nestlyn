import { useState } from 'react';
import { Building2, Calculator, Heart, Home, LayoutDashboard, Menu, X } from 'lucide-react';
import { StoreProvider, useStore, type View } from './store';
import HomeView from './views/Home';
import Detail from './views/Detail';
import Favorites from './views/Favorites';
import CalculatorView from './views/Calculator';
import Agency from './views/Agency';
import { Toasts } from './components/ui';

function Logo() {
  const { navigate } = useStore();
  return (
    <button onClick={() => navigate({ name: 'home' })} className="flex cursor-pointer items-center gap-2.5" aria-label="Nestlyn home">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 ring-1 ring-brass-500/60">
        <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
          <path d="M6 24V13l10-6.5L26 13v11h-6.5v-7h-7v7z" fill="#C6A15B" />
        </svg>
      </span>
      <span className="text-left leading-none">
        <span className="block font-display text-[22px] font-bold tracking-tight text-navy-900">Nestlyn</span>
        <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.22em] text-brass-600">Estates</span>
      </span>
    </button>
  );
}

function Header() {
  const { view, navigate, favorites, leads } = useStore();
  const [open, setOpen] = useState(false);
  const newLeads = leads.filter((l) => l.status === 'New').length;

  const links: { label: string; icon: typeof Home; target: View; active: boolean; badge?: number }[] = [
    { label: 'Homes', icon: Home, target: { name: 'home' }, active: view.name === 'home' || view.name === 'detail' },
    { label: 'Favorites', icon: Heart, target: { name: 'favorites' }, active: view.name === 'favorites', badge: favorites.length },
    { label: 'EMI Calculator', icon: Calculator, target: { name: 'calculator' }, active: view.name === 'calculator' },
    { label: 'Agency', icon: LayoutDashboard, target: { name: 'agency', tab: 'dashboard' }, active: view.name === 'agency', badge: newLeads },
  ];

  const go = (target: View) => { navigate(target); setOpen(false); };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map(({ label, icon: Icon, target, active, badge }) => (
            <button
              key={label}
              onClick={() => go(target)}
              aria-current={active ? 'page' : undefined}
              className={`relative inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${active ? 'bg-navy-900 text-white' : 'text-ink-soft hover:bg-ivory hover:text-navy-900'}`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-brass-400' : 'text-brass-600'}`} />
              {label}
              {badge !== undefined && badge > 0 && (
                <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${active ? 'bg-brass-500 text-navy-950' : 'bg-brass-50 text-brass-700 ring-1 ring-brass-100'}`}>
                  {badge}
                </span>
              )}
            </button>
          ))}
        </nav>
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Toggle menu"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-navy-900 ring-1 ring-line md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-line bg-paper px-4 py-3 md:hidden" aria-label="Mobile">
          {links.map(({ label, icon: Icon, target, active, badge }) => (
            <button
              key={label}
              onClick={() => go(target)}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-left text-[15px] font-semibold ${active ? 'bg-navy-900 text-white' : 'text-ink-soft hover:bg-ivory'}`}
            >
              <Icon className="h-4 w-4 text-brass-500" />
              {label}
              {badge !== undefined && badge > 0 && (
                <span className="ml-auto rounded-full bg-brass-500 px-2 py-0.5 text-xs font-bold text-navy-950">{badge}</span>
              )}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const { navigate } = useStore();
  return (
    <footer className="bg-navy-950 text-navy-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <p className="font-display text-2xl font-bold text-white">Nestlyn <span className="text-brass-400">Estates</span></p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-navy-100/85">
            A complete real-estate platform — listings, search, favorites, EMI calculator and a lead pipeline — ready to rebrand for any agency.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brass-400">Explore</p>
          <ul className="mt-4 space-y-2.5 text-sm font-medium">
            <li><button onClick={() => navigate({ name: 'home' })} className="cursor-pointer hover:text-white">Homes for sale & rent</button></li>
            <li><button onClick={() => navigate({ name: 'favorites' })} className="cursor-pointer hover:text-white">Favorite homes</button></li>
            <li><button onClick={() => navigate({ name: 'calculator' })} className="cursor-pointer hover:text-white">EMI calculator</button></li>
            <li><button onClick={() => navigate({ name: 'agency', tab: 'dashboard' })} className="cursor-pointer hover:text-white">Agency dashboard</button></li>
          </ul>
        </nav>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brass-400">About this demo</p>
          <p className="mt-4 flex gap-2 text-sm leading-relaxed text-navy-100/85">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-brass-400" />
            All properties, agents, prices and contact details are fictional sample data. Data is stored only in your browser.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-[13px] text-navy-100/70 sm:px-6 lg:px-8">
          Nestlyn — Real Estate Listings & Lead Manager · Built with React, TypeScript, Vite and Tailwind CSS
        </p>
      </div>
    </footer>
  );
}

function Shell() {
  const { view } = useStore();
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {view.name === 'home' && <HomeView />}
        {view.name === 'detail' && <Detail propertyId={view.propertyId} />}
        {view.name === 'favorites' && <Favorites />}
        {view.name === 'calculator' && <CalculatorView propertyId={view.propertyId} />}
        {view.name === 'agency' && <Agency tab={view.tab} />}
      </main>
      <Footer />
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
