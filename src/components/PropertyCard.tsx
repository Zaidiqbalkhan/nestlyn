import { Bath, BedDouble, Heart, MapPin, Ruler } from 'lucide-react';
import { formatPrice, type Property } from '../lib';
import { useStore } from '../store';
import { Avatar } from './ui';

export default function PropertyCard({ property }: { property: Property }) {
  const { favorites, toggleFavorite, navigate, agentById } = useStore();
  const isFav = favorites.includes(property.id);
  const agent = agentById(property.agentId);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgb(11_31_58/0.08)] ring-1 ring-line transition-shadow hover:shadow-[0_12px_32px_rgb(11_31_58/0.14)]">
      <div className="relative">
        <button
          type="button"
          onClick={() => navigate({ name: 'detail', propertyId: property.id })}
          className="block w-full cursor-pointer"
          aria-label={`View ${property.title}`}
        >
          <img
            src={property.images[0]}
            alt={property.title}
            loading="lazy"
            className={`aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${property.sold ? 'grayscale-[55%]' : ''}`}
          />
        </button>
        <div className="absolute left-3 top-3 flex gap-1.5">
          <span className="rounded-full bg-navy-900/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            {property.kind === 'buy' ? 'For Sale' : 'For Rent'}
          </span>
          {property.featured && !property.sold && (
            <span className="rounded-full bg-brass-500 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-navy-950">
              Featured
            </span>
          )}
          {property.isNew && !property.sold && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-navy-900">
              New
            </span>
          )}
          {property.sold && (
            <span className="rounded-full bg-red-700 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
              {property.kind === 'buy' ? 'Sold' : 'Rented'}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => toggleFavorite(property.id)}
          aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
          aria-pressed={isFav}
          className="absolute right-3 top-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 shadow-sm ring-1 ring-line transition hover:scale-105"
        >
          <Heart className={`h-[18px] w-[18px] ${isFav ? 'fill-red-600 text-red-600' : 'text-navy-900'}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="font-display text-[22px] font-bold leading-tight text-navy-900">
          {formatPrice(property.price, property.kind)}
          {property.kind === 'rent' && <span className="font-sans text-[13px] font-medium text-muted"> /month</span>}
        </p>
        <button
          type="button"
          onClick={() => navigate({ name: 'detail', propertyId: property.id })}
          className="mt-1 cursor-pointer text-left text-[15px] font-semibold text-ink hover:text-brass-700"
        >
          {property.title}
        </button>
        <p className="mt-1 flex items-center gap-1 text-[13px] text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-brass-600" />
          {property.area}, {property.city} · {property.type}
        </p>

        <div className="mt-4 flex items-center gap-4 border-t border-line pt-3.5 text-[13px] font-medium text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="h-4 w-4 text-brass-600" /> {property.beds} Beds
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-brass-600" /> {property.baths} Baths
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Ruler className="h-4 w-4 text-brass-600" /> {property.areaSqft.toLocaleString('en-IN')} sq ft
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2.5 border-t border-line pt-3.5">
          <Avatar name={agent.name} size="sm" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[13px] font-semibold text-ink">{agent.name}</p>
            <p className="truncate text-xs text-muted">{agent.title}</p>
          </div>
          <span className="ml-auto text-xs font-medium text-faint">
            {property.listedDaysAgo === 0 ? 'Listed today' : `${property.listedDaysAgo}d on Nestlyn`}
          </span>
        </div>
      </div>
    </article>
  );
}
