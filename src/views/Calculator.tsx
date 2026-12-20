import { useMemo, useState } from 'react';
import { Calculator as CalcIcon, Info } from 'lucide-react';
import { formatFull, formatPrice, monthlyPayment } from '../lib';
import { useStore } from '../store';

export default function Calculator({ propertyId }: { propertyId?: string }) {
  const { properties } = useStore();
  const buyable = properties.filter((p) => p.kind === 'buy' && !p.sold);
  const initial = buyable.find((p) => p.id === propertyId);

  const [price, setPrice] = useState(initial?.price ?? 57_500_000);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(20);

  const down = Math.round((price * downPct) / 100);
  const principal = price - down;
  const monthly = monthlyPayment(principal, rate, years);
  const totalPaid = monthly * years * 12;
  const totalInterest = Math.max(0, totalPaid - principal);
  const principalShare = totalPaid > 0 ? (principal / totalPaid) * 100 : 100;

  const summary = useMemo(
    () => [
      { label: 'Down payment', value: formatFull(down) },
      { label: 'Loan amount', value: formatFull(principal) },
      { label: 'Total interest', value: formatFull(Math.round(totalInterest)) },
      { label: 'Total cost of loan', value: formatFull(Math.round(totalPaid)) },
    ],
    [down, principal, totalInterest, totalPaid],
  );

  const sliderRow = (
    label: string,
    display: string,
    value: number,
    min: number,
    max: number,
    step: number,
    onChange: (v: number) => void,
  ) => (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label className="text-sm font-semibold text-ink-soft">{label}</label>
        <span className="font-display text-lg font-bold text-navy-900">{display}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label} className="w-full"
      />
      <div className="mt-1 flex justify-between text-xs text-faint">
        <span>{min.toLocaleString('en-IN')}</span>
        <span>{max.toLocaleString('en-IN')}</span>
      </div>
    </div>
  );

  return (
    <div className="fade-in mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-brass-600">Mortgage / EMI calculator</p>
      <h1 className="mt-1.5 font-display text-3xl font-bold text-navy-900 sm:text-4xl">What will this home cost per month?</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted">
        Move the sliders and the payment updates instantly. Pick a listed home to start from its real asking price.
      </p>

      <div className="mt-9 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgb(11_31_58/0.08)] ring-1 ring-line sm:p-8">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink-soft">Start from a listed home (optional)</span>
            <select
              value={initial && price === initial.price ? initial.id : ''}
              onChange={(e) => {
                const p = buyable.find((x) => x.id === e.target.value);
                if (p) setPrice(p.price);
              }}
              className="w-full rounded-lg border border-line-strong bg-white px-3.5 py-2.5 text-sm font-medium text-ink focus:border-brass-500 focus:outline-none focus:ring-2 focus:ring-brass-500/25"
            >
              <option value="">Custom price…</option>
              {buyable.map((p) => (
                <option key={p.id} value={p.id}>{p.title} — {formatPrice(p.price, 'buy')} ({p.area}, {p.city})</option>
              ))}
            </select>
          </label>

          <div className="mt-8 space-y-7">
            {sliderRow('Home price', formatPrice(price, 'buy'), price, 10_000_000, 200_000_000, 500_000, setPrice)}
            {sliderRow('Down payment', `${downPct}% · ${formatFull(down)}`, downPct, 5, 60, 1, setDownPct)}
            {sliderRow('Annual interest rate', `${rate.toFixed(1)}%`, rate, 4, 22, 0.25, setRate)}
            {sliderRow('Loan term', `${years} years`, years, 5, 30, 1, setYears)}
          </div>
        </div>

        <aside className="rounded-2xl bg-navy-900 p-6 sm:p-8">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-brass-400">
            <CalcIcon className="h-5 w-5" />
          </span>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-brass-400">Monthly payment (EMI)</p>
          <p className="mt-1.5 font-display text-4xl font-bold text-white" aria-live="polite">
            {formatFull(Math.round(monthly))}
            <span className="font-sans text-sm font-medium text-navy-100"> /month</span>
          </p>

          <div className="mt-7">
            <div className="flex h-3 overflow-hidden rounded-full bg-white/15" role="img" aria-label={`Principal ${principalShare.toFixed(0)} percent, interest ${(100 - principalShare).toFixed(0)} percent`}>
              <div className="bg-brass-400 transition-all duration-300" style={{ width: `${principalShare}%` }} />
              <div className="bg-navy-100/50 transition-all duration-300" style={{ width: `${100 - principalShare}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs font-medium text-navy-100">
              <span>Principal {principalShare.toFixed(0)}%</span>
              <span>Interest {(100 - principalShare).toFixed(0)}%</span>
            </div>
          </div>

          <dl className="mt-7 space-y-3 border-t border-white/15 pt-6">
            {summary.map(({ label, value }) => (
              <div key={label} className="flex items-baseline justify-between gap-3">
                <dt className="text-sm text-navy-100">{label}</dt>
                <dd className="text-[15px] font-bold text-white">{value}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-7 flex gap-2 text-xs leading-relaxed text-navy-100/80">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Estimate only — excludes insurance, taxes and bank fees. A lender’s formal offer may differ.
          </p>
        </aside>
      </div>
    </div>
  );
}
