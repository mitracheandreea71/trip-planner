'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Header } from '../../../components/Header';
import { AuthGate } from '../../../components/AuthGate';
import { Reveal } from '../../../components/Reveal';
import { Skeleton } from '../../../components/Skeleton';
import { api } from '../../../lib/api';

type Trip = {
  id: string;
  title: string;
  origin: string;
  startDate: string | null;
  endDate: string | null;
  budgetEur: number | null;
  destinations: {
    position: number;
    nights: number;
    city: {
      id: string;
      name: string;
      slug: string;
      country: { nameRo: string };
      recommendedDays: number;
      accommodationAreas: { name: string; description: string; averageNightlyEur: number }[];
    };
    days: { dayNumber: number; stops: { title: string; notes: string | null }[] }[];
  }[];
  transportBetweenCities: {
    from: string;
    to: string;
    options: { mode: string; durationMinutes: number; estimatedPriceEur: number; provider: string | null }[];
  }[];
};
type BestTime = { months: { monthName: string; score: number; averageTempC: number; estimatedDailyEur: number }[] };

function TripDetailContent() {
  const { id } = useParams<{ id: string }>();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [best, setBest] = useState<Record<string, BestTime>>({});
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    api<Trip>(`/trips/${id}`)
      .then(async (value) => {
        if (!active) return;
        setTrip(value);
        const pairs = await Promise.all(value.destinations.map(async (item) => [
          item.city.id,
          await api<BestTime>(`/recommendations/best-time?city=${item.city.slug}`),
        ] as const));
        if (active) setBest(Object.fromEntries(pairs));
      })
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Nu s-a încărcat itinerarul.');
      });
    return () => { active = false; };
  }, [id]);

  return (
    <main className="plan-page">
        <Link className="back-home" href="/my-trips">← Călătoriile mele</Link>
        {error && <p className="api-error" role="alert">{error}</p>}
        {!trip && !error && (
          <div className="trip-detail-loading" role="status" aria-label="Se încarcă itinerarul">
            <Skeleton className="skeleton-line skeleton-line-short" />
            <Skeleton className="skeleton-line skeleton-line-title" />
            <Skeleton className="skeleton-line skeleton-detail-block" />
          </div>
        )}
        {trip && (
          <>
            <span className="eyebrow">ITINERARUL TĂU</span>
            <h1>{trip.title}</h1>
            <p className="lead">
              Plecare din {trip.origin}{trip.budgetEur ? ` · buget total €${trip.budgetEur}` : ''}
            </p>
            <div className="trip-route-list">
              {trip.destinations.map((destination, index) => (
                <Reveal key={destination.city.id}>
                  <section className="trip-city-detail">
                    <span className="eyebrow">ORAȘUL {index + 1} · {destination.nights} NOPȚI</span>
                    <h2>{destination.city.name}, {destination.city.country.nameRo}</h2>
                    <p>
                      {destination.city.recommendedDays} zile recomandate ·
                      {' '}{destination.city.accommodationAreas[0]?.name || 'Alege o zonă centrală cu acces la transport'}
                    </p>
                    {destination.city.accommodationAreas[0] && (
                      <p className="trip-small">
                        {destination.city.accommodationAreas[0].description}
                        {' '}Estimare de cazare: €{destination.city.accommodationAreas[0].averageNightlyEur}/noapte.
                      </p>
                    )}
                    <div className="best-time-row">
                      <b>Perioade cu echilibru bun</b>
                      <span>
                        {best[destination.city.id]?.months.slice(0, 3)
                          .map((month) => `${month.monthName} · ${month.averageTempC}°C`).join(' / ')
                          || 'Se încarcă recomandarea…'}
                      </span>
                    </div>
                    <div className="day-list">
                      {destination.days.map((day) => (
                        <div key={day.dayNumber}>
                          <b>Ziua {day.dayNumber}</b>
                          <span>
                            {day.stops.length
                              ? day.stops.map((stop) => stop.title).join(', ')
                              : 'Adaugă obiective și activități pentru această zi.'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                </Reveal>
              ))}
              {trip.transportBetweenCities.map((route, index) => (
                <Reveal key={`${route.from}-${route.to}-${index}`}>
                  <section className="route-option">
                    <b>↗ {route.from} → {route.to}</b>
                    {route.options.length ? route.options.map((option, optionIndex) => (
                      <span key={optionIndex}>
                        {option.mode} · {Math.floor(option.durationMinutes / 60)} h
                        {' '}{option.durationMinutes % 60 ? `${option.durationMinutes % 60} min` : ''}
                        {' '}· aprox. €{option.estimatedPriceEur}
                      </span>
                    )) : (
                      <span>Nu există încă o rută locală pentru această legătură. Se va completa cu furnizorii de transport.</span>
                    )}
                  </section>
                </Reveal>
              ))}
            </div>
          </>
        )}
    </main>
  );
}

export default function TripDetailPage() {
  return <><Header /><AuthGate><TripDetailContent /></AuthGate></>;
}
