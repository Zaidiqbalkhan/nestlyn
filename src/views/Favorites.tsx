import { Heart, Search } from 'lucide-react';
import { useStore } from '../store';
import PropertyCard from '../components/PropertyCard';
import { EmptyState } from '../components/ui';

export default function Favorites() {
  const { properties, favorites, navigate } = useStore();
  const saved = properties.filter((p) => favorites.includes(p.id));

  return (
    <div className="fade-in mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-brass-600">Your shortlist</p>
      <h1 className="mt-1.5 font-display text-3xl font-bold text-navy-900 sm:text-4xl">Favorite homes</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted">
        Homes you save with the heart button stay here — even after you close the browser — so you can compare them side by side.
      </p>

      {saved.length === 0 ? (
        <div className="mt-9">
          <EmptyState
            icon={<Heart className="h-6 w-6" />}
            title="No favorites yet"
            body="Tap the heart on any listing and it will be saved here for easy comparison."
            action={
              <button
                onClick={() => navigate({ name: 'home' })}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-800"
              >
                <Search className="h-4 w-4" /> Browse homes
              </button>
            }
          />
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm font-medium text-muted" aria-live="polite">
            {saved.length} saved {saved.length === 1 ? 'home' : 'homes'}
          </p>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
        </>
      )}
    </div>
  );
}
