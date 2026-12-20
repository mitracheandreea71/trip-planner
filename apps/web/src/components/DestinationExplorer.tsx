'use client';

import { useEffect, useMemo, useState } from 'react';
import { api, type City } from '../lib/api';
import EuropeMap, { type EuropeMapStyle } from './EuropeMap';
import { DestinationDetailPanel } from './DestinationDetailPanel';
import { Reveal } from './Reveal';
import { Skeleton } from './Skeleton';

export function DestinationExplorer() {
  const [cities, setCities] = useState<City[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [visitedCityIds, setVisitedCityIds] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');
  const [vacationStart, setVacationStart] = useState('');
  const [vacationEnd, setVacationEnd] = useState('');
  const [stayDays, setStayDays] = useState('');
  const [recommendedCityIds, setRecommendedCityIds] = useState<Set<string> | null>(null);
  const [seasonLoading, setSeasonLoading] = useState(false);
  const [seasonError, setSeasonError] = useState('');
  const [flightResults, setFlightResults] = useState<Record<string, { status: string; results: FlightPrice[] }>>({});
  const [flightLoading, setFlightLoading] = useState(false);
  const [flightError, setFlightError] = useState('');
  const [mapStyle, setMapStyle] = useState<EuropeMapStyle>('light');
  const [mapPanelExpanded, setMapPanelExpanded] = useState(true);
  const [selectedCityId, setSelectedCityId] = useState<string | null>(null);
  const [recenterVersion, setRecenterVersion] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const vacationMonths = useMemo(() => getVacationMonths(vacationStart, vacationEnd), [vacationEnd, vacationStart]);
  const periodNights = vacationStart && vacationEnd
    ? Math.round((Date.parse(`${vacationEnd}T00:00:00Z`) - Date.parse(`${vacationStart}T00:00:00Z`)) / 86_400_000)
    : 0;
  const maxStayDays = periodNights > 0 ? Math.min(periodNights, 14) : 14;

  useEffect(() => {
    if (periodNights > 0 && Number(stayDays) > maxStayDays) setStayDays(String(maxStayDays));
  }, [maxStayDays, periodNights, stayDays]);

  useEffect(() => {
    let active = true;
    api<{ items: City[] }>('/cities')
      .then((data) => {
        if (active) setCities(data.items);
      })
      .catch(() => {
        if (active) setError('Nu s-au putut încărca orașele. Verifică dacă backendul și baza de date rulează.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    api<{ items: { cityId: string }[] }>('/users/me/favorites')
      .then((data) => {
        if (active) setFavorites(new Set(data.items.map((item) => item.cityId)));
      })
      .catch(() => undefined);

    api<{ items: { cityId: string }[] }>('/users/me/visited')
      .then((data) => {
        if (active) setVisitedCityIds(new Set(data.items.map((item) => item.cityId)));
      })
      .catch(() => undefined);

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (vacationMonths.length === 0) {
      setRecommendedCityIds(null);
      setSeasonError('');
      setSeasonLoading(false);
      return;
    }

    const controller = new AbortController();
    setRecommendedCityIds(new Set());
    setSeasonLoading(true);
    setSeasonError('');
    api<{ items: { cityId: string; score: number }[] }>(`/cities/seasonal?months=${vacationMonths.join(',')}`, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setRecommendedCityIds(new Set(data.items.map((item) => item.cityId)));
      })
      .catch(() => {
        if (!controller.signal.aborted) setSeasonError('Nu s-au putut calcula recomandările pentru lunile alese.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setSeasonLoading(false);
      });
    return () => controller.abort();
  }, [vacationMonths]);

  async function toggleFavorite(cityId: string) {
    try {
      if (favorites.has(cityId)) {
        await api(`/users/me/favorites?cityId=${cityId}`, { method: 'DELETE' });
        setFavorites((previous) => {
          const next = new Set(previous);
          next.delete(cityId);
          return next;
        });
      } else {
        await api('/users/me/favorites', { method: 'POST', body: JSON.stringify({ cityId }) });
        setFavorites((previous) => new Set(previous).add(cityId));
      }
    } catch {
      setError('Autentifică-te pentru a salva orașe favorite.');
    }
  }

  async function toggleVisited(cityId: string) {
    const wasVisited = visitedCityIds.has(cityId);
    try {
      if (wasVisited) {
        await api(`/users/me/visited?cityId=${encodeURIComponent(cityId)}`, { method: 'DELETE' });
        setVisitedCityIds((previous) => {
          const next = new Set(previous);
          next.delete(cityId);
          return next;
        });
      } else {
        await api('/users/me/visited', { method: 'POST', body: JSON.stringify({ cityId }) });
        setVisitedCityIds((previous) => new Set(previous).add(cityId));
      }
    } catch {
      setError('Nu s-a putut actualiza lista orașelor vizitate.');
    }
  }

  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase('ro');
    return cities.filter((city) => {
      const matchesSearch = `${city.name} ${city.country.nameRo}`.toLocaleLowerCase('ro').includes(search);
      const matchesSeason = recommendedCityIds === null || recommendedCityIds.has(city.id);
      const matchesDuration = !stayDays || city.recommendedDays <= Number(stayDays);
      return matchesSearch && matchesSeason && matchesDuration;
    });
  }, [cities, query, recommendedCityIds, stayDays]);
  const mapCities = useMemo(() => filtered.filter((city) => city.country.code !== 'RO'), [filtered]);
  const selectedCity = cities.find((city) => city.id === selectedCityId);

  useEffect(() => {
    if (!vacationStart || !vacationEnd || !stayDays || Number(stayDays) < 1 || filtered.length === 0) {
      setFlightResults({});
      setFlightError('');
      setFlightLoading(false);
      return;
    }
    const controller = new AbortController();
    const queue = [...filtered];
    const results: Record<string, { status: string; results: FlightPrice[] }> = {};
    let firstError = '';
    setFlightResults({});
    setFlightError('');
    setFlightLoading(true);
    async function worker() {
      while (queue.length && !controller.signal.aborted) {
        const city = queue.shift()!;
        try {
          const response = await api<{ cityId: string; status: string; results: FlightPrice[] }>(
            `/flights/search?cityId=${encodeURIComponent(city.id)}&start=${vacationStart}&end=${vacationEnd}&stayDays=${encodeURIComponent(stayDays)}`,
            { signal: controller.signal },
          );
          results[city.id] = response;
          if (!controller.signal.aborted) setFlightResults((previous) => ({ ...previous, [city.id]: response }));
        } catch (reason) {
          if (!controller.signal.aborted && !firstError && reason instanceof Error) firstError = reason.message;
        }
      }
    }
    void Promise.all(Array.from({ length: Math.min(4, queue.length) }, () => worker())).finally(() => {
      if (!controller.signal.aborted) {
        setFlightError(firstError);
        setFlightLoading(false);
      }
    });
    return () => controller.abort();
  }, [filtered, stayDays, vacationEnd, vacationStart]);

  return (
    <>
      <section className="explorer-map-stage" aria-label="Hartă interactivă a destinațiilor din Europa">
        <EuropeMap
          cities={mapCities}
          mapStyle={mapStyle}
          selectedCityId={selectedCityId}
          visitedCityIds={visitedCityIds}
          onSelectCity={setSelectedCityId}
          recenterVersion={recenterVersion}
        />
        {selectedCity ? (
          <DestinationDetailPanel
            city={selectedCity}
            visited={visitedCityIds.has(selectedCity.id)}
            onToggleVisited={() => toggleVisited(selectedCity.id)}
            onClose={() => setSelectedCityId(null)}
          />
        ) : (
          <div className={`explorer-map-panel${mapPanelExpanded ? '' : ' collapsed'}`}>
            <button
              className="map-panel-toggle"
              type="button"
              aria-expanded={mapPanelExpanded}
              onClick={() => setMapPanelExpanded((expanded) => !expanded)}
            >
              {mapPanelExpanded ? 'Minimizează panoul' : 'Extinde panoul'}
              <span aria-hidden="true">{mapPanelExpanded ? '−' : '+'}</span>
            </button>
            {mapPanelExpanded && <>
              <span className="eyebrow">EXPLORARE EUROPA</span>
              <h1>Unde te poartă cheful?</h1>
              <p>Apasă grupurile numerotate pentru a descoperi orașele.</p>
              <div className="map-vacation-filter" aria-label="Filtrează după perioada concediului și durata șederii">
                <label>
                  Perioada concediului
                  <input
                    type="date"
                    value={vacationStart}
                    onChange={(event) => setVacationStart(event.target.value)}
                    aria-label="Prima zi de concediu"
                  />
                </label>
                <label>
                  Până la
                  <input
                    type="date"
                    min={vacationStart || undefined}
                    value={vacationEnd}
                    onChange={(event) => setVacationEnd(event.target.value)}
                    aria-label="Ultima zi de concediu"
                  />
                </label>
                <label className="map-vacation-days">
                  Zile de ședere
                  <input
                    type="number"
                    min="1"
                    max={maxStayDays}
                    value={stayDays}
                    onChange={(event) => setStayDays(event.target.value)}
                    placeholder="Oricâte"
                    aria-label="Numărul de zile dorit în oraș"
                  />
                </label>
              </div>
              {vacationMonths.length > 0 && (
                <p className="map-filter-status" role="status">
                  {seasonLoading
                    ? 'Se caută orașele recomandate pentru perioada aleasă…'
                    : `${filtered.length} ${filtered.length === 1 ? 'oraș recomandat' : 'orașe recomandate'} în ${formatVacationMonths(vacationMonths)}`}
                </p>
              )}
              {seasonError && <p className="map-filter-error" role="alert">{seasonError}</p>}
              <label className="map-search">
                <span aria-hidden="true">⌕</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Caută oraș sau țară"
                  aria-label="Caută oraș sau țară"
                />
                {query && <button type="button" onClick={() => setQuery('')} aria-label="Șterge căutarea">×</button>}
              </label>
              <div className="map-explorer-actions">
                <span className="map-result-count">{mapCities.length} {mapCities.length === 1 ? 'pin pe hartă' : 'pinuri pe hartă'}</span>
              </div>
              <div className="map-style-picker" role="group" aria-label="Stilul hărții">
                {([
                  ['light', 'Lumină'],
                  ['dark', 'Noapte'],
                  ['terrain', 'Relief'],
                ] as const).map(([style, label]) => (
                  <button
                    className={mapStyle === style ? 'active' : ''}
                    type="button"
                    key={style}
                    aria-pressed={mapStyle === style}
                    onClick={() => setMapStyle(style)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>}
          </div>
        )}
        <button className="map-recenter" type="button" onClick={() => setRecenterVersion((value) => value + 1)}>
          <span aria-hidden="true">◎</span> Europa
        </button>
      </section>
      {error && <p className="api-error" role="alert">{error}</p>}
      {loading ? (
        <div className="destination-grid" role="status" aria-label="Se încarcă destinațiile">
          {[0, 1, 2].map((item) => (
            <article className="city-card skeleton-card" key={item}>
              <Skeleton className="skeleton-card-image" />
              <div className="city-body">
                <Skeleton className="skeleton-line skeleton-line-title" />
                <Skeleton className="skeleton-line" />
                <Skeleton className="skeleton-line skeleton-line-short" />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="destination-grid">
          {filtered.length === 0 ? <p className="map-filter-empty">Nu am găsit orașe recomandate pentru filtrele alese.</p> : filtered.map((city, index) => (
            <Reveal className="destination-reveal" key={city.id}>
            <article className="city-card">
              <div className={`city-image city-image-${index % 4}`}>
                <span className="city-label">{city.country.code} · EUROPA</span>
                <div className="city-arch" />
              </div>
              <div className="city-body">
                <div className="city-top">
                  <div>
                    <h2>{city.name}</h2>
                    <div className="city-country">{city.country.nameRo}</div>
                  </div>
                  <div className="city-actions">
                    <button
                      className={`visited-toggle${visitedCityIds.has(city.id) ? ' visited' : ''}`}
                      type="button"
                      aria-label={visitedCityIds.has(city.id) ? `Marchează ${city.name} ca nevizitat` : `Marchează ${city.name} ca vizitat`}
                      aria-pressed={visitedCityIds.has(city.id)}
                      onClick={() => toggleVisited(city.id)}
                      title={visitedCityIds.has(city.id) ? 'Oraș vizitat' : 'Marchează ca vizitat'}
                    >
                      ✓
                    </button>
                    <button
                      className={`heart${favorites.has(city.id) ? ' saved' : ''}`}
                      type="button"
                      aria-label={favorites.has(city.id) ? `Elimină ${city.name} din favorite` : `Adaugă ${city.name} la favorite`}
                      aria-pressed={favorites.has(city.id)}
                      onClick={() => toggleFavorite(city.id)}
                    >
                      {favorites.has(city.id) ? '♥' : '♡'}
                    </button>
                  </div>
                </div>
                {vacationStart && vacationEnd ? (
                  <div className="city-flight-prices" aria-live="polite">
                    {flightResults[city.id]?.results.length ? flightResults[city.id].results.map((flight) => (
                      <div className="city-flight-result" key={`${flight.origin}-${flight.departureAt}-${flight.returnAt}`}>
                        <div>
                          <span className={`flight-badge ${flight.kind}`}>{flight.kind === 'cheapest' ? 'Cel mai ieftin' : 'Recomandat'}</span>
                          <strong>{formatFlightPrice(flight.price, flight.currency)}</strong>
                          <span>{formatFlightDate(flight.departureAt)} – {formatFlightDate(flight.returnAt)} · {flight.origin} · {formatStops(flight.stops)}{flight.durationMinutes !== null ? ` · ${formatDuration(flight.durationMinutes)}` : ''}</span>
                          <small>Preț din cache, afișat la {formatFlightDate(flight.fetchedAt.slice(0, 10))}; poate diferi la cumpărare.</small>
                        </div>
                        <a href={flight.link} target="_blank" rel="noopener noreferrer">Cumpără pe Aviasales ↗</a>
                      </div>
                    )) : flightResults[city.id]?.status === 'airport_unavailable' ? (
                      <p className="flight-note">Nu avem cod de aeroport pentru această destinație.</p>
                    ) : flightResults[city.id]?.status === 'no_cached_prices' ? (
                      <p className="flight-note">Nu am găsit prețuri salvate pentru aceste date.</p>
                    ) : !stayDays ? (
                      <p className="flight-note">Alege numărul de zile pentru a căuta zborul dus-întors.</p>
                    ) : flightLoading ? (
                      <p className="flight-note">Se caută prețuri salvate pentru perioada aleasă…</p>
                    ) : flightError ? (
                      <p className="flight-note">{flightError}</p>
                    ) : null}
                  </div>
                ) : <>
                  <p className="city-description">{city.shortDescription}</p>
                  <div className="city-meta">
                    <span>{city.recommendedDays} zile · €{city.estimatedDailyEur}/zi</span>
                    <a href={`/plan-trip?city=${city.slug}`}>Planifică →</a>
                  </div>
                </>}
              </div>
            </article>
            </Reveal>
          ))}
        </div>
      )}
      {flightError && vacationStart && vacationEnd && stayDays && <p className="flight-api-error" role="status">{flightError}</p>}
    </>
  );
}

type FlightPrice = {
  origin: string;
  price: number;
  currency: string;
  departureAt: string;
  returnAt: string;
  stops: number;
  durationMinutes: number | null;
  airline: string | null;
  link: string;
  fetchedAt: string;
  kind: 'cheapest' | 'recommended';
};

function formatFlightPrice(price: number, currency: string) {
  return new Intl.NumberFormat('ro-RO', { style: 'currency', currency, maximumFractionDigits: 0 }).format(price);
}

function formatFlightDate(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`);
  return new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(parsed);
}

function formatStops(stops: number) {
  if (stops === 0) return 'zbor direct';
  return `${stops} ${stops === 1 ? 'escală' : 'escale'}`;
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes ? `${hours} h ${remainingMinutes} min` : `${hours} h`;
}

function getVacationMonths(startDate: string, endDate: string) {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  if (!startDate || !endDate || !Number.isFinite(start) || !Number.isFinite(end) || end < start) return [];

  const months = new Set<number>();
  const cursor = new Date(start);
  const finalDate = new Date(end);
  while (cursor <= finalDate && months.size < 12) {
    months.add(cursor.getUTCMonth() + 1);
    cursor.setUTCMonth(cursor.getUTCMonth() + 1, 1);
  }
  return [...months];
}

function formatVacationMonths(months: number[]) {
  const names = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
  return months.map((month) => names[month - 1]).join(', ');
}
