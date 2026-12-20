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
  const [query, setQuery] = useState('');
  const [mapStyle, setMapStyle] = useState<EuropeMapStyle>('light');
  const [mapPanelExpanded, setMapPanelExpanded] = useState(true);
  const [selectedCityId, setSelectedCityId] = useState<string | null>(null);
  const [recenterVersion, setRecenterVersion] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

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

    return () => { active = false; };
  }, []);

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

  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase('ro');
    return cities.filter((city) => {
      const matchesSearch = `${city.name} ${city.country.nameRo}`.toLocaleLowerCase('ro').includes(search);
      return matchesSearch;
    });
  }, [cities, query]);
  const mapCities = useMemo(() => filtered.filter((city) => city.country.code !== 'RO'), [filtered]);
  const selectedCity = cities.find((city) => city.id === selectedCityId);

  return (
    <>
      <section className="explorer-map-stage" aria-label="Hartă interactivă a destinațiilor din Europa">
        <EuropeMap
          cities={mapCities}
          mapStyle={mapStyle}
          selectedCityId={selectedCityId}
          onSelectCity={setSelectedCityId}
          recenterVersion={recenterVersion}
        />
        {selectedCity ? (
          <DestinationDetailPanel city={selectedCity} onClose={() => setSelectedCityId(null)} />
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
          {filtered.map((city, index) => (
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
                <p className="city-description">{city.shortDescription}</p>
                <div className="city-meta">
                  <span>{city.recommendedDays} zile · €{city.estimatedDailyEur}/zi</span>
                  <a href={`/plan-trip?city=${city.slug}`}>Planifică →</a>
                </div>
              </div>
            </article>
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
