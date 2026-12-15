'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Header } from '../../components/Header';
import { AuthGate } from '../../components/AuthGate';
import { Reveal } from '../../components/Reveal';
import { Skeleton } from '../../components/Skeleton';
import { api, type City } from '../../lib/api';

type Trip = {
  id: string;
  title: string;
  origin: string;
  budgetEur: number | null;
  destinations: { position: number; nights: number; city: City }[];
};
type Favorite = { id: string; city: City };

function MyTripsContent() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [error, setError] = useState('');
  const [tripsLoading, setTripsLoading] = useState(true);
  const [favoritesLoading, setFavoritesLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api<{ items: Trip[] }>('/trips')
      .then((data) => {
        if (active) setTrips(data.items);
      })
      .catch(() => {
        if (active) setError('Intră în cont pentru a vedea călătoriile salvate.');
      })
      .finally(() => {
        if (active) setTripsLoading(false);
      });
    api<{ items: Favorite[] }>('/users/me/favorites')
      .then((data) => {
        if (active) setFavorites(data.items);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setFavoritesLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <main className="plan-page">
        <span className="eyebrow">COLECȚIA TA</span>
        <h1>Călătoriile mele</h1>
        <p className="lead">Vacanțele pe care le-ai început și locurile pe care le-ai salvat.</p>
        {error && (
          <div className="empty-state">
            <span>♡</span>
            <div><b>{error}</b><p><Link href="/login">Intră în cont</Link> sau creează un plan nou.</p></div>
          </div>
        )}
        <h2 className="collection-heading">Itinerarele tale</h2>
        <Reveal>
          <div className="saved-trips" aria-busy={tripsLoading}>
            {tripsLoading ? [0, 1].map((item) => (
              <div className="saved-trip skeleton-saved-trip" key={item} role="status" aria-label="Se încarcă itinerarul">
                <Skeleton className="skeleton-line skeleton-line-short" />
                <Skeleton className="skeleton-line skeleton-line-title" />
                <Skeleton className="skeleton-line" />
              </div>
            )) : trips.map((trip) => (
              <Link className="saved-trip" href={`/trips/${trip.id}`} key={trip.id}>
                <span className="eyebrow">{trip.origin} → {trip.destinations.map((item) => item.city.name).join(' → ')}</span>
                <b>{trip.title}</b>
                <small>
                  {trip.destinations.reduce((total, item) => total + item.nights, 0)} nopți · {trip.destinations.length} orașe
                  {trip.budgetEur ? ` · €${trip.budgetEur}` : ''}
                </small>
              </Link>
            ))}
          </div>
        </Reveal>
        <h2 className="collection-heading">Orașe favorite</h2>
        <Reveal>
          <div className="saved-trips" aria-busy={favoritesLoading}>
            {favoritesLoading ? [0, 1].map((item) => (
              <div className="saved-trip skeleton-saved-trip" key={item} role="status" aria-label="Se încarcă orașele favorite">
                <Skeleton className="skeleton-line skeleton-line-short" />
                <Skeleton className="skeleton-line skeleton-line-title" />
                <Skeleton className="skeleton-line" />
              </div>
            )) : favorites.map((item) => (
              <Link className="saved-trip" href={`/plan-trip?city=${item.city.slug}`} key={item.id}>
                <span className="eyebrow">{item.city.country.nameRo}</span>
                <b>{item.city.name}</b>
                <small>{item.city.recommendedDays} zile · €{item.city.estimatedDailyEur}/zi orientativ</small>
              </Link>
            ))}
          </div>
        </Reveal>
        <Link className="search-button create-trip-link" href="/plan-trip">Planifică o vacanță ↗</Link>
    </main>
  );
}

export default function MyTripsPage() {
  return <><Header /><AuthGate><MyTripsContent /></AuthGate></>;
}
